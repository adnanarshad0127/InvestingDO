from datetime import datetime, timezone

import httpx
import pytest

from app.db.session import session_maker
from app.services import cache_service
from app.services.market import hours, refresh, views
from app.services.market.clients import SPARK_POINTS, YahooClient
from app.services.market.limiter import AsyncRateLimiter
from tests import fake_providers
from tests.fake_providers import make_providers


def utc(y, m, d, h, mi=0):
    return datetime(y, m, d, h, mi, tzinfo=timezone.utc)


def test_us_stock_hours():
    # 2026-10-21 is a Wednesday. 14:30 UTC = 10:30 ET (EDT).
    assert hours.us_stocks_open(utc(2026, 10, 21, 14, 30)) is True
    assert hours.us_stocks_open(utc(2026, 10, 21, 12, 0)) is False  # 08:00 ET
    assert hours.us_stocks_open(utc(2026, 10, 21, 20, 30)) is False  # 16:30 ET
    assert hours.us_stocks_open(utc(2026, 10, 24, 15, 0)) is False  # Saturday


def test_forex_and_futures_week():
    assert hours.forex_open(utc(2026, 10, 21, 3)) is True
    assert hours.forex_open(utc(2026, 10, 24, 12)) is False  # Saturday
    assert hours.forex_open(utc(2026, 10, 25, 20, 0)) is False  # Sunday 16:00 ET: not yet
    assert hours.forex_open(utc(2026, 10, 25, 22, 30)) is True  # Sunday 18:30 ET
    assert hours.forex_open(utc(2026, 10, 23, 22, 30)) is False  # Friday 18:30 ET
    assert hours.futures_open(utc(2026, 10, 21, 21, 30)) is False  # 17:30 ET daily break
    assert hours.futures_open(utc(2026, 10, 21, 23, 30)) is True


async def test_rate_limiter_blocks_the_extra_call():
    lim = AsyncRateLimiter(2, per_seconds=0.3)
    import time

    t0 = time.monotonic()
    for _ in range(3):
        await lim.acquire()
    assert time.monotonic() - t0 >= 0.25


async def test_yahoo_quote_math_and_failures():
    p = make_providers()
    q = await p.yahoo.quote("AAPL")
    assert q["price"] == 110 and q["prev_close"] == 101
    assert round(q["change"], 2) == 9 and round(q["change_pct"], 2) == round(9 / 101 * 100, 2)
    assert q["week52_high"] == 111
    assert await p.yahoo.quote("BADSYM") is None


async def test_yahoo_quote_keeps_a_month_of_closes_for_the_sparkline():
    seen: dict[str, str] = {}
    closes = [float(i) for i in range(1, 41)]

    def answer(request: httpx.Request) -> httpx.Response:
        seen.update(dict(request.url.params))
        return httpx.Response(200, json=fake_providers.yahoo_payload("XYZ", closes))

    async with httpx.AsyncClient(transport=httpx.MockTransport(answer)) as http:
        q = await YahooClient(http).quote("XYZ")
    assert seen["range"] == "1mo" and seen["interval"] == "1d"  # still ONE request per symbol
    assert q["spark"] == closes[-SPARK_POINTS:] and len(q["spark"]) == SPARK_POINTS
    assert q["price"] == 40 and q["prev_close"] == 39  # the day-change maths is unchanged

    short = await YahooClient(httpx.AsyncClient(transport=httpx.MockTransport(lambda r: httpx.Response(200, json=fake_providers.yahoo_payload("S", [1.5, 2.5]))))).quote("S")
    assert short["spark"] == [1.5, 2.5]


async def test_finnhub_quote_and_zero_means_unknown():
    p = make_providers(finnhub_api_key="key")
    assert (await p.finnhub.quote("AAPL"))["change_pct"] == 2.04
    assert await p.finnhub.quote("NONE") is None
    f = await p.finnhub.fundamentals("AAPL")
    assert f == {"week52_high": 160.0, "week52_low": 90.0, "market_cap": 2.5e12}


async def test_provider_choice():
    assert make_providers().stock_provider == "yahoo"
    assert make_providers(finnhub_api_key="k").stock_provider == "finnhub"
    assert make_providers(finnhub_api_key="k", stock_quote_provider="yahoo").stock_provider == "yahoo"
    assert make_providers(stock_quote_provider="finnhub").stock_provider == "yahoo"  # no key -> cannot use it


async def test_refresh_stocks_stores_a_snapshot_and_endpoint_shapes_it(client):
    p = make_providers()
    n = await refresh.refresh_stocks(p)
    assert n > 30
    r = (await client.get("/api/market/stocks")).json()
    assert r["meta"]["available"] is True and r["meta"]["provider"] == "yahoo"
    data = r["data"]
    assert data["gainers"][0]["symbol"] == "AAPL"  # +8.9% in the fake feed
    assert data["losers"][0]["symbol"] == "MSFT"
    assert any(x["symbol"] == "AAPL" for x in data["near_52w_high"])  # 110 vs high 111
    assert any(x["symbol"] == "MSFT" for x in data["near_52w_low"])  # 190 vs low 185
    assert data["sectors"] and "avg_change_pct" in data["sectors"][0]


async def test_endpoints_answer_even_with_nothing_stored(client):
    for path in ("/api/market/stocks", "/api/market/etfs", "/api/market/futures"):
        r = await client.get(path)
        assert r.status_code == 200 and r.json()["meta"]["available"] is False
    assert (await client.get("/api/market/quotes?symbols=AAPL")).json() == {"quotes": []}


async def test_finnhub_path_adds_fundamentals_and_earnings(client):
    p = make_providers(finnhub_api_key="key")
    await refresh.refresh_stocks(p)
    await refresh.refresh_fundamentals(p)
    assert await refresh.refresh_earnings(p) == 1  # only the in-universe symbol is kept
    r = (await client.get("/api/market/stocks")).json()
    assert r["meta"]["provider"] == "finnhub"
    assert r["data"]["earnings"][0]["symbol"] == "AAPL"
    aapl = [x for x in r["data"]["rows"] if x["symbol"] == "AAPL"][0]
    assert aapl["week52_high"] == 160.0 and aapl["market_cap"] == 2.5e12


async def test_etfs_futures_indices_and_quotes(client):
    p = make_providers()
    assert await refresh.refresh_etfs(p) > 10
    assert await refresh.refresh_indices_and_futures(p) > 10
    etfs = (await client.get("/api/market/etfs")).json()
    assert etfs["data"]["asset_classes"] and etfs["data"]["indices"]
    fut = (await client.get("/api/market/futures")).json()
    assert {g["group"] for g in fut["data"]["groups"]} >= {"Energy", "Metals"}
    q = (await client.get("/api/market/quotes?symbols=spy,GC=F,ZZZZ")).json()["quotes"]
    assert {x["symbol"] for x in q} == {"SPY", "GC=F"}


async def test_forex_snapshot_feeds_quotes_and_ticker(client):
    from app.services.market.ticker import TickerState

    p = make_providers(market_data_api_key="k")
    data = await refresh.refresh_forex(p)
    assert set(data) == set(["EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD", "USD/CAD", "NZD/USD"])
    q = (await client.get("/api/market/quotes?symbols=EUR/USD")).json()["quotes"]
    assert q[0]["price"] == 1.085
    st = TickerState()
    async with session_maker()() as s:
        snap = await cache_service.get_snapshot(s, refresh.KEY_FOREX)
    st.seed(snap[0])
    msg = st.message()
    assert msg["type"] == "prices" and len(msg["prices"]) == 7
    assert round(msg["prices"][0]["change_pct"], 2) == round((1.085 - 1.08) / 1.08 * 100, 2)


async def test_no_keys_means_forex_job_does_nothing():
    assert await refresh.refresh_forex(make_providers()) == {}


async def test_status_never_shows_keys(client, monkeypatch, settings):
    monkeypatch.setattr(settings, "finnhub_api_key", "SUPER-SECRET-KEY")
    r = await client.get("/api/market/status")
    assert r.status_code == 200
    assert "SUPER-SECRET-KEY" not in r.text
    assert r.json()["providers"]["finnhub"] is True and r.json()["providers"]["newsdata"] is False


async def test_due_boards_and_retry_guard(monkeypatch):
    p = make_providers()
    refresh._last_attempt.clear()
    assert "stocks" in await refresh.due_boards(5)
    await refresh.tick(p)
    assert "stocks" not in await refresh.due_boards(5)  # fresh snapshot
    # a board that produced nothing is not retried inside the guard window
    refresh._last_attempt["etfs"] = __import__("time").monotonic()
    assert "etfs" not in await refresh.due_boards(5)


def test_view_helpers():
    assert views.near_range([{"symbol": "X", "price": 99, "week52_high": 100, "week52_low": 50}], "high")[0]["gap_pct"] == 1.0
    assert views.near_range([{"symbol": "X", "price": 60, "week52_high": 100, "week52_low": 50}], "high") == []
    assert views.meta(None, True, 10)["available"] is False
    old = views.meta({"as_of": "2000-01-01T00:00:00Z", "provider": "x"}, False, 60)
    assert old["stale"] is True


async def test_websocket_ticker_sends_prices(monkeypatch):
    from starlette.testclient import TestClient

    from app.main import app
    from app.services.market.ticker import state

    state.update("EUR/USD", 1.1, 1.0)
    with TestClient(app) as tc:
        with tc.websocket_connect("/ws/ticker") as ws:
            msg = ws.receive_json()
    assert msg["type"] == "prices"
    eur = [p for p in msg["prices"] if p["symbol"] == "EUR/USD"][0]
    assert eur["price"] == 1.1 and round(eur["change_pct"], 1) == 10.0
    state.prices.clear()
    _ = (pytest, fake_providers)
