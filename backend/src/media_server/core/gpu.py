"""One GPU shared by several heavy resources.

GpuResource: Template Method (idle reaping) over two hooks, release_vram() and evict().
GpuCoordinator: Mediator, serializes GPU work and makes the *other* resources give their VRAM back."""
import asyncio
import subprocess
import time
from abc import ABC, abstractmethod
from contextlib import asynccontextmanager
from typing import Optional

from media_server.core.errors import QueueFull


class GpuResource(ABC):
    name = "resource"

    def __init__(self, idle_timeout: int = 0):
        self.idle_timeout = idle_timeout      # seconds, 0 = never evict
        self.last_used = time.time()

    def touch(self) -> None:
        self.last_used = time.time()

    @property
    @abstractmethod
    def active(self) -> bool:
        """Holds memory / a process right now."""

    @abstractmethod
    async def release_vram(self) -> None:
        """Frees VRAM so another resource can use the GPU (the resource may stay alive)."""

    @abstractmethod
    async def evict(self) -> None:
        """Releases everything (idle timeout, shutdown)."""

    def unload_in_s(self) -> Optional[int]:
        """Seconds until the idle timeout evicts this resource (None: nothing loaded or no timeout)."""
        if not self.active or not self.idle_timeout:
            return None
        return max(0, int(self.idle_timeout - (time.time() - self.last_used)))

    async def reap_if_idle(self) -> None:
        if self.active and self.idle_timeout and time.time() - self.last_used > self.idle_timeout:
            await self.evict()


class GpuCoordinator:
    def __init__(self, resources: list[GpuResource], max_queue: int = 0):
        self.resources = resources
        self.max_queue = max_queue          # requests allowed to wait behind the running one, 0 = unlimited
        self._lock = asyncio.Lock()
        self.waiting = 0

    @property
    def busy(self) -> bool:
        return self._lock.locked()

    @asynccontextmanager
    async def exclusive(self):
        """Plain exclusive access (maintenance: unload, idle reaping)."""
        async with self._lock:
            yield

    @asynccontextmanager
    async def use(self, resource: GpuResource):
        """Exclusive GPU access for `resource`; yields the seconds spent waiting in the queue."""
        if self.max_queue and self._lock.locked() and self.waiting >= self.max_queue:
            raise QueueFull(self.max_queue)
        t0 = time.time()
        self.waiting += 1
        try:
            await self._lock.acquire()
        finally:
            self.waiting -= 1
        try:
            waited = time.time() - t0
            for other in self.resources:
                if other is not resource:
                    await other.release_vram()
            try:
                yield waited
            finally:
                resource.touch()
        finally:
            self._lock.release()


class IdleReaper:
    """Background task: evicts resources that were idle longer than their timeout."""

    def __init__(self, coordinator: GpuCoordinator, interval: int = 10):
        self._c = coordinator
        self._interval = interval
        self._task: Optional[asyncio.Task] = None

    def start(self) -> None:
        self._task = asyncio.create_task(self._loop())

    def stop(self) -> None:
        if self._task:
            self._task.cancel()

    async def _loop(self) -> None:
        while True:
            await asyncio.sleep(self._interval)
            if self._c.busy:
                continue
            async with self._c.exclusive():
                for r in self._c.resources:
                    await r.reap_if_idle()


class GpuMonitor:
    """GPU snapshot for the dashboard. Uses nvidia-smi (all NVIDIA GPUs); returns None when there is none."""
    QUERY = "index,name,memory.used,memory.total,utilization.gpu,temperature.gpu"

    def __init__(self, selected: int = 0):
        self._selected = selected

    def all(self) -> list[dict]:
        try:
            out = subprocess.run(["nvidia-smi", f"--query-gpu={self.QUERY}", "--format=csv,noheader,nounits"],
                                 capture_output=True, text=True, timeout=3).stdout
            gpus = []
            for line in out.strip().splitlines():
                idx, name, used, total, util, temp = [x.strip() for x in line.split(",")]
                gpus.append({"index": int(idx), "name": name, "mem_used_mb": int(used), "mem_total_mb": int(total),
                             "util_percent": int(util), "temp_c": int(temp)})
            return gpus
        except (OSError, ValueError, subprocess.SubprocessError):
            return []

    def snapshot(self) -> Optional[dict]:
        """The GPU the server uses (falls back to the first one); None if no GPU is detected."""
        gpus = self.all()
        return next((g for g in gpus if g["index"] == self._selected), gpus[0] if gpus else None)
