
from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel

from app.core.config import get_settings
from app.services import news_service
from app.services.market.news_clients import MarketDataError

router = APIRouter(tags=["news"])


class NewsArticleOut(BaseModel):
    id: int
    headline: str
    summary: str
    image: str | None
    source: str
    url: str
    datetime: int
    related: list[str] = []  # ticker symbols the story is about (may be empty; stories stored before this field existed have none)


@router.get("/news", response_model=list[NewsArticleOut])
async def get_market_news(
    response: Response,
    category: str = Query(default="general", pattern="^(general|forex|crypto|merger|gold|stocks)$"),
    limit: int = Query(default=5, ge=1, le=100),
) -> list[dict]:
    """The latest stored headlines, newest first (the stored backlog holds about a week). Fast: it reads the copy the background job keeps fresh."""
    try:
        articles, fetched = await news_service.get_articles(category, limit)
    except MarketDataError as e:
        raise HTTPException(status_code=503, detail=f"{e}") from e
    if fetched:
        response.headers["X-News-Updated"] = fetched.isoformat()
    response.headers["Cache-Control"] = "public, max-age=60"
    return news_service.with_tickers(articles)


@router.get("/news/status")
async def news_status() -> dict:
    """When each category was last refreshed and how many articles (and pictures) it holds. For checking the setup."""
    settings = get_settings()
    return {
        "finnhub_key_configured": bool(news_service.finnhub_key()),
        "newsdata_key_configured": bool(news_service.newsdata_key()),
        "sources": {c: news_service.provider_for(c) for c in news_service.NEWS_CATEGORIES},  # which provider feeds each category (None = no key for it)
        "newsdata_refresh_every_minutes": settings.newsdata_refresh_minutes,
        "refresh_every_minutes": settings.news_refresh_minutes,
        "categories": news_service.STATUS,
    }
