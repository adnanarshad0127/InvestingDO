"""Thin clients for the data providers. Only background jobs use these; page code never does.

Each client takes an httpx.AsyncClient so tests can inject a fake transport (no real network).
Keys are read from settings and are never logged or returned.
"""
from __future__ import annotations

import logging
from datetime import date, datetime, timedelta, timezone
from typing import Any

import httpx

from app.core.config import Settings, get_settings
from app.services.market.limiter import AsyncRateLimiter

log = logging.getLogger(__name__)

FINNHUB_URL = "https://finnhub.io/api/v1"
YAHOO_CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart"
NEWSDATA_URL = "https://newsdata.io/api/1/latest"
TWELVEDATA_URL = "https://api.twelvedata.com"
TWELVEDATA_WS_URL = "wss://ws.twelvedata.com/v1/quotes/price"
FRANKFURTER_URL = "https://api.frankfurter.dev/v1"

USER_AGENT = "Mozilla/5.0 (compatible; SiteMarketBot/1.0)"

# One request per symbol already returns the daily closes. Asking for a month instead of five days costs nothing
# extra and gives the little trend line shown beside each price (about 21 trading days).
SPARK_RANGE = "1mo"
SPARK_POINTS = 22


def new_http_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=15, headers={"User-Agent": USER_AGENT}, follow_redirects=True)


def _f(v: Any) -> float | None:
    try:
        if v is None or v == "":
            return None
        x = float(v)
        return x if x == x else None  # drop NaN
    except (TypeError, ValueError):
        return None


class YahooClient:
    """Yahoo's chart endpoint. Unofficial and keyless; fine for a free fallback, not a licence to redistribute."""

    def __init__(self, http: httpx.AsyncClient) -> None:
        self.http = http

    async def quote(self, symbol: str) -> dict[str, Any] | None:
        try:
            r = await self.http.get(f"{YAHOO_CHART_URL}/{symbol}", params={"range": SPARK_RANGE, "interval": "1d"})
            r.raise_for_status()
            result = (r.json().get("chart", {}).get("result") or [None])[0]
        except (httpx.HTTPError, ValueError):
            return None
        if not result:
            return None
        meta = result.get("meta", {})
        closes = [c for c in (result.get("indicators", {}).get("quote", [{}])[0].get("close") or []) if c is not None]
        price = _f(meta.get("regularMarketPrice")) or (closes[-1] if closes else None)
        if price is None:
            return None
        prev = closes[-2] if len(closes) >= 2 else _f(meta.get("chartPreviousClose")) or _f(meta.get("previousClose"))
        change = (price - prev) if prev else None
        pct = (change / prev * 100) if (change is not None and prev) else None
        return {
            "symbol": symbol,
            "price": price,
            "prev_close": prev,
            "change": change,
            "change_pct": pct,
            "high": _f(meta.get("regularMarketDayHigh")),
            "low": _f(meta.get("regularMarketDayLow")),
            "volume": _f(meta.get("regularMarketVolume")),
            "week52_high": _f(meta.get("fiftyTwoWeekHigh")),
            "week52_low": _f(meta.get("fiftyTwoWeekLow")),
            "currency": meta.get("currency"),
            "spark": [round(c, 4) for c in closes[-SPARK_POINTS:]],
        }


class FinnhubClient:
    def __init__(self, http: httpx.AsyncClient, key: str, limiter: AsyncRateLimiter) -> None:
        self.http, self.key, self.limiter = http, key, limiter

    async def _get(self, path: str, **params: Any) -> Any:
        await self.limiter.acquire()
        r = await self.http.get(f"{FINNHUB_URL}{path}", params={**params, "token": self.key})
        r.raise_for_status()
        return r.json()

    async def quote(self, symbol: str) -> dict[str, Any] | None:
        try:
            d = await self._get("/quote", symbol=symbol)
        except (httpx.HTTPError, ValueError):
            return None
        price = _f(d.get("c"))
        if not price:  # Finnhub returns zeros for unknown symbols
            return None
        return {
            "symbol": symbol,
            "price": price,
            "prev_close": _f(d.get("pc")),
            "change": _f(d.get("d")),
            "change_pct": _f(d.get("dp")),
            "high": _f(d.get("h")),
            "low": _f(d.get("l")),
            "volume": None,
        }

    async def fundamentals(self, symbol: str) -> dict[str, Any] | None:
        try:
            m = (await self._get("/stock/metric", symbol=symbol, metric="all")).get("metric", {})
            p = await self._get("/stock/profile2", symbol=symbol)
        except (httpx.HTTPError, ValueError):
            return None
        cap = _f(p.get("marketCapitalization"))  # millions of USD
        return {
            "week52_high": _f(m.get("52WeekHigh")),
            "week52_low": _f(m.get("52WeekLow")),
            "market_cap": cap * 1_000_000 if cap else None,
        }

    async def earnings(self, start: date, end: date) -> list[dict[str, Any]]:
        try:
            d = await self._get("/calendar/earnings", **{"from": start.isoformat(), "to": end.isoformat()})
        except (httpx.HTTPError, ValueError):
            return []
        return list(d.get("earningsCalendar") or [])

    async def news(self, category: str) -> list[dict[str, Any]]:
        try:
            d = await self._get("/news", category=category)
        except (httpx.HTTPError, ValueError):
            return []
        return d if isinstance(d, list) else []


class NewsDataClient:
    def __init__(self, http: httpx.AsyncClient, key: str) -> None:
        self.http, self.key = http, key

    async def latest(self, query: str, **extra: Any) -> list[dict[str, Any]]:
        try:
            r = await self.http.get(NEWSDATA_URL, params={"apikey": self.key, "q": query, "language": "en", **extra})
            r.raise_for_status()
            d = r.json()
        except (httpx.HTTPError, ValueError):
            return []
        return list(d.get("results") or []) if d.get("status") == "success" else []


class TwelveDataClient:
    def __init__(self, http: httpx.AsyncClient, key: str) -> None:
        self.http, self.key = http, key

    async def quotes(self, symbols: list[str]) -> dict[str, dict[str, Any]]:
        """Latest price and daily change for forex pairs, one credit per symbol."""
        if not symbols:
            return {}
        try:
            r = await self.http.get(f"{TWELVEDATA_URL}/quote", params={"symbol": ",".join(symbols), "apikey": self.key})
            r.raise_for_status()
            data = r.json()
        except (httpx.HTTPError, ValueError):
            return {}
        if len(symbols) == 1 and "symbol" in data:
            data = {symbols[0]: data}
        out: dict[str, dict[str, Any]] = {}
        for sym in symbols:
            d = data.get(sym) or {}
            price = _f(d.get("close"))
            if price is None or d.get("status") == "error" or d.get("code"):
                continue
            out[sym] = {"price": price, "prev_close": _f(d.get("previous_close")), "change_pct": _f(d.get("percent_change"))}
        return out


class FrankfurterClient:
    """ECB reference rates (units of each currency per 1 USD), one value per business day."""

    def __init__(self, http: httpx.AsyncClient) -> None:
        self.http = http

    async def usd_series(self, days: int, currencies: list[str]) -> dict[str, dict[str, float]]:
        end = date.today()
        start = end - timedelta(days=days + 7)
        symbols = ",".join(c for c in currencies if c != "USD")
        try:
            r = await self.http.get(f"{FRANKFURTER_URL}/{start.isoformat()}..{end.isoformat()}", params={"base": "USD", "symbols": symbols})
            r.raise_for_status()
            rates = r.json().get("rates") or {}
        except (httpx.HTTPError, ValueError):
            return {}
        return {d: {**{k: float(v) for k, v in day.items()}, "USD": 1.0} for d, day in sorted(rates.items())}


class Providers:
    """Everything the jobs need, built once from settings."""

    def __init__(self, settings: Settings | None = None, http: httpx.AsyncClient | None = None) -> None:
        s = settings or get_settings()
        self.settings = s
        self.http = http or new_http_client()
        self.limiter = AsyncRateLimiter(s.finnhub_calls_per_minute)
        self.yahoo = YahooClient(self.http)
        self.finnhub = FinnhubClient(self.http, s.finnhub_api_key, self.limiter) if s.finnhub_api_key else None
        self.newsdata = NewsDataClient(self.http, s.newsdata_api_key) if s.newsdata_api_key else None
        self.twelvedata = (
            TwelveDataClient(self.http, s.market_data_api_key)
            if s.market_data_api_key and s.market_data_provider == "twelvedata"
            else None
        )
        self.frankfurter = FrankfurterClient(self.http)

    @property
    def stock_provider(self) -> str:
        pref = self.settings.stock_quote_provider
        if pref == "finnhub" and self.finnhub:
            return "finnhub"
        if pref == "yahoo":
            return "yahoo"
        return "finnhub" if self.finnhub else "yahoo"

    async def close(self) -> None:
        await self.http.aclose()


def iso_utc(dt: datetime | None = None) -> str:
    return (dt or datetime.now(timezone.utc)).astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
