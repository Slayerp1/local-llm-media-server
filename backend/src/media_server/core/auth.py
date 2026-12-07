import hmac
from typing import Optional

from fastapi import Header, HTTPException


class ApiKeyAuth:
    """FastAPI dependency: Bearer token check. An empty key disables authentication."""

    def __init__(self, api_key: str):
        self._key = api_key

    def __call__(self, authorization: Optional[str] = Header(None)) -> None:
        if not self._key:
            return
        token = (authorization or "").removeprefix("Bearer ").strip()
        if not hmac.compare_digest(token, self._key):
            raise HTTPException(status_code=401, detail="invalid or missing API key")
