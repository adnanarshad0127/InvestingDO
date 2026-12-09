from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Request

from app.api.deps import require_user
from app.models.user import User
from app.services import correlation as svc
from app.services.market.clients import Providers

router = APIRouter(tags=["correlation"])


@router.get("/correlation")
async def correlation(
    request: Request,
    pair1: str = Query(default="EUR/USD"),
    pair2: str = Query(default="GBP/USD"),
    days: int = Query(default=90),
    _user: User = Depends(require_user),
) -> dict:
    providers: Providers | None = getattr(request.app.state, "providers", None)
    if providers is None:
        raise HTTPException(status_code=503, detail="Market data is switched off.")
    try:
        return await svc.correlate(providers, pair1, pair2, days)
    except svc.CorrelationError as exc:
        raise HTTPException(status_code=exc.status, detail=str(exc))
