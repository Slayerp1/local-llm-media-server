"""Process start-up: CUDA library path re-exec, then uvicorn. Kept import-light on purpose
(it runs before any heavy library is loaded)."""
import glob
import os
import site
import sys


def ensure_cuda_libs() -> None:
    """CUDA libraries from pip packages must be in LD_LIBRARY_PATH *before* the process starts, so re-exec once."""
    if os.environ.get("_MEDIA_REEXEC") == "1":
        return
    libs = [d for sp in site.getsitepackages() for d in glob.glob(os.path.join(sp, "nvidia", "*", "lib"))]
    os.environ["_MEDIA_ORIG_LD"] = os.environ.get("LD_LIBRARY_PATH", "")     # ComfyUI must get the original value
    os.environ["LD_LIBRARY_PATH"] = ":".join(libs + [os.environ.get("LD_LIBRARY_PATH", "")])
    os.environ["_MEDIA_REEXEC"] = "1"
    os.execv(sys.executable, sys.orig_argv)


def run() -> None:
    ensure_cuda_libs()
    import uvicorn
    from media_server.app import create_app
    from media_server.config import exposure_error, get_settings
    from media_server.core.logs import uvicorn_log_config

    s = get_settings()
    err = exposure_error(s)
    if err:
        sys.exit(err)
    if not s.api_key and s.allow_no_auth:
        print("WARNING: no MEDIA_API_KEY set and MEDIA_ALLOW_NO_AUTH=1, the API is open to everyone who can reach "
              "this port", file=sys.stderr)
    uvicorn.run(create_app(s), host=s.host, port=s.port, log_config=uvicorn_log_config(s))
