"""The news side of the data providers: Finnhub's /news and NewsData.io's /latest, plus the helpers the news service needs.

Ported from the FX Advisor Pro site. It sits beside clients.py (which keeps the quote clients the market boards use) instead
of replacing it: both files have a FinnhubClient and a NewsDataClient, and the market code depends on the ones in
clients.py. Only the news methods are carried over here.

Keys come from settings and are never logged or returned. These clients raise on trouble (MarketDataError, RateLimited,
AuthError) so the news service can tell "the provider is down" from "there is no news".
"""
from __future__ import annotations

import asyncio
import logging

import httpx

from app.core.config import get_settings
from app.services.market.limiter import AsyncRateLimiter

logger = logging.getLogger(__name__)

# httpx logs every request address at INFO level, and both news providers take the API key in the address.
# Keep that out of the logs.
logging.getLogger("httpx").setLevel(logging.WARNING)

# Some news sites refuse requests that do not look like a browser.
BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


class MarketDataError(Exception):
    """A provider call failed in a way worth logging once and skipping."""


class RateLimited(MarketDataError):
    def __init__(self, retry_after: float = 30.0):
        super().__init__(f"rate limited, retry after {retry_after:.0f}s")
        self.retry_after = retry_after


class AuthError(MarketDataError):
    """The provider rejected our API key."""


_transport_override: httpx.AsyncBaseTransport | None = None


def use_transport(transport: httpx.AsyncBaseTransport | None) -> None:
    """Tests only: route every news provider call through a fake transport instead of the internet."""
    global _transport_override
    _transport_override = transport


def make_client(timeout: float = 12.0) -> httpx.AsyncClient:
    """One place that builds the HTTP client for news, so tests can swap in a fake transport."""
    return httpx.AsyncClient(
        timeout=timeout, headers={"User-Agent": BROWSER_UA, "Accept": "application/json"}, follow_redirects=True, transport=_transport_override
    )


_limiter: tuple[asyncio.AbstractEventLoop, AsyncRateLimiter] | None = None


def finnhub_limiter() -> AsyncRateLimiter:
    """One shared limiter for every Finnhub news call, so the plan's per-minute cap holds."""
    global _limiter
    loop = asyncio.get_running_loop()
    if _limiter is None or _limiter[0] is not loop:
        _limiter = (loop, AsyncRateLimiter(get_settings().finnhub_calls_per_minute))
    return _limiter[1]


def finnhub_key() -> str | None:
    key = (get_settings().finnhub_api_key or "").strip()
    return None if not key or key == "your_finnhub_api_key_here" else key


def newsdata_key() -> str | None:
    key = (get_settings().newsdata_api_key or "").strip()
    return None if not key or key.startswith("your_") or "PASTE" in key.upper() else key  # "your_…" / "PASTE_YOUR_KEY_HERE": the example text was never replaced


# ---------------------------------------------------------------------------------------------------------------
# Finnhub
# ---------------------------------------------------------------------------------------------------------------


class FinnhubClient:
    def __init__(self, client: httpx.AsyncClient, key: str):
        self.http = client
        self.key = key
        self.base = get_settings().finnhub_base_url.rstrip("/")

    async def _get(self, path: str, **params):
        await finnhub_limiter().acquire()
        try:
            resp = await self.http.get(f"{self.base}{path}", params={**params, "token": self.key})
        except httpx.HTTPError as e:
            raise MarketDataError(f"Finnhub {path} request failed: {e.__class__.__name__}") from e
        if resp.status_code == 429:
            raise RateLimited(float(resp.headers.get("Retry-After", 30)))
        if resp.status_code == 401:
            raise AuthError("Finnhub rejected the API key (check FINNHUB_API_KEY in backend/.env)")
        if resp.status_code == 403:
            raise MarketDataError(f"Finnhub {path}: not included in the free plan")
        if resp.status_code != 200:
            raise MarketDataError(f"Finnhub {path}: HTTP {resp.status_code}")
        try:
            return resp.json()
        except ValueError as e:
            raise MarketDataError(f"Finnhub {path}: not JSON") from e

    async def news(self, category: str) -> list[dict]:
        d = await self._get("/news", category=category)
        return d if isinstance(d, list) else []


# ---------------------------------------------------------------------------------------------------------------
# NewsData.io
# ---------------------------------------------------------------------------------------------------------------


class NewsDataClient:
    """The /latest endpoint. One request returns up to 10 stories and uses one of the free plan's 200 daily credits."""

    def __init__(self, client: httpx.AsyncClient, key: str):
        self.http = client
        self.key = key
        self.base = get_settings().newsdata_base_url.rstrip("/")

    async def latest(self, query: str, category: str = "business") -> list[dict]:
        try:
            resp = await self.http.get(
                f"{self.base}/latest", params={"apikey": self.key, "q": query, "language": "en", "category": category}
            )
        except httpx.HTTPError as e:
            # Only the error's type: its text can contain the request address, which contains the key.
            raise MarketDataError(f"NewsData.io request failed: {e.__class__.__name__}") from e
        try:
            body = resp.json()
        except ValueError:
            body = None
        results = body.get("results") if isinstance(body, dict) else None
        message = (results.get("message") if isinstance(results, dict) else None) or ""
        code = str((results.get("code") if isinstance(results, dict) else "") or "")
        if resp.status_code == 429 or code == "RateLimitExceeded":
            raise RateLimited(3600.0)  # the daily credits are used up; they come back on their own
        if resp.status_code in (401, 403) or code in ("Unauthorized", "ApiKeyMissing", "InvalidKey"):
            raise AuthError("NewsData.io rejected the API key (check NEWSDATA_API_KEY in backend/.env)")
        if resp.status_code != 200 or not isinstance(body, dict) or body.get("status") != "success":
            detail = f": {message[:200]}" if message else f": HTTP {resp.status_code}"
            raise MarketDataError(f"NewsData.io /latest{detail}")
        return [a for a in results if isinstance(a, dict)] if isinstance(results, list) else []
