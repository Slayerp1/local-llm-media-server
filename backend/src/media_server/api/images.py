from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel

from media_server.comfy.images import ImageJob
from media_server.comfy.workflows import DEFAULT_MODEL
from media_server.container import Container


class ImageRequest(BaseModel):
    prompt: str
    model: str = DEFAULT_MODEL
    n: int = 1
    size: str = "1024x1024"
    response_format: str = "b64_json"      # b64_json | url
    # extensions (beyond the OpenAI standard)
    seed: Optional[int] = None
    steps: Optional[int] = None
    cfg: Optional[float] = None            # guidance for FLUX, CFG for SDXL
    negative_prompt: Optional[str] = None  # SDXL only


def create_router(c: Container) -> APIRouter:
    router = APIRouter(dependencies=[Depends(c.auth)])

    @router.post("/v1/images/generations")
    async def image_generations(req: ImageRequest, request: Request):
        job = ImageJob(**req.model_dump())
        return await c.images.generate(job, request.client.host if request.client else "?", str(request.base_url))

    @router.get("/v1/images/files/{name}")
    def image_file(name: str):
        out = c.settings.out_dir
        path = (out / name).resolve()
        if path.parent != out.resolve() or not path.is_file():
            raise HTTPException(status_code=404, detail="not found")
        return FileResponse(path, media_type="image/png")

    return router
