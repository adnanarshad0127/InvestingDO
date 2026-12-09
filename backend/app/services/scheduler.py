"""APScheduler jobs. All of them are switched off by MARKET_DATA_ENABLED=false."""
from __future__ import annotations

import logging
from datetime import datetime, timedelta

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.core.config import Settings
from app.db.session import session_maker
from app.services import correlation, news_service, sentiment_service
from app.services.market import hours, refresh
from app.services.market.clients import Providers
from app.services.market.ticker import state as ticker_state

log = logging.getLogger(__name__)


def _safe(fn):
    async def wrapper(*args, **kwargs):
        try:
            return await fn(*args, **kwargs)
        except Exception:  # noqa: BLE001 - a job must never take the app down
            log.exception("Scheduled job %s failed", getattr(fn, "__name__", "job"))

    wrapper.__name__ = getattr(fn, "__name__", "job")
    return wrapper


async def _forex_job(providers: Providers) -> None:
    if not hours.forex_open():
        return
    data = await refresh.refresh_forex(providers)
    for sym, q in data.items():
        ticker_state.update(sym, q["price"], q.get("prev_close"))


async def _seed_ticker() -> None:
    from app.services import cache_service

    async with session_maker()() as session:
        snap = await cache_service.get_snapshot(session, refresh.KEY_FOREX)
    if snap:
        ticker_state.seed(snap[0])


def build_scheduler(settings: Settings, providers: Providers) -> AsyncIOScheduler:
    sched = AsyncIOScheduler(timezone="UTC")
    soon = datetime.utcnow() + timedelta(seconds=8)
    opts = {"max_instances": 1, "coalesce": True, "misfire_grace_time": 120}
    sched.add_job(_safe(refresh.tick), "interval", minutes=1, args=[providers], next_run_time=soon, id="boards", **opts)
    sched.add_job(
        _safe(news_service.refresh_finnhub_news), "interval", minutes=settings.news_refresh_minutes,
        args=[providers], next_run_time=soon + timedelta(seconds=10), id="news_finnhub", **opts,
    )
    sched.add_job(
        _safe(news_service.refresh_newsdata_news), "interval", minutes=settings.newsdata_refresh_minutes,
        args=[providers], next_run_time=soon + timedelta(seconds=20), id="news_newsdata", **opts,
    )
    sched.add_job(
        _safe(_forex_job), "interval", minutes=settings.forex_poll_minutes,
        args=[providers], next_run_time=soon + timedelta(seconds=5), id="forex", **opts,
    )
    sched.add_job(_safe(correlation.warm), "interval", minutes=15, args=[providers], next_run_time=soon + timedelta(seconds=30), id="correlation", **opts)
    if settings.sentiment_enabled and settings.anthropic_api_key:
        sched.add_job(_safe(sentiment_service.run_once), "interval", minutes=10, id="sentiment", **opts)
    return sched
