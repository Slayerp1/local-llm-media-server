"""Observer pattern: services publish what happened, stats and history subscribe."""
from collections import defaultdict
from dataclasses import dataclass
from typing import Callable

TRANSCRIPTION = "transcription"
IMAGE = "image"


@dataclass(frozen=True)
class RequestFinished:
    kind: str          # TRANSCRIPTION | IMAGE
    entry: dict        # the history entry (contains "ok")


class EventBus:
    def __init__(self):
        self._handlers: dict[str, list[Callable[[RequestFinished], None]]] = defaultdict(list)

    def subscribe(self, kind: str, handler: Callable[[RequestFinished], None]) -> None:
        self._handlers[kind].append(handler)

    def publish(self, event: RequestFinished) -> None:
        for handler in self._handlers[event.kind]:
            handler(event)
