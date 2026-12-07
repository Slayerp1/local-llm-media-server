"""Log files: rotating handler factory, uvicorn log config and the tail reader used by the dashboard."""
import logging
import logging.handlers
import os
import re
from pathlib import Path

from media_server.config import Settings


class ResetOnLimitHandler(logging.handlers.RotatingFileHandler):
    """Rotating handler that also works with backupCount=0: the file is then emptied when it reaches maxBytes
    (the stock handler never rolls over in that case)."""

    def doRollover(self):
        if self.backupCount > 0:
            return super().doRollover()
        if self.stream:
            self.stream.close()
            self.stream = None
        self.mode = "w"
        self.stream = self._open()          # "w" truncates, the inode and permissions stay
        self.mode = "a"


class PollingFilter(logging.Filter):
    """Drops successful dashboard polling (GET /status, GET /logs/...) from the uvicorn access log."""

    def filter(self, record: logging.LogRecord) -> bool:
        try:
            _client, method, path, _version, status = record.args
        except (TypeError, ValueError):
            return True
        polling = method == "GET" and (path.split("?")[0] == "/status" or path.startswith("/logs/"))
        return not (polling and status == 200)


def rotating_handler(s: Settings, name: str, fmt: str, private: bool = False) -> logging.Handler:
    path = s.log_dir / name
    if private:
        path.touch(mode=0o600, exist_ok=True)      # may contain the content of recordings / prompts
    h = ResetOnLimitHandler(path, maxBytes=s.log_max_bytes, backupCount=s.log_backups, encoding="utf-8")
    h.setFormatter(logging.Formatter(fmt))
    return h


def make_logger(s: Settings, logger_name: str, file_name: str, fmt: str, private: bool = False) -> logging.Logger:
    """Factory for a file-only logger (does not propagate to the root logger)."""
    log = logging.getLogger(logger_name)
    log.setLevel(logging.INFO)
    log.propagate = False
    log.handlers.clear()
    log.addHandler(rotating_handler(s, file_name, fmt, private))
    return log


def uvicorn_log_config(s: Settings) -> dict:
    return {
        "version": 1, "disable_existing_loggers": False,
        "formatters": {"std": {"format": "%(asctime)s %(levelname)s %(message)s"}},
        "filters": {"polling": {"()": "media_server.core.logs.PollingFilter"}},
        "handlers": {
            "file": {"class": "media_server.core.logs.ResetOnLimitHandler", "formatter": "std",
                     "filename": str(s.log_dir / "server.log"), "maxBytes": s.log_max_bytes,
                     "backupCount": s.log_backups, "encoding": "utf-8"},
            "console": {"class": "logging.StreamHandler", "formatter": "std"}},
        "loggers": {
            "uvicorn": {"handlers": ["file", "console"], "level": "INFO", "propagate": False},
            "uvicorn.error": {"handlers": ["file", "console"], "level": "INFO", "propagate": False},
            "uvicorn.access": {"handlers": ["file", "console"], "level": "INFO", "propagate": False,
                               "filters": ["polling"]},
        },
    }


class LogViewer:
    """Reads the tail of the known log files."""
    FILES = {"whisper": "whisper.log", "server": "server.log", "comfyui": "comfyui.log"}
    _ANSI = re.compile(r"\x1b\[[0-9;]*m")

    def __init__(self, log_dir: Path):
        self._dir = log_dir

    def tail(self, name: str, n: int) -> list[str]:
        path = self._dir / self.FILES[name]
        if not path.is_file():
            return []
        with open(path, "rb") as f:
            f.seek(0, os.SEEK_END)
            f.seek(max(0, f.tell() - 512_000))
            data = f.read()
        return self._ANSI.sub("", data.decode("utf-8", errors="replace")).splitlines()[-n:]
