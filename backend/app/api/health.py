from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HealthResponse(BaseModel):
    status: str


@router.get("/api/health")
def get_health() -> HealthResponse:
    """Tell the caller that the server is running."""
    return HealthResponse(status="ok")
