from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter, Depends, Query, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db.session import get_session
from app.services import cache_service
from app.services.market import hours, refresh, views

router = APIRouter(prefix="/market", tags=["market"])
CACHE_HEADER = "public, max-age=30"


async def _snap(session: AsyncSession, key: str) -> dict[str, Any] | None:
    got = await cache_service.get_snapshot(session, key)
    return got[0] if got else None


def _kick(request: Request, board: str, snapshot: dict[str, Any] | None, stale_after: int) -> None:
    """A stale or missing snapshot still answers instantly; a refresh runs in the background."""
    providers = getattr(request.app.state, "providers", None)
    if providers is None or not get_settings().market_data_enabled:
        return
    if snapshot is None or views.meta(snapshot, True, stale_after)["stale"]:
        asyncio.create_task(refresh.run_board(board, providers))


@router.get("/stocks")
async def stocks(request: Request, response: Response, session: AsyncSession = Depends(get_session)) -> dict:
    s = get_settings()
    snap = await _snap(session, refresh.KEY_STOCKS)
    stale_after = max(s.market_refresh_minutes * 60 * 3, 900)
    _kick(request, "stocks", snap, stale_after)
    response.headers["Cache-Control"] = CACHE_HEADER
    return {
        "meta": views.meta(snap, hours.us_stocks_open(), stale_after),
        "data": views.stocks_view(
            snap,
            await _snap(session, refresh.KEY_FUNDAMENTALS),
            await _snap(session, refresh.KEY_EARNINGS),
            await _snap(session, refresh.KEY_INDICES),
        ),
    }


@router.get("/etfs")
async def etfs(request: Request, response: Response, session: AsyncSession = Depends(get_session)) -> dict:
    s = get_settings()
    snap = await _snap(session, refresh.KEY_ETFS)
    stale_after = max(s.market_refresh_minutes * 60 * 3, 900)
    _kick(request, "etfs", snap, stale_after)
    response.headers["Cache-Control"] = CACHE_HEADER
    return {
        "meta": views.meta(snap, hours.us_stocks_open(), stale_after),
        "data": views.etfs_view(snap, await _snap(session, refresh.KEY_INDICES)),
    }


@router.get("/futures")
async def futures(request: Request, response: Response, session: AsyncSession = Depends(get_session)) -> dict:
    snap = await _snap(session, refresh.KEY_FUTURES)
    stale_after = 1800
    _kick(request, "futures", snap, stale_after)
    response.headers["Cache-Control"] = CACHE_HEADER
    return {"meta": views.meta(snap, hours.futures_open(), stale_after), "data": views.futures_view(snap)}


@router.get("/quotes")
async def quotes(
    response: Response,
    symbols: str = Query(min_length=1, max_length=400),
    session: AsyncSession = Depends(get_session),
) -> dict:
    wanted = [x.strip() for x in symbols.split(",") if x.strip()][:25]
    rows = views.pick_quotes(
        wanted,
        await _snap(session, refresh.KEY_STOCKS),
        await _snap(session, refresh.KEY_ETFS),
        await _snap(session, refresh.KEY_FUTURES),
        await _snap(session, refresh.KEY_INDICES),
        forex=await _snap(session, refresh.KEY_FOREX),
    )
    response.headers["Cache-Control"] = CACHE_HEADER
    return {"quotes": rows}


@router.get("/status")
async def status(session: AsyncSession = Depends(get_session)) -> dict:
    """What is switched on and when each board last refreshed. Never shows a key."""
    s = get_settings()
    last: dict[str, str | None] = {}
    for name, key in (
        ("stocks", refresh.KEY_STOCKS),
        ("etfs", refresh.KEY_ETFS),
        ("futures", refresh.KEY_FUTURES),
        ("earnings", refresh.KEY_EARNINGS),
        ("fundamentals", refresh.KEY_FUNDAMENTALS),
        ("forex", refresh.KEY_FOREX),
    ):
        snap = await cache_service.get_snapshot(session, key)
        last[name] = snap[1].isoformat(timespec="seconds") + "Z" if snap else None
    return {
        "market_data_enabled": s.market_data_enabled,
        "providers": {
            "finnhub": bool(s.finnhub_api_key),
            "newsdata": bool(s.newsdata_api_key),
            "twelvedata": bool(s.market_data_api_key) and s.market_data_provider == "twelvedata",
            "yahoo": True,
        },
        "stock_quote_provider": s.stock_quote_provider,
        "open": {"us_stocks": hours.us_stocks_open(), "futures": hours.futures_open(), "forex": hours.forex_open()},
        "last_refresh": last,
    }
