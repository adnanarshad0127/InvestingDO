import pytest

from app.services import correlation as svc
from tests.fake_providers import make_providers


def test_pair_parsing():
    assert svc.parse_pair("eur/usd") == ("EUR", "USD")
    for bad in ("EURUSD", "EUR/EUR", "EUR/XXX", "EUR/USD/GBP", "", "<script>"):
        with pytest.raises(svc.CorrelationError):
            svc.parse_pair(bad)


async def test_correlation_math_with_fake_rates():
    svc._CACHE.clear()
    p = make_providers()
    out = await svc.correlate(p, "EUR/USD", "GBP/USD", 30)
    assert -1 <= out["correlation"] <= 1
    assert out["correlation"] > 0.9  # the fake EUR and GBP series move together
    assert out["observations"] >= 12 and out["method"].startswith("Pearson")
    inverse = await svc.correlate(p, "EUR/USD", "USD/EUR", 30)
    assert inverse["correlation"] < -0.99  # a pair and its mirror move opposite


async def test_correlation_input_errors():
    svc._CACHE.clear()
    p = make_providers()
    with pytest.raises(svc.CorrelationError):
        await svc.correlate(p, "EUR/USD", "EUR/USD", 30)
    with pytest.raises(svc.CorrelationError):
        await svc.correlate(p, "EUR/USD", "GBP/USD", 5)
    with pytest.raises(svc.CorrelationError):
        await svc.correlate(p, "EUR/USD", "GBP/USD", 999)


async def test_endpoint_is_for_members_and_reports_errors(client, member):
    from app.main import app

    app.state.providers = None
    assert (await member.get("/api/correlation")).status_code == 503  # market data switched off
    svc._CACHE.clear()
    app.state.providers = make_providers()
    ok = await member.get("/api/correlation?pair1=EUR/USD&pair2=GBP/USD&days=30")
    assert ok.status_code == 200 and "correlation" in ok.json()
    assert (await member.get("/api/correlation?pair1=EUR/USD&pair2=EUR/USD")).status_code == 422
    assert (await member.get("/api/correlation?pair1=bad&pair2=GBP/USD")).status_code == 422
    app.state.providers = None
