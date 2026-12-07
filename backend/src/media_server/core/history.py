"""Request history: an in-memory ring of recent entries backed by a rotating log file.

HistoryStore (Repository) delegates the line format to a codec (Strategy), so the same store serves
the plain-text whisper.log and the JSON-lines images.log, and restores itself after a restart."""
import ast
import collections
import json
import logging
import re
import time
from abc import ABC, abstractmethod
from typing import Optional

from media_server.config import Settings
from media_server.core.events import IMAGE, TRANSCRIPTION, EventBus, RequestFinished
from media_server.core.logs import make_logger


class LineCodec(ABC):
    @abstractmethod
    def encode(self, entry: dict) -> tuple[int, str]:
        """-> (log level, line)"""

    @abstractmethod
    def decode(self, line: str) -> Optional[dict]:
        """Inverse of encode; None if the line is not an entry."""


def _ts(text: str) -> int:
    return int(time.mktime(time.strptime(text, "%Y-%m-%d %H:%M:%S")))


class WhisperCodec(LineCodec):
    _OK = re.compile(r"^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d),\d+ OK client=(\S+) file=(.*?) lang=(\S+) audio=([\d.]+)s "
                     r"took=([\d.]+)s queued=([\d.]+)s format=(\S+) chars=(\d+)(?: text=(.*))?$")
    _ERR = re.compile(r"^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d),\d+ ERROR client=(\S+) file=(.*?) error=(.*)$")

    def encode(self, e: dict) -> tuple[int, str]:
        if not e["ok"]:
            return logging.WARNING, f"ERROR client={e['client']} file={e['file']} error={e['error']!r}"
        line = (f"OK client={e['client']} file={e['file']} lang={e['language']} audio={e['audio_s']}s "
                f"took={e['took_s']}s queued={e['queued_s']}s format={e['format']} chars={e['chars']}")
        if e["text"] is not None:
            line += " text=" + json.dumps(e["text"], ensure_ascii=False)
        return logging.INFO, line

    def decode(self, line: str) -> Optional[dict]:
        try:
            m = self._OK.match(line)
            if m:
                t, client, file, lang, audio, took, queued, fmt, chars, text = m.groups()
                return {"ts": _ts(t), "client": client, "file": file, "ok": True, "language": lang,
                        "audio_s": float(audio), "took_s": float(took), "queued_s": float(queued),
                        "format": fmt, "chars": int(chars), "text": json.loads(text) if text else None}
            m = self._ERR.match(line)
            if m:
                t, client, file, error = m.groups()
                return {"ts": _ts(t), "client": client, "file": file, "ok": False, "error": ast.literal_eval(error)}
        except (ValueError, SyntaxError):
            pass
        return None


class JsonLinesCodec(LineCodec):
    def encode(self, e: dict) -> tuple[int, str]:
        return logging.INFO, json.dumps(e, ensure_ascii=False)

    def decode(self, line: str) -> Optional[dict]:
        try:
            e = json.loads(line)
            return e if isinstance(e, dict) else None
        except ValueError:
            return None


class HistoryStore:
    MAX = 200

    def __init__(self, s: Settings, *, file_name: str, logger_name: str, fmt: str, codec: LineCodec,
                 kind: str, bus: EventBus):
        self._codec = codec
        self._path = s.log_dir / file_name
        self._log = make_logger(s, logger_name, file_name, fmt, private=True)
        self._recent: collections.deque = collections.deque(maxlen=self.MAX)
        self._restore()
        bus.subscribe(kind, self._on_event)

    @property
    def path(self) -> str:
        return str(self._path)

    def _restore(self) -> None:
        """Reloads history from the (rotated) log so it survives restarts."""
        lines = []
        for p in (self._path.with_name(self._path.name + ".1"), self._path):
            if p.is_file():
                lines += p.read_text(encoding="utf-8", errors="replace").splitlines()
        entries = [e for e in map(self._codec.decode, lines) if e]
        self._recent.extendleft(entries[-self.MAX:])     # extendleft reverses: newest ends up first

    def _on_event(self, ev: RequestFinished) -> None:
        self.add(ev.entry)

    def add(self, entry: dict) -> None:
        entry = {"ts": int(time.time()), **entry}
        self._recent.appendleft(entry)
        level, line = self._codec.encode(entry)
        self._log.log(level, line)

    def recent(self, n: int) -> list[dict]:
        return list(self._recent)[:max(n, 1)]

    def __len__(self) -> int:
        return len(self._recent)


def whisper_history(s: Settings, bus: EventBus) -> HistoryStore:
    return HistoryStore(s, file_name="whisper.log", logger_name="whisper-requests", fmt="%(asctime)s %(message)s",
                        codec=WhisperCodec(), kind=TRANSCRIPTION, bus=bus)


def image_history(s: Settings, bus: EventBus) -> HistoryStore:
    return HistoryStore(s, file_name="images.log", logger_name="image-requests", fmt="%(message)s",
                        codec=JsonLinesCodec(), kind=IMAGE, bus=bus)
