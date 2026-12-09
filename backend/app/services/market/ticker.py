"""Live forex prices kept in memory and pushed to browsers once a second by /ws/ticker.

Seeded from the REST poll (cached_data, every FOREX_POLL_MINUTES) and, when a Twelve Data
key is set, updated by its WebSocket during forex hours. Per process, fine for one server.
"""
from __future__ import annotations

import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Any

from app.core.config import Settings
from app.services.market import hours
from app.services.market.clients import TWELVEDATA_WS_URL, iso_utc
from app.services.market.universe import FOREX_PAIRS

log = logging.getLogger(__name__)


class TickerState:
    def __init__(self) -> None:
        self.prices: dict[str, dict[str, Any]] = {}
        self.updated: datetime | None = None

    def update(self, symbol: str, price: float, prev_close: float | None = None) -> None:
        old = self.prices.get(symbol, {})
        prev = prev_close if prev_close else old.get("prev_close")
        pct = ((price - prev) / prev * 100) if prev else None
        self.prices[symbol] = {"symbol": symbol, "price": price, "prev_close": prev, "change_pct": pct}
        self.updated = datetime.now(timezone.utc)

    def seed(self, snapshot: dict[str, Any] | None) -> None:
        for sym, q in ((snapshot or {}).get("prices") or {}).items():
            if q.get("price"):
                self.update(sym, q["price"], q.get("prev_close"))

    def message(self) -> dict[str, Any]:
        return {
            "type": "prices",
            "ts": iso_utc(),
            "market_open": hours.forex_open(),
            "prices": [self.prices[s] for s in FOREX_PAIRS if s in self.prices],
        }


state = TickerState()


async def stream_forever(settings: Settings) -> None:
    """Consume Twelve Data's WebSocket while forex is open; reconnect with back-off. No key = idle."""
    if not settings.market_data_api_key or settings.market_data_provider != "twelvedata":
        return
    import websockets  # imported here so the backend still starts if it is missing

    delay = 5
    while True:
        if not hours.forex_open():
            await asyncio.sleep(300)
            continue
        try:
            async with websockets.connect(f"{TWELVEDATA_WS_URL}?apikey={settings.market_data_api_key}", ping_interval=None) as ws:
                await ws.send(json.dumps({"action": "subscribe", "params": {"symbols": ",".join(FOREX_PAIRS)}}))
                delay = 5
                last_beat = asyncio.get_event_loop().time()
                while hours.forex_open():
                    try:
                        raw = await asyncio.wait_for(ws.recv(), timeout=10)
                    except asyncio.TimeoutError:
                        raw = None
                    now = asyncio.get_event_loop().time()
                    if now - last_beat >= 10:
                        await ws.send(json.dumps({"action": "heartbeat"}))
                        last_beat = now
                    if not raw:
                        continue
                    msg = json.loads(raw)
                    if msg.get("event") == "price" and msg.get("symbol") and msg.get("price") is not None:
                        state.update(msg["symbol"], float(msg["price"]))
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001 - keep trying; never crash the app
            log.warning("Ticker stream dropped (%s); retrying in %ss", type(exc).__name__, delay)
            await asyncio.sleep(delay)
            delay = min(delay * 2, 300)
