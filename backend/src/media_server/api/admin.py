from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from media_server.container import Container
from media_server.core.logs import LogViewer
from media_server.core.net import lan_ip


class UnloadRequest(BaseModel):
    target: str = "all"      # all | whisper | comfyui | comfyui_stop


def create_router(c: Container) -> APIRouter:
    router = APIRouter()
    secured = APIRouter(dependencies=[Depends(c.auth)])

    @router.get("/health")
    def health():
        return {"status": "ok"}

    @secured.get("/v1/models")
    def models():
        ids = ["whisper-1", c.settings.whisper_model, *c.workflows.models]
        return {"object": "list", "data": [{"id": m, "object": "model", "owned_by": "local"} for m in ids]}

    def address() -> str:
        """Where the UI can be reached from the local network (localhost when bound to loopback only)."""
        s = c.settings
        host = "localhost" if s.host in ("127.0.0.1", "localhost", "::1") else (lan_ip() or "localhost")
        return f"http://{host}:{s.port}"

    def idle(resource):
        """Seconds until the idle unload (None while a request is running or nothing is loaded)."""
        return None if c.gpu.busy else resource.unload_in_s()

    @secured.get("/status")
    def status():
        return {"address": address(), "uptime_s": c.stats.uptime_s, "busy": c.gpu.busy, "queued": c.gpu.waiting, "max_queue": c.gpu.max_queue, "stats": c.stats.counters,
                "whisper": {"model": c.whisper.model_name, "loaded": c.whisper.active, "unload_in_s": idle(c.whisper), "idle_timeout_s": c.whisper.idle_timeout,
                            "device": c.whisper.resolve_runtime()[0], "compute": c.whisper.resolve_runtime()[1]},
                "comfyui": {**c.comfy.info(), "unload_in_s": idle(c.comfy), "idle_timeout_s": c.comfy.idle_timeout}, "image_models": c.workflows.models, "gpu": c.monitor.snapshot(), "gpus": c.monitor.all()}

    @secured.get("/logs/whisper")
    def whisper_logs(n: int = 50):
        """Most recent transcription requests (newest first, max 200; restored from logs/whisper.log after a restart)."""
        h = c.whisper_history
        return {"count": min(max(n, 1), len(h)), "log_file": h.path, "entries": h.recent(n)}

    @secured.get("/logs/images")
    def image_logs(n: int = 50):
        """Most recent image generation requests (newest first, max 200; restored from logs/images.log after a restart)."""
        return {"entries": c.image_history.recent(n)}

    @secured.get("/logs/{name}/tail")
    def read_log(name: str, n: int = 200):
        """Tail of a log file: whisper, server or comfyui (dashboard log viewer)."""
        if name not in LogViewer.FILES:
            raise HTTPException(status_code=404, detail=f"unknown log, choose one of: {', '.join(LogViewer.FILES)}")
        return {"name": name, "lines": c.logs.tail(name, min(max(n, 1), 2000))}

    @secured.post("/unload")
    async def unload(req: UnloadRequest):
        """Frees VRAM. Refuses (409) while a request is being processed."""
        if req.target not in ("all", "whisper", "comfyui", "comfyui_stop"):
            raise HTTPException(status_code=400, detail="target must be all, whisper, comfyui or comfyui_stop")
        if c.gpu.busy:
            raise HTTPException(status_code=409, detail="a request is being processed, try again shortly")
        done = []
        async with c.gpu.exclusive():
            if req.target in ("all", "whisper") and c.whisper.active:
                await c.whisper.evict()
                done.append("whisper")
            if req.target == "comfyui_stop" or (req.target == "all" and c.comfy.active):
                if c.comfy.active:
                    await c.comfy.evict()
                    done.append("comfyui stopped")
            elif req.target in ("all", "comfyui") and c.comfy.active:
                await c.comfy.release_vram()
                done.append("comfyui models")
        return {"unloaded": done, "gpu": c.monitor.snapshot()}

    router.include_router(secured)
    return router
