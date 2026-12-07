import os
import shlex
import subprocess
import threading
from typing import Optional

from media_server.config import Settings
from media_server.core.logs import make_logger


class ComfyProcess:
    """Lifecycle of the ComfyUI child process (its output goes to logs/comfyui.log)."""

    def __init__(self, s: Settings):
        self._s = s
        self._proc: Optional[subprocess.Popen] = None
        self._log = make_logger(s, "comfyui", "comfyui.log", "%(message)s")

    @property
    def running(self) -> bool:
        return self._proc is not None and self._proc.poll() is None

    def start(self) -> None:
        if self.running:
            return
        env = {**os.environ, "LD_LIBRARY_PATH": os.environ.get("_MEDIA_ORIG_LD", "")}   # ComfyUI uses its torch's bundled CUDA libs
        cmd = [str(self._s.comfy_dir / ".venv/bin/python"), "main.py", "--listen", "127.0.0.1", "--port", str(self._s.comfy_port),
               *shlex.split(self._s.comfy_args)]
        self._proc = subprocess.Popen(
            cmd,
            cwd=self._s.comfy_dir, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace")
        threading.Thread(target=self._pump, args=(self._proc,), daemon=True).start()

    def _pump(self, proc: subprocess.Popen) -> None:
        for line in proc.stdout:
            self._log.info(line.rstrip())

    def stop(self) -> None:
        if self.running:
            self._proc.terminate()
            try:
                self._proc.wait(timeout=20)
            except subprocess.TimeoutExpired:
                self._proc.kill()
        self._proc = None
