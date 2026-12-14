import base64
import random
import time
import uuid
from dataclasses import dataclass
from typing import Optional

from media_server.comfy.service import ComfyService
from media_server.comfy.workflows import ImageParams, WorkflowFactory
from media_server.config import Settings
from media_server.core.errors import QueueFull, ServiceError
from media_server.core.events import IMAGE, EventBus, RequestFinished
from media_server.core.gpu import GpuCoordinator


# Upper bounds for the free-form extensions. Without them one request (steps=100000, a megabyte prompt) holds
# the GPU lock until `image_timeout`, and the queue limit cannot help because that first job never finishes.
MAX_STEPS = 100
MAX_CFG = 30.0
MAX_PROMPT_CHARS = 4000


@dataclass
class ImageJob:
    prompt: str
    model: str
    n: int
    size: str
    response_format: str
    seed: Optional[int] = None
    steps: Optional[int] = None
    cfg: Optional[float] = None
    negative_prompt: Optional[str] = None


def parse_size(size: str) -> tuple[int, int]:
    try:
        w, h = (int(x) for x in size.lower().split("x"))
    except ValueError:
        raise ServiceError(400, "size must be in WxH format, e.g. 1024x1024")
    if not (256 <= w <= 2048 and 256 <= h <= 2048):
        raise ServiceError(400, "dimensions must be between 256 and 2048")
    return w, h


class ImageService:
    def __init__(self, s: Settings, comfy: ComfyService, workflows: WorkflowFactory, gpu: GpuCoordinator, bus: EventBus):
        self._s, self._comfy, self._workflows, self._gpu, self._bus = s, comfy, workflows, gpu, bus

    def validate(self, job: ImageJob) -> tuple[int, int]:
        if not 1 <= job.n <= 4:
            raise ServiceError(400, "n must be between 1 and 4")
        if job.response_format not in ("b64_json", "url"):
            raise ServiceError(400, "response_format must be b64_json or url")
        if job.steps is not None and not 1 <= job.steps <= MAX_STEPS:
            raise ServiceError(400, f"steps must be between 1 and {MAX_STEPS}")
        if job.cfg is not None and not 0 <= job.cfg <= MAX_CFG:     # also refuses NaN and infinity
            raise ServiceError(400, f"cfg must be between 0 and {MAX_CFG:g}")
        for name, text in (("prompt", job.prompt), ("negative_prompt", job.negative_prompt)):
            if text is not None and len(text) > MAX_PROMPT_CHARS:
                raise ServiceError(400, f"{name} must be at most {MAX_PROMPT_CHARS} characters")
        return parse_size(job.size)

    async def generate(self, job: ImageJob, client: str, base_url: str) -> dict:
        w, h = self.validate(job)
        model = self._workflows.resolve(job.model)
        builder = self._workflows.create(model)
        seed0 = job.seed if job.seed is not None else random.randrange(2**32)
        data, files = [], []
        t0 = time.time()
        base = {"client": client, "model": model, "prompt": job.prompt, "size": f"{w}x{h}", "n": job.n, "seed": seed0}
        try:
            async with self._gpu.use(self._comfy):
                await self._comfy.ensure_started()
                for i in range(job.n):
                    params = ImageParams(job.prompt, seed0 + i, w, h, job.steps, job.cfg, job.negative_prompt)
                    png = await self._comfy.client.generate(builder.build(params))
                    if job.response_format == "url":
                        name = f"{int(time.time())}_{uuid.uuid4().hex[:8]}.png"
                        (self._s.out_dir / name).write_bytes(png)
                        files.append(name)
                        data.append({"url": f"{base_url}v1/images/files/{name}", "seed": seed0 + i})
                    else:
                        data.append({"b64_json": base64.b64encode(png).decode(), "seed": seed0 + i})
        except QueueFull:
            raise
        except Exception as e:
            self._bus.publish(RequestFinished(IMAGE, {**base, "ok": False, "took_s": round(time.time() - t0, 1),
                                                      "error": str(getattr(e, "detail", e))[:300]}))
            raise
        self._bus.publish(RequestFinished(IMAGE, {**base, "ok": True, "steps": job.steps, "cfg": job.cfg,
                                                  "negative_prompt": job.negative_prompt,
                                                  "took_s": round(time.time() - t0, 1), "files": files}))
        return {"created": int(time.time()), "model": model, "data": data}
