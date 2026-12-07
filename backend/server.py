#!/usr/bin/env python3
"""Entry point (kept so run.sh and the systemd unit keep working). The code lives in src/media_server/."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

from media_server.bootstrap import run

if __name__ == "__main__":
    run()
