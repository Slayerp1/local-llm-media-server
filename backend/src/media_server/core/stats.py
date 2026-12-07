import time

from media_server.core.events import IMAGE, TRANSCRIPTION, EventBus, RequestFinished


class StatsCollector:
    """Counters shown on the dashboard; an observer of request events."""

    def __init__(self, bus: EventBus):
        self.started = time.time()
        self.counters = {"transcriptions": 0, "images": 0, "errors": 0}
        bus.subscribe(TRANSCRIPTION, self._on_event)
        bus.subscribe(IMAGE, self._on_event)

    def _on_event(self, ev: RequestFinished) -> None:
        if not ev.entry["ok"]:
            self.counters["errors"] += 1
        elif ev.kind == TRANSCRIPTION:
            self.counters["transcriptions"] += 1
        else:
            self.counters["images"] += ev.entry.get("n", 1)

    @property
    def uptime_s(self) -> int:
        return int(time.time() - self.started)
