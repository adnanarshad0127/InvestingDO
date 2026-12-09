"""python -m app.scripts.check_market_data   One small call to each provider. Prints OK / FAIL / SKIP, never a key."""
from __future__ import annotations

import asyncio

from app.core.config import get_settings
from app.services.market.clients import Providers


async def main() -> int:
    s = get_settings()
    p = Providers(s)
    bad = 0

    def show(name: str, ok: bool | None, note: str = "") -> None:
        nonlocal bad
        label = "SKIP" if ok is None else "OK  " if ok else "FAIL"
        bad += 1 if ok is False else 0
        print(f"[{label}] {name}{' - ' + note if note else ''}")

    q = await p.yahoo.quote("AAPL")
    show("Yahoo Finance (no key)", q is not None, "" if q else "no answer; Yahoo's free endpoint is unofficial and can change")
    if p.finnhub:
        q = await p.finnhub.quote("AAPL")
        show("Finnhub quote", q is not None, "" if q else "check FINNHUB_API_KEY and your plan")
    else:
        show("Finnhub", None, "FINNHUB_API_KEY is empty (Yahoo is used instead)")
    if p.newsdata:
        r = await p.newsdata.latest("forex")
        show("NewsData.io", bool(r), "" if r else "no articles; check NEWSDATA_API_KEY")
    else:
        show("NewsData.io", None, "NEWSDATA_API_KEY is empty (gold and stocks news stay empty)")
    if p.twelvedata:
        r = await p.twelvedata.quotes(["EUR/USD"])
        show("Twelve Data", bool(r), "" if r else "check MARKET_DATA_API_KEY")
    else:
        show("Twelve Data", None, "MARKET_DATA_API_KEY is empty (the forex strip stays still)")
    series = await p.frankfurter.usd_series(30, ["EUR", "GBP"])
    show("Frankfurter (ECB rates, no key)", bool(series))
    await p.close()
    print("\nAll checks passed." if not bad else f"\n{bad} check(s) failed.")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
