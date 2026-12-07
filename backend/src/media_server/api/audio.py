import os
import tempfile
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, Request, UploadFile

from media_server.container import Container
from media_server.core.errors import ServiceError
from media_server.whisper.formats import get_formatter


def create_router(c: Container) -> APIRouter:
    router = APIRouter(dependencies=[Depends(c.auth)])

    @router.post("/v1/audio/transcriptions")
    async def transcriptions(
        request: Request,
        file: UploadFile = File(...),
        model: str = Form("whisper-1"),
        language: Optional[str] = Form(None),
        prompt: Optional[str] = Form(None),
        response_format: str = Form("json"),
        temperature: float = Form(0.0),
    ):
        limit = c.settings.max_upload_mb * 1024 * 1024
        suffix = os.path.splitext(file.filename or "")[1] or ".audio"
        with tempfile.NamedTemporaryFile(suffix=suffix) as tmp:
            size = 0
            while chunk := await file.read(1 << 20):
                size += len(chunk)
                if limit and size > limit:
                    raise ServiceError(413, f"audio file is larger than the {c.settings.max_upload_mb} MB limit")
                tmp.write(chunk)
            tmp.flush()
            result = await c.transcriptions.transcribe(
                tmp.name, client=request.client.host if request.client else "?", filename=file.filename,
                language=language, prompt=prompt, temperature=temperature, response_format=response_format)
        return get_formatter(response_format).render(result)

    return router
