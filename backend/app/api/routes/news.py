from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas import _z
from app.core.config import get_settings
from app.db.session import get_session
from app.services import news_service
from app.services.market.universe import NEWS_CATEGORIES

router = APIRouter(prefix="/news", tags=["news"])


class NewsOut(BaseModel):
    id: int
    category: str
    headline: str
    summary: str
    url: str
    source: str
    image_url: str
    published_at: str | None
    sentiment_label: str


@router.get("", response_model=list[NewsOut])
async def list_news(
    response: Response,
    category: str = Query(default="all"),
    limit: int = Query(default=20, ge=1, le=100),
    session: AsyncSession = Depends(get_session),
):
    if category != "all" and category not in NEWS_CATEGORIES:
        raise HTTPException(status_code=422, detail=f"category must be one of: all, {', '.join(NEWS_CATEGORIES)}")
    rows = await news_service.list_news(session, category, limit)
    response.headers["Cache-Control"] = "public, max-age=60"
    return [
        NewsOut(
            id=r.id or 0,
            category=r.category,
            headline=r.headline,
            summary=r.summary,
            url=r.url,
            source=r.source,
            image_url=r.image_url,
            published_at=_z(r.published_at),
            sentiment_label=r.sentiment_label,
        )
        for r in rows
    ]


@router.get("/status")
async def status(session: AsyncSession = Depends(get_session)) -> dict:
    s = get_settings()
    return await news_service.news_status(
        session, {"finnhub": bool(s.finnhub_api_key), "newsdata": bool(s.newsdata_api_key)}
    )
