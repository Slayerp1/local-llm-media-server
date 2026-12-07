"""Response formats of /v1/audio/transcriptions: one Strategy class per format, found in a registry."""
from abc import ABC, abstractmethod

from fastapi.responses import PlainTextResponse

from media_server.whisper.engine import Transcript


def fmt_ts(t: float, sep: str) -> str:
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d}{sep}{int((s % 1) * 1000):03d}"


class ResponseFormatter(ABC):
    @abstractmethod
    def render(self, t: Transcript):
        ...


class JsonFormatter(ResponseFormatter):
    def render(self, t):
        return {"text": t.text}


class TextFormatter(ResponseFormatter):
    def render(self, t):
        return PlainTextResponse(t.text)


class SrtFormatter(ResponseFormatter):
    def render(self, t):
        return PlainTextResponse("".join(
            f"{i}\n{fmt_ts(s.start, ',')} --> {fmt_ts(s.end, ',')}\n{s.text.strip()}\n\n"
            for i, s in enumerate(t.segments, 1)))


class VttFormatter(ResponseFormatter):
    def render(self, t):
        return PlainTextResponse("WEBVTT\n\n" + "".join(
            f"{fmt_ts(s.start, '.')} --> {fmt_ts(s.end, '.')}\n{s.text.strip()}\n\n" for s in t.segments))


class VerboseJsonFormatter(ResponseFormatter):
    def render(self, t):
        return {"task": "transcribe", "language": t.language, "duration": t.duration, "text": t.text,
                "segments": [{"id": i, "start": s.start, "end": s.end, "text": s.text} for i, s in enumerate(t.segments)]}


FORMATTERS: dict[str, ResponseFormatter] = {
    "json": JsonFormatter(), "text": TextFormatter(), "srt": SrtFormatter(),
    "vtt": VttFormatter(), "verbose_json": VerboseJsonFormatter(),
}


def get_formatter(name: str) -> ResponseFormatter:
    return FORMATTERS.get(name, FORMATTERS["json"])      # unknown formats fall back to json
