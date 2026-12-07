import gc
from dataclasses import dataclass
from typing import Optional

from media_server.config import Settings
from media_server.core.gpu import GpuResource


@dataclass
class Segment:
    start: float
    end: float
    text: str


@dataclass
class Transcript:
    text: str
    language: str
    duration: float
    segments: list[Segment]


class WhisperEngine(GpuResource):
    """faster-whisper model, loaded lazily in this process and dropped on demand / when idle."""
    name = "whisper"

    def __init__(self, s: Settings):
        super().__init__(s.whisper_idle_unload)
        self.model_name = s.whisper_model
        self._device, self._index, self._compute = s.whisper_device, s.whisper_device_index, s.whisper_compute
        self._model = None

    @property
    def active(self) -> bool:
        return self._model is not None

    @staticmethod
    def cuda_available() -> bool:
        try:
            import ctranslate2
            return ctranslate2.get_cuda_device_count() > 0
        except Exception:
            return False

    def resolve_runtime(self) -> tuple[str, str]:
        """(device, compute type) after auto-detection: GPU + float16 if a CUDA device exists, else CPU + int8."""
        device = self._device if self._device != "auto" else ("cuda" if self.cuda_available() else "cpu")
        compute = self._compute if self._compute != "auto" else ("float16" if device == "cuda" else "int8")
        return device, compute

    def _load(self):
        if self._model is None:
            from faster_whisper import WhisperModel
            device, compute = self.resolve_runtime()
            self._model = WhisperModel(self.model_name, device=device, device_index=self._index, compute_type=compute)
        return self._model

    def transcribe(self, path: str, language: Optional[str], prompt: Optional[str], temperature: float) -> Transcript:
        """Blocking; call from a worker thread."""
        segs, info = self._load().transcribe(path, language=language or None, initial_prompt=prompt or None,
                                             temperature=temperature, vad_filter=True)
        segments = [Segment(x.start, x.end, x.text) for x in segs]
        text = " ".join(x.text.strip() for x in segments).strip()
        return Transcript(text, info.language, info.duration, segments)

    def unload(self) -> None:
        self._model = None
        gc.collect()

    async def release_vram(self) -> None:
        self.unload()

    async def evict(self) -> None:
        self.unload()
