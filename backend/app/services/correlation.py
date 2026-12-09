"""How closely two currency pairs move together (Pearson correlation of daily % changes).

Uses ECB reference rates from Frankfurter, one value per business day. Cached for 15 minutes.
"""
from __future__ import annotations

import re
import time
from typing import Any

import numpy as np

from app.services.market.clients import Providers
from app.services.market.universe import CORRELATION_CURRENCIES

PAIR_RE = re.compile(r"^[A-Z]{3}/[A-Z]{3}$")
_CACHE: dict[int, tuple[float, dict[str, dict[str, float]]]] = {}
TTL_SECONDS = 15 * 60


class CorrelationError(ValueError):
    def __init__(self, message: str, status: int = 422) -> None:
        super().__init__(message)
        self.status = status


def parse_pair(pair: str) -> tuple[str, str]:
    pair = pair.strip().upper()
    if not PAIR_RE.match(pair):
        raise CorrelationError(f"'{pair}' is not a pair like EUR/USD.")
    base, quote = pair.split("/")
    if base == quote or base not in CORRELATION_CURRENCIES or quote not in CORRELATION_CURRENCIES:
        raise CorrelationError(f"'{pair}' is not supported. Use: {', '.join(CORRELATION_CURRENCIES)}.")
    return base, quote


async def get_rates(providers: Providers, days: int) -> dict[str, dict[str, float]]:
    hit = _CACHE.get(days)
    if hit and time.monotonic() - hit[0] < TTL_SECONDS:
        return hit[1]
    series = await providers.frankfurter.usd_series(days, CORRELATION_CURRENCIES)
    if series:
        _CACHE[days] = (time.monotonic(), series)
        return series
    if hit:  # provider down: serve the old copy rather than nothing
        return hit[1]
    raise CorrelationError("Rate data is not available right now. Try again in a few minutes.", status=503)


def pair_series(rates: dict[str, dict[str, float]], pair: str) -> dict[str, float]:
    base, quote = parse_pair(pair)
    out = {}
    for day, r in rates.items():
        if base in r and quote in r and r[base]:
            out[day] = r[quote] / r[base]
    return out


async def correlate(providers: Providers, pair1: str, pair2: str, days: int) -> dict[str, Any]:
    p1, p2 = pair1.strip().upper(), pair2.strip().upper()
    parse_pair(p1)
    parse_pair(p2)
    if p1 == p2:
        raise CorrelationError("Choose two different pairs.")
    if not 30 <= days <= 365:
        raise CorrelationError("days must be between 30 and 365.")
    rates = await get_rates(providers, days)
    s1, s2 = pair_series(rates, p1), pair_series(rates, p2)
    common = sorted(set(s1) & set(s2))[-(days):]
    if len(common) < 12:
        raise CorrelationError("Not enough overlapping data to calculate this.", status=503)
    a = np.array([s1[d] for d in common])
    b = np.array([s2[d] for d in common])
    ra, rb = a[1:] / a[:-1] - 1, b[1:] / b[:-1] - 1
    if np.std(ra) == 0 or np.std(rb) == 0:
        raise CorrelationError("One of the series did not move, so correlation is undefined.", status=503)
    corr = float(np.corrcoef(ra, rb)[0, 1])
    return {
        "pair1": p1,
        "pair2": p2,
        "days": days,
        "correlation": round(corr, 3),
        "observations": int(len(ra)),
        "from": common[0],
        "to": common[-1],
        "method": "Pearson correlation of daily percentage changes",
        "source": "ECB reference rates via Frankfurter",
    }


async def warm(providers: Providers) -> None:
    for d in (30, 90, 180):
        try:
            await get_rates(providers, d)
        except CorrelationError:
            return
