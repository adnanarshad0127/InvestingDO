"""python -m app.scripts.check_news   Diagnoses the news pipeline: keys, what each category uses, one live refresh, what is stored.

Prints whether a key is set, never the key itself."""
from __future__ import annotations

import asyncio

from app.core.config import get_settings
from app.db.session import dispose_engine
from app.services import news_service
from app.services.cache_service import read_snapshot


async def main() -> int:
    s = get_settings()
    print(f"MARKET_DATA_ENABLED = {s.market_data_enabled}")
    print(f"Finnhub key set     = {bool(news_service.finnhub_key())}")
    print(f"NewsData key set    = {bool(news_service.newsdata_key())}")
    print(f"Add pictures        = {s.news_enrich_images} (aim for {s.news_min_with_images}+)")
    if not any(news_service.provider_for(c) for c in news_service.NEWS_CATEGORIES):
        print("No news key is set, so nothing can be fetched. The news pages show an empty-state message until you add a key to backend/.env.")
    else:
        await news_service.refresh_all()
    total = 0
    for category in news_service.NEWS_CATEGORIES:
        provider = news_service.provider_for(category) or "no key"
        snap = await read_snapshot(news_service.cache_key(category))
        payload = snap[0] if snap else {}
        articles = payload.get("articles", []) if isinstance(payload, dict) else (payload or [])
        total += len(articles)
        pictures = sum(1 for a in articles if isinstance(a, dict) and a.get("image"))
        err = (news_service.STATUS.get(category) or {}).get("error")
        print(f"  {category:8} via {provider:8} stored {len(articles):3} ({pictures} with a picture)" + (f"  last error: {err}" if err else ""))
    print(f"Stored stories: {total}")
    await dispose_engine()
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
