"""Fake data providers. No real network calls: every request is answered from these payloads."""
from __future__ import annotations

import json
from datetime import date, datetime, timedelta, timezone

import httpx

from app.core.config import Settings
from app.services.market.clients import Providers

CALLS: list[str] = []


def yahoo_payload(symbol: str, closes: list[float], hi52: float | None = None, lo52: float | None = None) -> dict:
    return {
        "chart": {
            "result": [
                {
                    "meta": {
                        "symbol": symbol,
                        "regularMarketPrice": closes[-1],
                        "regularMarketVolume": 1_000_000,
                        "fiftyTwoWeekHigh": hi52 or closes[-1] * 1.02,
                        "fiftyTwoWeekLow": lo52 or closes[-1] * 0.7,
                        "currency": "USD",
                    },
                    "indicators": {"quote": [{"close": closes}]},
                }
            ]
        }
    }


def handler(request: httpx.Request) -> httpx.Response:
    url = request.url
    CALLS.append(f"{url.host}{url.path}")
    host, path = url.host, url.path
    if host == "query1.finance.yahoo.com":
        symbol = path.rsplit("/", 1)[-1]
        if symbol == "AAPL":
            return httpx.Response(200, json=yahoo_payload(symbol, [100, 101, 110], hi52=111, lo52=60))
        if symbol == "MSFT":
            return httpx.Response(200, json=yahoo_payload(symbol, [200, 198, 190], hi52=250, lo52=185))
        if symbol == "BADSYM":
            return httpx.Response(404, json={})
        return httpx.Response(200, json=yahoo_payload(symbol, [50, 50.5, 51]))
    if host == "finnhub.io":
        if path == "/api/v1/quote":
            sym = url.params.get("symbol")
            if sym == "AAPL":
                return httpx.Response(200, json={"c": 150.0, "d": 3.0, "dp": 2.04, "h": 151, "l": 147, "o": 148, "pc": 147.0, "t": 1})
            if sym == "NONE":
                return httpx.Response(200, json={"c": 0, "d": None, "dp": None, "h": 0, "l": 0, "o": 0, "pc": 0, "t": 0})
            return httpx.Response(200, json={"c": 10.0, "d": -0.5, "dp": -4.76, "h": 11, "l": 9.5, "o": 10.4, "pc": 10.5, "t": 1})
        if path == "/api/v1/stock/metric":
            return httpx.Response(200, json={"metric": {"52WeekHigh": 160.0, "52WeekLow": 90.0}})
        if path == "/api/v1/stock/profile2":
            return httpx.Response(200, json={"marketCapitalization": 2500000.0})
        if path == "/api/v1/calendar/earnings":
            today = date.today().isoformat()
            return httpx.Response(
                200,
                json={"earningsCalendar": [
                    {"symbol": "AAPL", "date": today, "hour": "amc", "epsEstimate": 1.5, "revenueEstimate": 9e10},
                    {"symbol": "NOTINUNIVERSE", "date": today, "hour": "bmo", "epsEstimate": 1.0, "revenueEstimate": 1e9},
                ]},
            )
        if path == "/api/v1/news":
            cat = url.params.get("category")
            ts = int(datetime.now(timezone.utc).timestamp())
            return httpx.Response(
                200,
                json=[
                    {"category": cat, "datetime": ts, "headline": f"{cat.title()} headline one", "id": 1, "image": "https://img.example.com/1.jpg",
                     "source": "Wire", "summary": "<p>Summary <b>one</b></p>", "url": "https://news.example.com/1"},
                    {"category": cat, "datetime": ts - 60, "headline": "Shared headline across categories", "id": 2, "image": "",
                     "source": "Wire", "summary": "Two", "url": "https://news.example.com/2"},
                    {"category": cat, "datetime": ts - 90, "headline": "Bad link headline", "id": 3, "image": "", "source": "Wire",
                     "summary": "x", "url": "javascript:alert(1)"},
                ],
            )
    if host == "newsdata.io":
        q = url.params.get("q", "")
        return httpx.Response(
            200,
            json={"status": "success", "results": [
                {"title": f"NewsData story about {q}", "link": "https://nd.example.com/a", "description": "Desc",
                 "pubDate": (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%d %H:%M:%S"), "image_url": None, "source_name": "ND Source"},
            ]},
        )
    if host == "api.twelvedata.com":
        symbols = url.params.get("symbol", "").split(",")
        body = {s: {"symbol": s, "close": "1.0850", "previous_close": "1.0800", "percent_change": "0.46"} for s in symbols}
        if len(symbols) == 1:
            body = body[symbols[0]]
        return httpx.Response(200, json=body)
    if host == "api.frankfurter.dev":
        start = date.today() - timedelta(days=60)
        rates = {}
        for i in range(60):
            d = start + timedelta(days=i)
            if d.weekday() >= 5:
                continue
            eur = 0.92 + 0.002 * ((i * 7) % 5) + i * 0.0003
            gbp = 0.79 + 0.0015 * ((i * 7) % 5) + i * 0.0002  # moves with EUR
            jpy = 150 + ((i * 3) % 7) * 0.4 - i * 0.05
            rates[d.isoformat()] = {"EUR": eur, "GBP": gbp, "JPY": jpy, "CHF": 0.9, "AUD": 1.5, "CAD": 1.36, "NZD": 1.65}
        return httpx.Response(200, json={"base": "USD", "rates": rates})
    if host == "news.example.com":
        html = '<html><head><meta property="og:image" content="/pic/found.jpg"></head><body>hi</body></html>'
        return httpx.Response(200, text=html, headers={"content-type": "text/html"})
    if host == "api.anthropic.com":
        return httpx.Response(200, json={"content": [{"type": "text", "text": json.dumps([{"id": 1, "score": 0.6, "label": "positive"}, {"id": 2, "score": -0.7, "label": "negative"}])}]})
    if host == "sheets.example.com":
        body = json.loads(request.content)
        if body.get("secret") != "sheet-secret":
            return httpx.Response(200, json={"ok": False, "error": "bad secret"})
        CALLS.append("sheet:" + str(body["lead"]["id"]))
        return httpx.Response(200, json={"ok": True})
    return httpx.Response(404, json={"error": f"unfaked {host}{path}"})


def make_http() -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.MockTransport(handler), follow_redirects=True)


def make_providers(**overrides) -> Providers:
    base = dict(finnhub_api_key="", newsdata_api_key="", market_data_api_key="", market_data_provider="twelvedata", finnhub_calls_per_minute=100000)
    base.update(overrides)
    settings = Settings(**base)
    return Providers(settings, http=make_http())
