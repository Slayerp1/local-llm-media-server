"""CPU and RAM snapshot for the dashboard, read from /proc (Linux only, no extra dependency)."""
import os
import threading
from typing import Optional


class SystemMonitor:
    def __init__(self, proc: str = "/proc"):
        self._proc = proc
        self._lock = threading.Lock()
        self._last: Optional[tuple[int, int]] = None  # (busy, total) jiffies at the previous call
        self._name = self._cpu_name()

    def _read(self, name: str) -> str:
        with open(os.path.join(self._proc, name)) as f:
            return f.read()

    def _cpu_name(self) -> str:
        try:
            for line in self._read("cpuinfo").splitlines():
                if line.lower().startswith("model name"):
                    return " ".join(line.split(":", 1)[1].split())
        except OSError:
            pass
        return "CPU"

    def _cpu_times(self) -> Optional[tuple[int, int]]:
        try:
            parts = [int(x) for x in self._read("stat").splitlines()[0].split()[1:]]
        except (OSError, ValueError, IndexError):
            return None
        idle = parts[3] + (parts[4] if len(parts) > 4 else 0)  # idle + iowait
        return sum(parts) - idle, sum(parts)

    def _util(self) -> int:
        """CPU use in percent since the previous call (0 on the first call)."""
        now = self._cpu_times()
        with self._lock:
            last, self._last = self._last, now
        if now is None or last is None or now[1] <= last[1]:
            return 0
        return round(100 * (now[0] - last[0]) / (now[1] - last[1]))

    def _ram(self) -> Optional[dict]:
        try:
            info = {k: int(v.split()[0]) for k, _, v in (l.partition(":") for l in self._read("meminfo").splitlines()) if v.strip()}
            total = info["MemTotal"] // 1024
            return {"used_mb": total - info["MemAvailable"] // 1024, "total_mb": total}
        except (OSError, ValueError, KeyError):
            return None

    def snapshot(self) -> Optional[dict]:
        ram = self._ram()
        if ram is None:
            return None
        try:
            load = os.getloadavg()[0]
        except OSError:
            load = 0.0
        return {"cpu": {"name": self._name, "threads": os.cpu_count() or 0, "util_percent": self._util(), "load_1m": round(load, 2)}, "ram": ram}
