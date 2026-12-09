"""NewsData.io as a news source: Gold and Stocks news, a stand-in for Finnhub, and care with the free plan's 200 daily requests."""
import asyncio
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from sqlalchemy import text

from app.core.config import get_settings
from app.services import news_service as N
from app.services.cache_service import read_snapshot as get_snapshot, set_cached
from app.services.market import news_clients as clients
from tests.news_fakes import Providers, article, html_page, nd_article


@pytest.fixture
def net(monkeypatch, store):
    providers = Providers()
    settings = get_settings()
    monkeypatch.setattr(settings, "finnhub_api_key", "")
    monkeypatch.setattr(settings, "newsdata_api_key", "nd-test-key")
    monkeypatch.setattr(settings, "finnhub_calls_per_minute", 600_000)
    monkeypatch.setattr(settings, "news_enrich_images", True)
    monkeypatch.setattr(settings, "news_min_with_images", 3)
    monkeypatch.setattr(settings, "news_refresh_minutes", 30)
    monkeypatch.setattr(settings, "newsdata_refresh_minutes", 60)

    async def public(host, port):
        return ["93.184.216.34"]

    monkeypatch.setattr(N, "_resolve", public)
    clients._limiter = None
    clients.use_transport(httpx.MockTransport(providers))
    N.STATUS.clear()
    N._last_attempt.clear()
    providers.newsdata = [nd_article(i) for i in range(1, 7)]
    yield providers
    clients.use_transport(None)
    clients._limiter = None


def nd_calls(net) -> int:
    return len([c for c in net.calls if c.startswith("newsdata.io")])


# --- reading what NewsData sends -------------------------------------------------------------------------------


def test_stories_are_turned_into_our_shape():
    out = N.normalize_newsdata([nd_article(1, pubDate="2026-10-04 11:30:00")])
    assert out == [
        {
            "id": out[0]["id"],
            "headline": "Gold story number 1 lifts the market",
            "summary": out[0]["summary"],
            "image": "https://img.example.com/nd.jpg",
            "source": "Example Wire",
            "url": "https://news.example.com/nd-1",
            "datetime": int(datetime(2026, 10, 4, 11, 30, tzinfo=timezone.utc).timestamp()),
            "related": [],
        }
    ]
    assert out[0]["summary"].startswith("NewsData summary of story 1")
    assert 0 < out[0]["id"] < 2**53  # safe as a JavaScript number, and the same every time
    assert N.normalize_newsdata([nd_article(1)])[0]["id"] == out[0]["id"]


def test_paid_plan_stand_ins_duplicates_and_junk_are_left_out():
    raw = [
        nd_article(1, description="ONLY AVAILABLE IN PAID PLANS"),
        nd_article(2, duplicate=True),
        nd_article(3, title="  "),
        nd_article(4, link="javascript:alert(1)"),
        nd_article(5, pubDate="not a date"),
        nd_article(6, title="Gold story number 1 lifts the market!"),  # same headline as story 1 apart from punctuation
        "not a dict",
        nd_article(7, source_name=None, image_url="https://cdn.example.com/site-logo.png"),
    ]
    out = N.normalize_newsdata(raw)
    by_url = {a["url"]: a for a in out}
    assert set(by_url) == {"https://news.example.com/nd-1", "https://news.example.com/nd-7"}
    assert by_url["https://news.example.com/nd-1"]["summary"] == ""  # the paid-plan notice never reaches a visitor
    assert by_url["https://news.example.com/nd-7"]["source"] == "Example Wire"
    assert by_url["https://news.example.com/nd-7"]["image"] is None  # a logo is not a story picture


def test_a_missing_source_name_falls_back_to_the_source_id():
    out = N.normalize_newsdata([nd_article(1, source_name=None, source_id="the_gold_wire")])
    assert out[0]["source"] == "The Gold Wire"


def test_every_query_fits_the_free_plans_100_characters():
    assert all(len(q) <= 100 for q in N.NEWSDATA_QUERIES.values())
    assert set(N.NEWSDATA_QUERIES) == set(N.NEWSDATA_CATEGORIES) | set(N.NEWSDATA_STANDS_IN_FOR)


def test_stored_and_fresh_stories_are_combined_without_repeats_or_old_ones():
    now = int(datetime.now(timezone.utc).timestamp())
    fresh = [dict(article(1, url="https://a.example/1"), datetime=now - 100)]
    stored = [
        dict(article(1, url="https://a.example/1"), datetime=now - 100),  # same link
        dict(article(2, url="https://a.example/2"), datetime=now - 3600),
        dict(article(3, url="https://a.example/3"), datetime=now - 9 * 86400),  # too old
        dict(article(4, url="https://a.example/4"), headline="Story number 1 moves markets", datetime=now - 200),  # same headline, other link
    ]
    out = N.merge_with_stored(fresh, stored)
    assert [a["url"] for a in out] == ["https://a.example/1", "https://a.example/2"]


# --- which provider feeds which category ------------------------------------------------------------------------


def test_providers_by_category(monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "finnhub_api_key", "")
    monkeypatch.setattr(s, "newsdata_api_key", "nd")
    assert {c: N.provider_for(c) for c in N.NEWS_CATEGORIES} == {"general": "newsdata", "forex": "newsdata", "crypto": None, "merger": None, "gold": "newsdata", "stocks": "newsdata"}
    monkeypatch.setattr(s, "finnhub_api_key", "fh")
    assert {c: N.provider_for(c) for c in N.NEWS_CATEGORIES} == {"general": "finnhub", "forex": "finnhub", "crypto": "finnhub", "merger": "finnhub", "gold": "newsdata", "stocks": "newsdata"}
    monkeypatch.setattr(s, "newsdata_api_key", "your_newsdata_api_key_here")  # the .env.example placeholder counts as not set
    assert N.provider_for("gold") is None and N.provider_for("general") == "finnhub"


async def test_gold_is_fetched_from_newsdata_with_the_key_and_a_short_query(net):
    assert await N.refresh_category("gold") == 6
    assert nd_calls(net) == 1 and net.newsdata_params[0]["apikey"] == "nd-test-key"
    assert net.newsdata_params[0]["language"] == "en" and "gold" in net.newsdata_params[0]["q"].lower() and len(net.newsdata_params[0]["q"]) <= 100
    stored = (await get_snapshot("news:gold"))[0]["articles"]
    assert len(stored) == 6 and all(a["image"] for a in stored)
    assert N.STATUS["gold"]["provider"] == "newsdata"


async def test_main_and_forex_news_come_from_newsdata_while_there_is_no_finnhub_key(net):
    await N.refresh_all()
    for c in ("general", "forex", "gold", "stocks"):
        assert await get_snapshot(f"news:{c}") is not None, c
    assert await get_snapshot("news:crypto") is None and await get_snapshot("news:merger") is None  # Finnhub-only
    assert nd_calls(net) == 4 and not [c for c in net.calls if c.startswith("finnhub.io")]


async def test_finnhub_keeps_the_main_and_forex_news_when_it_has_a_key(net, monkeypatch):
    monkeypatch.setattr(get_settings(), "finnhub_api_key", "fh-key")
    net.news = [article(i) for i in range(1, 6)]
    await N.refresh_all()
    assert N.STATUS["general"]["provider"] == "finnhub" and N.STATUS["forex"]["provider"] == "finnhub"
    assert N.STATUS["gold"]["provider"] == "newsdata" and nd_calls(net) == 2  # only gold and stocks


# --- the 200 daily requests -------------------------------------------------------------------------------------


async def test_the_scheduled_job_does_not_spend_requests_on_categories_that_are_not_due(net):
    await N.refresh_all()
    assert nd_calls(net) == 4
    await N.refresh_all()  # the job runs every 30 minutes, NewsData categories are refreshed every 60
    assert nd_calls(net) == 4


async def test_categories_are_fetched_again_once_they_are_due(net, db):
    await N.refresh_all()
    db.execute(text("UPDATE cached_data SET refreshed_at = :t WHERE key LIKE 'news:%'"), {"t": datetime.now(timezone.utc) - timedelta(minutes=59)})  # a little under 60: the job's timer drifts
    await N.refresh_all()
    assert nd_calls(net) == 8


def test_a_day_of_hourly_refreshes_stays_well_inside_the_free_plan():
    per_day = len(N.NEWSDATA_QUERIES) * 24 * 60 // get_settings().newsdata_refresh_minutes
    assert per_day == 96 and per_day <= 200 // 2  # the free plan allows 200 a day; half is left for restarts and testing


async def test_warmup_fetches_only_what_is_missing_or_old(net):
    await set_cached("news:gold", {"fetched_at": "x", "articles": [article(1)]})  # fresh
    await N.refresh_stale()
    assert (await get_snapshot("news:gold"))[0]["articles"] == [article(1)]
    assert await get_snapshot("news:stocks") is not None and nd_calls(net) == 3  # stocks, general, forex


async def test_a_rejected_key_stops_the_rest_of_the_round(net):
    net.newsdata_status = 401
    await N.refresh_all()
    assert nd_calls(net) == 1  # one rejected call, then the others are not even tried
    assert "NEWSDATA_API_KEY" in N.STATUS["general"]["error"] and "nd-test-key" not in str(N.STATUS)


async def test_the_daily_limit_stops_the_rest_of_the_round(net):
    net.newsdata_status = 429
    await N.refresh_all()
    assert nd_calls(net) == 1 and "rate limited" in N.STATUS["general"]["error"]


async def test_a_provider_error_is_reported_without_the_key(net):
    net.newsdata_status = 422
    with pytest.raises(clients.MarketDataError, match="Query too long") as e:
        await N.refresh_category("gold")
    assert "nd-test-key" not in str(e.value)


async def test_a_network_failure_never_shows_the_key(net):
    def boom(request):
        raise httpx.ConnectError("could not connect to https://newsdata.io/api/1/latest?apikey=nd-test-key")

    clients.use_transport(httpx.MockTransport(boom))
    with pytest.raises(clients.MarketDataError) as e:
        await N.refresh_category("gold")
    assert "nd-test-key" not in str(e.value) and "ConnectError" in str(e.value)


# --- the stored list grows ----------------------------------------------------------------------------------------


async def test_each_refresh_adds_to_the_stored_stories(net):
    await N.refresh_category("gold")
    net.newsdata = [nd_article(i) for i in range(7, 11)]
    await N.refresh_category("gold")
    urls = {a["url"] for a in (await get_snapshot("news:gold"))[0]["articles"]}
    assert len(urls) == 10 and "https://news.example.com/nd-1" in urls and "https://news.example.com/nd-10" in urls


async def test_an_empty_answer_never_wipes_the_stored_stories(net):
    await N.refresh_category("gold")
    net.newsdata = []
    await N.refresh_category("gold")
    assert len((await get_snapshot("news:gold"))[0]["articles"]) == 6


async def test_stories_without_a_picture_get_their_pages_preview_image(net):
    net.newsdata = [nd_article(i, image=None) for i in range(1, 5)]
    for i in range(1, 5):
        net.pages[f"news.example.com/nd-{i}"] = html_page(image=f"https://cdn.example.com/p{i}.jpg")
    await N.refresh_category("gold")
    assert all(a["image"].startswith("https://cdn.example.com/") for a in (await get_snapshot("news:gold"))[0]["articles"])


# --- serving --------------------------------------------------------------------------------------------------------


async def test_the_route_serves_gold_and_stocks(client, net):
    await N.refresh_category("gold")
    net.calls.clear()
    r = await client.get("/api/news?category=gold&limit=4")
    assert r.status_code == 200 and len(r.json()) == 4 and net.calls == []
    assert set(r.json()[0]) == {"id", "headline", "summary", "image", "source", "url", "datetime", "related"}
    assert (await client.get("/api/news?category=stocks")).status_code == 200
    assert (await client.get("/api/news?category=silver")).status_code == 422


async def test_the_very_first_visit_on_an_empty_database_still_gets_gold_news(client, net):
    r = await client.get("/api/news?category=gold&limit=20")
    assert r.status_code == 200 and len(r.json()) == 6


async def test_without_a_newsdata_key_the_gold_route_says_why(client, net, monkeypatch):
    monkeypatch.setattr(get_settings(), "newsdata_api_key", "")
    r = await client.get("/api/news?category=gold")
    assert r.status_code == 503 and "NEWSDATA_API_KEY" in r.json()["detail"]


async def test_without_any_key_the_main_news_names_both_options(client, net, monkeypatch):
    monkeypatch.setattr(get_settings(), "newsdata_api_key", "")
    r = await client.get("/api/news")
    assert r.status_code == 503 and "FINNHUB_API_KEY" in r.json()["detail"] and "NEWSDATA_API_KEY" in r.json()["detail"]


async def test_old_newsdata_news_is_served_at_once_and_refreshed_in_the_background(client, net, db):
    await N.refresh_category("gold")
    db.execute(text("UPDATE cached_data SET refreshed_at = :t WHERE key = 'news:gold'"), {"t": datetime.now(timezone.utc) - timedelta(hours=3)})
    net.newsdata = [nd_article(50)]
    net.calls.clear()
    r = await client.get("/api/news?category=gold&limit=20")
    assert len(r.json()) == 6
    await asyncio.gather(*N._tasks)
    assert nd_calls(net) == 1
    assert len((await client.get("/api/news?category=gold&limit=20")).json()) == 7  # the new story was added to the stored ones


async def test_a_failing_provider_is_not_retried_by_every_visitor(client, net, db):
    await N.refresh_category("gold")
    db.execute(text("UPDATE cached_data SET refreshed_at = :t WHERE key = 'news:gold'"), {"t": datetime.now(timezone.utc) - timedelta(hours=3)})
    net.newsdata_status = 500
    net.calls.clear()
    for _ in range(5):
        assert (await client.get("/api/news?category=gold")).status_code == 200  # the old stories are still shown
        await asyncio.gather(*N._tasks)
    assert nd_calls(net) == 1  # tried once, then left alone for a few minutes


async def test_the_status_endpoint_shows_the_sources_and_never_a_key(client, net):
    await N.refresh_category("gold")
    body = (await client.get("/api/news/status")).json()
    assert body["newsdata_key_configured"] is True and body["finnhub_key_configured"] is False
    assert body["sources"] == {"general": "newsdata", "forex": "newsdata", "crypto": None, "merger": None, "gold": "newsdata", "stocks": "newsdata"}
    assert body["categories"]["gold"]["provider"] == "newsdata" and "nd-test-key" not in str(body)
