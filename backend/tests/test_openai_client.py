#!/usr/bin/env python3
"""End-to-end test of local-llm-media-server using the openai library (pip install openai).

  python tests/test_openai_client.py                 # everything (FLUX takes about a minute per image)
  python tests/test_openai_client.py --skip-flux     # skip the slowest test
  MEDIA_URL=http://host:8780/v1 python tests/test_openai_client.py

The key (if any) is read from the project's .env or from MEDIA_API_KEY. Images are saved to tests/out/.
Requires a running server (systemctl --user start local-llm-media-server).
"""
import base64, os, sys, tempfile, time, urllib.error, urllib.request, wave
from pathlib import Path

from openai import AuthenticationError, OpenAI

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "out"
OUT.mkdir(exist_ok=True)
URL = os.environ.get("MEDIA_URL", "http://localhost:8780/v1")
SKIP_FLUX = "--skip-flux" in sys.argv


def api_key() -> str:
    if os.environ.get("MEDIA_API_KEY"):
        return os.environ["MEDIA_API_KEY"]
    for line in (ROOT / ".env").read_text().splitlines():
        if line.startswith("MEDIA_API_KEY=") and line.split("=", 1)[1].strip():
            return line.split("=", 1)[1].strip()
    return "none"      # the server runs without authentication; the openai library still needs a non-empty key


KEY = api_key()
c = OpenAI(base_url=URL, api_key=KEY)
WAV = "/usr/share/sounds/alsa/Front_Center.wav"      # short recording: "Front, center."
PROMPT = "a small red lighthouse on a green hill, flat illustration"
results = []


def step(name, fn):
    t = time.time()
    try:
        r = fn()
        print(f"OK   {name} ({time.time() - t:.1f}s): {r}")
        results.append(True)
    except Exception as e:
        print(f"FAIL {name}: {type(e).__name__}: {str(e)[:200]}")
        results.append(False)


def stt(**kw):
    with open(WAV, "rb") as f:
        return c.audio.transcriptions.create(model="whisper-1", file=f, **kw)


def image(model, fmt, name, **kw):
    d = c.images.generate(model=model, prompt=PROMPT, size="1024x1024", response_format=fmt, **kw).data[0]
    if fmt == "b64_json":
        data = base64.b64decode(d.b64_json)
    else:
        data = urllib.request.urlopen(urllib.request.Request(d.url, headers={"Authorization": f"Bearer {KEY}"})).read()
    assert data[:4] == b"\x89PNG", "not a PNG"
    (OUT / name).write_bytes(data)
    return f"{len(data) // 1024} KB -> tests/out/{name}"


step("models.list", lambda: sorted(m.id for m in c.models.list().data))
step("transcriptions json", lambda: stt(language="en").text)
step("transcriptions text", lambda: repr(stt(response_format="text")))
step("transcriptions verbose_json", lambda: (lambda r: (r.language, r.duration, len(r.segments)))(stt(response_format="verbose_json")))
step("images juggernaut b64_json", lambda: image("juggernaut", "b64_json", "juggernaut.png"))
step("images realvis url", lambda: image("realvis", "url", "realvis.png"))
step("images n=2 url", lambda: len(c.images.generate(model="juggernaut", prompt=PROMPT, n=2, response_format="url").data))
step("images extra_body (seed, steps, negative)", lambda: image(
    "juggernaut", "b64_json", "extra_body.png",
    extra_body={"seed": 42, "steps": 15, "negative_prompt": "text"}))
if not SKIP_FLUX:
    step("images flux b64_json", lambda: image("flux", "b64_json", "flux.png"))
    step("images dall-e-3 -> default model", lambda: image("dall-e-3", "b64_json", "alias.png"))
step("transcriptions after an image (VRAM)", lambda: stt(language="en").text)


def bad_key():
    try:
        OpenAI(base_url=URL, api_key="zly").models.list()
    except AuthenticationError:
        return "401"
    return "skipped: server runs without authentication"


def bad_size():
    try:
        c.images.generate(model="juggernaut", prompt=PROMPT, size="100x100")
    except Exception as e:
        return type(e).__name__
    raise AssertionError("bad size was accepted")


step("bad API key -> 401 (if auth enabled)", bad_key)
step("bad size -> 400", bad_size)

print(f"\n{sum(results)}/{len(results)} OK")
sys.exit(0 if all(results) else 1)
