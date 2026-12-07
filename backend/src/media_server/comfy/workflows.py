"""ComfyUI workflow graphs: one builder per model family (Strategy), picked by WorkflowFactory (Factory)."""
import json
from abc import ABC, abstractmethod
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

SDXL_CHECKPOINTS = {"juggernaut": "Juggernaut-XL_v9_RunDiffusionPhoto_v2.safetensors",
                    "realvis": "RealVisXL_V5.0_fp16.safetensors"}
SDXL_NEGATIVE = "blurry, low quality, deformed, text, watermark"
DEFAULT_MODEL = "flux"


@dataclass
class ImageParams:
    prompt: str
    seed: int
    width: int
    height: int
    steps: Optional[int] = None
    cfg: Optional[float] = None
    negative_prompt: Optional[str] = None


class WorkflowBuilder(ABC):
    default_steps: int
    default_cfg: float

    @abstractmethod
    def build(self, p: ImageParams) -> dict:
        ...


class FluxWorkflow(WorkflowBuilder):
    default_steps, default_cfg = 20, 3.5

    def __init__(self, template: Path):
        self._template = template

    def build(self, p: ImageParams) -> dict:
        wf = json.loads(self._template.read_text())
        wf["4"]["inputs"]["text"] = p.prompt
        wf["5"]["inputs"]["guidance"] = p.cfg or self.default_cfg
        wf["7"]["inputs"].update(width=p.width, height=p.height)
        wf["8"]["inputs"].update(seed=p.seed, steps=p.steps or self.default_steps)
        wf["10"]["inputs"]["filename_prefix"] = "media/flux"
        return wf


class SdxlWorkflow(WorkflowBuilder):
    default_steps, default_cfg = 28, 5.0

    def __init__(self, model: str):
        self._model = model

    def build(self, p: ImageParams) -> dict:
        return {
            "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": SDXL_CHECKPOINTS[self._model]}},
            "2": {"class_type": "CLIPTextEncode", "inputs": {"text": p.prompt, "clip": ["1", 1]}},
            "3": {"class_type": "CLIPTextEncode", "inputs": {"text": p.negative_prompt or SDXL_NEGATIVE, "clip": ["1", 1]}},
            "4": {"class_type": "EmptyLatentImage", "inputs": {"width": p.width, "height": p.height, "batch_size": 1}},
            "5": {"class_type": "KSampler", "inputs": {
                "model": ["1", 0], "positive": ["2", 0], "negative": ["3", 0], "latent_image": ["4", 0],
                "seed": p.seed, "steps": p.steps or self.default_steps, "cfg": p.cfg or self.default_cfg,
                "sampler_name": "dpmpp_2m", "scheduler": "karras", "denoise": 1.0}},
            "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
            "7": {"class_type": "SaveImage", "inputs": {"images": ["6", 0], "filename_prefix": f"media/{self._model}"}},
        }


class WorkflowFactory:
    def __init__(self, flux_template: Path):
        self._builders: dict[str, WorkflowBuilder] = {"flux": FluxWorkflow(flux_template),
                                                      **{m: SdxlWorkflow(m) for m in SDXL_CHECKPOINTS}}

    @property
    def models(self) -> list[str]:
        return list(self._builders)

    def resolve(self, model: str) -> str:
        return model if model in self._builders else DEFAULT_MODEL      # e.g. "dall-e-3" -> default

    def create(self, model: str) -> WorkflowBuilder:
        return self._builders[self.resolve(model)]
