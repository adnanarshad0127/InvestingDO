"""python -m app.scripts.check_news   Diagnoses the news pipeline: keys, stored counts, and one live refresh."""
from __future__ import annotations

import asyncio

from app.core.config import get_settings
from app.db.session import dispose_engine, session_maker
from app.services import news_service
from app.services.market.clients import Providers


async def main() -> int:
    s = get_settings()
    print(f"MARKET_DATA_ENABLED = {s.market_data_enabled}")
    print(f"Finnhub key set     = {bool(s.finnhub_api_key)}")
    print(f"NewsData key set    = {bool(s.newsdata_api_key)}")
    print(f"Add pictures        = {s.news_enrich_images} (aim for {s.news_min_with_images}+)")
    p = Providers(s)
    a = await news_service.refresh_finnhub_news(p)
    b = await news_service.refresh_newsdata_news(p)
    print(f"New stories this run: Finnhub {a}, NewsData {b}")
    async with session_maker()() as session:
        status = await news_service.news_status(session, {"finnhub": bool(p.finnhub), "newsdata": bool(p.newsdata)})
    print(f"Stored stories: {status['total']}  by category: {status['counts']}")
    if status["total"] == 0:
        print("No stories stored. Without keys the news page shows an empty-state message; add keys to backend/.env.")
    await p.close()
    await dispose_engine()
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
