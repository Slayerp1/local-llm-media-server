"""Domain error mapped to an HTTP response by the API layer (keeps services free of FastAPI)."""


class ServiceError(Exception):
    def __init__(self, status: int, detail: str, headers: dict | None = None):
        super().__init__(detail)
        self.status = status
        self.detail = detail
        self.headers = headers


class QueueFull(ServiceError):
    """The GPU queue is at its limit: the request is rejected without being processed."""

    def __init__(self, limit: int):
        super().__init__(503, f"server is busy: {limit} requests are already waiting, try again shortly",
                         headers={"Retry-After": "30"})
