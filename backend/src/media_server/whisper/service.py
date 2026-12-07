import asyncio
import time
from typing import Optional

from media_server.config import Settings
from media_server.core.errors import ServiceError
from media_server.core.events import TRANSCRIPTION, EventBus, RequestFinished
from media_server.core.gpu import GpuCoordinator
from media_server.whisper.engine import Transcript, WhisperEngine


class TranscriptionService:
    def __init__(self, s: Settings, engine: WhisperEngine, gpu: GpuCoordinator, bus: EventBus):
        self._s, self._engine, self._gpu, self._bus = s, engine, gpu, bus

    async def transcribe(self, path: str, *, client: str, filename: Optional[str], language: Optional[str],
                         prompt: Optional[str], temperature: float, response_format: str) -> Transcript:
        t0 = time.time()
        async with self._gpu.use(self._engine) as waited:
            try:
                result = await asyncio.to_thread(self._engine.transcribe, path, language, prompt, temperature)
            except Exception as e:
                self._bus.publish(RequestFinished(TRANSCRIPTION, {
                    "client": client, "file": filename, "ok": False, "error": str(e)[:300]}))
                raise ServiceError(400, f"transcription failed: {e}")
        self._bus.publish(RequestFinished(TRANSCRIPTION, {
            "client": client, "file": filename, "ok": True, "language": result.language,
            "audio_s": round(result.duration, 1), "took_s": round(time.time() - t0, 2),
            "queued_s": round(waited, 2), "format": response_format, "chars": len(result.text),
            "text": result.text[:2000] if self._s.whisper_log_text else None}))
        return result
