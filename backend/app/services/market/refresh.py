"""Background jobs that call providers and store snapshots in cached_data. Pages only read."""
from __future__ import annotations

import asyncio
import logging
import time
from datetime import date, timedelta
from typing import Any

from app.db.session import session_maker
from app.services import cache_service
from app.services.market import hours
from app.services.market.clients import Providers, iso_utc
from app.services.market.universe import ETFS, FOREX_PAIRS, FUTURES, INDICES, STOCKS

log = logging.getLogger(__name__)

KEY_STOCKS = "market:stocks"
KEY_ETFS = "market:etfs"
KEY_FUTURES = "market:futures"
KEY_INDICES = "market:indices"
KEY_FUNDAMENTALS = "market:fundamentals"
KEY_EARNINGS = "market:earnings"
KEY_FOREX = "market:forex"

_lock = asyncio.Lock()
_running: set[str] = set()
_last_attempt: dict[str, float] = {}
MIN_RETRY_SECONDS = 300  # never hit a provider again sooner than this, even after a failure


async def _save(key: str, data: Any) -> None:
    async with session_maker()() as session:
        await cache_service.set_snapshot(session, key, data)


async def _quote_many(providers: Providers, rows: list[tuple[str, str, str]], provider: str, label: str) -> list[dict[str, Any]]:
    """Fetch quotes for a universe, tolerating individual failures."""
    sem = asyncio.Semaphore(6)

    async def one(sym: str, name: str, group: str) -> dict[str, Any] | None:
        async with sem:
            q = await (providers.finnhub.quote(sym) if provider == "finnhub" and providers.finnhub else providers.yahoo.quote(sym))
            if q is None and provider == "finnhub":  # fall back per symbol
                q = await providers.yahoo.quote(sym)
        if q is None:
            return None
        return {**q, "name": name, label: group}

    results = await asyncio.gather(*(one(*r) for r in rows))
    return [r for r in results if r]


async def refresh_stocks(providers: Providers) -> int:
    provider = providers.stock_provider
    rows = await _quote_many(providers, STOCKS, provider, "sector")
    if rows:
        await _save(KEY_STOCKS, {"as_of": iso_utc(), "provider": provider, "rows": rows})
    return len(rows)


async def refresh_etfs(providers: Providers) -> int:
    provider = providers.stock_provider
    rows = await _quote_many(providers, ETFS, provider, "asset_class")
    if rows:
        await _save(KEY_ETFS, {"as_of": iso_utc(), "provider": provider, "rows": rows})
    return len(rows)


async def refresh_indices_and_futures(providers: Providers) -> int:
    idx = await _quote_many(providers, INDICES, "yahoo", "group")
    fut = await _quote_many(providers, FUTURES, "yahoo", "group")
    if idx:
        await _save(KEY_INDICES, {"as_of": iso_utc(), "provider": "yahoo", "rows": idx})
    if fut:
        await _save(KEY_FUTURES, {"as_of": iso_utc(), "provider": "yahoo", "rows": fut})
    return len(idx) + len(fut)


async def refresh_fundamentals(providers: Providers) -> int:
    """52-week range and market cap, from Finnhub only (daily)."""
    if not providers.finnhub:
        return 0
    out: dict[str, Any] = {}
    for sym, _name, _sector in STOCKS:
        f = await providers.finnhub.fundamentals(sym)
        if f:
            out[sym] = f
    if out:
        await _save(KEY_FUNDAMENTALS, {"as_of": iso_utc(), "by_symbol": out})
    return len(out)


async def refresh_earnings(providers: Providers) -> int:
    if not providers.finnhub:
        return 0
    start = date.today()
    items = await providers.finnhub.earnings(start, start + timedelta(days=7))
    universe = {s for s, _n, _x in STOCKS}
    keep = [
        {
            "symbol": i.get("symbol"),
            "date": i.get("date"),
            "hour": i.get("hour"),
            "eps_estimate": i.get("epsEstimate"),
            "revenue_estimate": i.get("revenueEstimate"),
        }
        for i in items
        if i.get("symbol") in universe
    ]
    keep.sort(key=lambda x: (x["date"] or "", x["symbol"] or ""))
    await _save(KEY_EARNINGS, {"as_of": iso_utc(), "rows": keep})
    return len(keep)


async def refresh_forex(providers: Providers) -> dict[str, dict[str, Any]]:
    """REST poll that seeds the live ticker state and the quotes endpoint."""
    if not providers.twelvedata:
        return {}
    data = await providers.twelvedata.quotes(FOREX_PAIRS)
    if data:
        await _save(KEY_FOREX, {"as_of": iso_utc(), "provider": "twelvedata", "prices": data})
    return data


# ---------------------------------------------------------------- scheduling
BOARDS = {
    # name: (job, key, minutes while open, minutes while closed, open-check)
    "stocks": (refresh_stocks, KEY_STOCKS, None, 60, hours.us_stocks_open),
    "etfs": (refresh_etfs, KEY_ETFS, None, 60, hours.us_stocks_open),
    "futures": (refresh_indices_and_futures, KEY_FUTURES, 10, 120, hours.futures_open),
    "fundamentals": (refresh_fundamentals, KEY_FUNDAMENTALS, 1440, 1440, lambda: True),
    "earnings": (refresh_earnings, KEY_EARNINGS, 360, 360, lambda: True),
}


def interval_minutes(board: str, base_open_minutes: int) -> int:
    _job, _key, open_m, closed_m, is_open = BOARDS[board]
    if is_open():
        return open_m or base_open_minutes
    return closed_m


async def run_board(board: str, providers: Providers) -> int:
    """Run one board's job unless the same board is already running."""
    if board in _running:
        return 0
    _running.add(board)
    _last_attempt[board] = time.monotonic()
    try:
        return await BOARDS[board][0](providers)
    except Exception:  # noqa: BLE001 - one failing provider must not stop the others
        log.exception("Refresh of %s failed", board)
        return 0
    finally:
        _running.discard(board)


async def due_boards(base_open_minutes: int) -> list[str]:
    due = []
    async with session_maker()() as session:
        for board, (_job, key, *_rest) in BOARDS.items():
            snap = await cache_service.get_snapshot(session, key)
            wait = interval_minutes(board, base_open_minutes) * 60
            tried = _last_attempt.get(board)
            if tried is not None and time.monotonic() - tried < MIN_RETRY_SECONDS:
                continue
            if snap is None or cache_service.age_seconds(snap[1]) >= wait:
                due.append(board)
    return due


async def tick(providers: Providers) -> dict[str, int]:
    """Called every minute by the scheduler: refresh whatever is due."""
    done: dict[str, int] = {}
    async with _lock:
        for board in await due_boards(providers.settings.market_refresh_minutes):
            done[board] = await run_board(board, providers)
    return done
