"""FastAPI app: CORS, startup/shutdown, and every router under /api (plus /ws)."""
from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    admin,
    admin_bonuses,
    admin_brokers,
    auth,
    bonuses,
    brokers,
    correlation,
    go,
    health,
    leads,
    market,
    news,
    sentiment,
    trustpilot,
)
from app.api.ws import ticker as ws_ticker
from app.core.config import get_settings
from app.db.session import dispose_engine
from app.services import news_service
from app.services.market import ticker as ticker_service

log = logging.getLogger("app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    settings.resolved_auth_secret()  # fail fast in production when AUTH_SECRET is missing
    scheduler = None
    stream_task = None
    news_warmup = None
    app.state.providers = None
    if settings.market_data_enabled:
        from app.services.market.clients import Providers
        from app.services.scheduler import _seed_ticker, build_scheduler

        providers = Providers(settings)
        app.state.providers = providers
        scheduler = build_scheduler(settings, providers)
        scheduler.start()
        try:
            await _seed_ticker()
        except Exception:  # noqa: BLE001 - the database may still be starting; not fatal
            log.warning("Could not seed the ticker from the database yet.")
        stream_task = asyncio.create_task(ticker_service.stream_forever(settings))
        # Fill an empty or out-of-date news store now instead of waiting for the first interval.
        news_warmup = asyncio.create_task(news_service.refresh_stale())
    try:
        yield
    finally:
        if stream_task:
            stream_task.cancel()
        if news_warmup:
            news_warmup.cancel()
        if scheduler:
            scheduler.shutdown(wait=False)
        if app.state.providers:
            await app.state.providers.close()
        await dispose_engine()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Broker comparison site API",
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs" if not settings.is_production else None,
        redoc_url=None,
        openapi_url="/openapi.json" if not settings.is_production else None,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Content-Type"],
    )
    for module in (
        health, brokers, go, auth, leads, bonuses, trustpilot, market, news, correlation, sentiment,
        admin, admin_brokers, admin_bonuses,
    ):
        app.include_router(module.router, prefix="/api")
    app.include_router(ws_ticker.router)
    return app


app = create_app()
