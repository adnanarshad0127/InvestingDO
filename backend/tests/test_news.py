"""News pipeline: fetched in the background, every article gets a picture, visitors are served from storage."""
import asyncio
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from sqlalchemy import text

from app.core.config import get_settings
from app.services import news_service as N
from app.services.cache_service import read_snapshot as get_snapshot, set_cached
from app.services.market import news_clients as clients
from tests.news_fakes import Providers, article, html_page


@pytest.fixture
def net(monkeypatch, store):
    providers = Providers()
    settings = get_settings()
    monkeypatch.setattr(settings, "finnhub_api_key", "test-key")
    monkeypatch.setattr(settings, "newsdata_api_key", "")  # these tests are about Finnhub, whatever is in the developer's own .env
    monkeypatch.setattr(settings, "finnhub_calls_per_minute", 600_000)
    monkeypatch.setattr(settings, "news_enrich_images", True)
    monkeypatch.setattr(settings, "news_min_with_images", 3)
    monkeypatch.setattr(settings, "news_refresh_minutes", 30)

    async def public(host, port):
        return ["93.184.216.34"]  # pretend every website name resolves to a public address

    monkeypatch.setattr(N, "_resolve", public)
    clients._limiter = None
    clients.use_transport(httpx.MockTransport(providers))
    N.STATUS.clear()
    N._last_attempt.clear()
    yield providers
    clients.use_transport(None)
    clients._limiter = None


# --- pure pieces ------------------------------------------------------------------------------------------------


def test_logos_and_placeholders_are_not_accepted_as_pictures():
    ok = "https://cdn.example.com/photos/2026/oil-rig.jpg"
    assert N.clean_image_url(ok) == ok
    assert N.clean_image_url("http://cdn.example.com/a.jpg") == "https://cdn.example.com/a.jpg"  # https: no mixed-content block
    for bad in (None, "", "   ", "data:image/png;base64,AAAA", "ftp://x/a.jpg", "https://static2.finnhub.io/file/publicdatany/finnhubimage/market_watch_logo.png",
                "https://s.yimg.com/cv/apiv2/social/images/yahoo_default_logo-1200x1200.png", "https://x.com/favicon.ico", "https://x.com/brand.svg", "https://x.com/img/placeholder.jpg"):
        assert N.clean_image_url(bad) is None, bad
    assert N.clean_image_url("/img/1.jpg", "https://a.example.com/story") == "https://a.example.com/img/1.jpg"


def test_normalize_dedupes_sorts_and_drops_junk():
    raw = [article(2), article(1), {**article(3), "headline": "story number 1 MOVES markets!"}, {**article(4), "url": "javascript:alert(1)"}, {**article(5), "headline": ""}]
    out = N.normalize(raw)
    assert [a["id"] for a in out] == [1001, 1002]  # newest first; duplicate headline, bad url and empty headline gone


def test_page_meta_reads_the_preview_image_and_description():
    html = '<html><head><meta property="og:description" content="The lede."><meta name="twitter:image" content="/cdn/pic.jpg"></head><body><meta property="og:image" content="https://late.example.com/no.jpg"></body></html>'
    meta = N.parse_head_meta(html, "https://site.example.com/a/b")
    assert meta == {"image": "https://site.example.com/cdn/pic.jpg", "description": "The lede."}  # the tag after <body> is ignored
    assert N.parse_head_meta("<html><head><title>x</title></head>", "https://a.com")["image"] is None


async def test_private_and_local_addresses_are_never_fetched(monkeypatch):
    for url in ("http://127.0.0.1/admin", "http://localhost/x", "http://10.0.0.5/", "http://169.254.169.254/latest/meta-data", "http://192.168.1.1/", "http://[::1]/", "file:///etc/passwd", "ftp://a.com/x"):
        assert await N.is_public_url(url) is False, url

    async def local(host, port):
        return ["10.1.2.3"]  # a public-looking name that points inside our network

    monkeypatch.setattr(N, "_resolve", local)
    assert await N.is_public_url("https://sneaky.example.com/x") is False

    async def public(host, port):
        return ["93.184.216.34"]

    monkeypatch.setattr(N, "_resolve", public)
    assert await N.is_public_url("https://news.example.com/x") is True


def test_selection_keeps_only_pictured_articles_unless_there_are_too_few():
    pics = [{**article(i), "image": f"https://i.example.com/{i}.jpg"} for i in range(4)]
    bare = [{**article(i + 10), "image": None} for i in range(3)]
    assert N.select_articles(pics + bare, 3) == pics
    short = N.select_articles(pics[:2] + bare, 3)
    assert short[:2] == pics[:2] and len(short) == 5  # too few pictures: the rest fill in, pictured ones first


# --- refresh ----------------------------------------------------------------------------------------------------


def _wire(net: Providers):
    """Seven stories: good image, logo only, no image (page has one), no image (page has none), redirect to a private
    address, good image again, and a blank summary whose page has a description."""
    net.news = [
        article(1, image="https://cdn.example.com/one.jpg"),
        article(2, image="https://static2.finnhub.io/file/publicdatany/finnhubimage/market_watch_logo.png"),
        article(3, image=None),
        article(4, image=None),
        article(5, image=None, url="https://news.example.com/story-5"),
        article(6, image="http://cdn.example.com/six.jpg"),
        article(7, image=None, summary=""),
    ]
    net.pages = {
        "news.example.com/story-2": html_page(image="/photos/two.jpg"),
        "news.example.com/story-3": html_page(image="https://cdn.example.com/three.jpg"),
        "news.example.com/story-4": html_page(),  # no preview image at all
        "news.example.com/story-5": httpx.Response(302, headers={"location": "http://127.0.0.1/secret"}),
        "news.example.com/story-7": html_page(image="https://cdn.example.com/seven.jpg", description="A real description of story seven."),
        "127.0.0.1/secret": html_page(image="https://evil.example.com/x.jpg"),
    }


async def test_every_stored_article_has_a_picture_and_nothing_private_was_fetched(net):
    _wire(net)
    kept = await N.refresh_category("general")
    stored = (await get_snapshot("news:general"))[0]["articles"]
    assert kept == len(stored) == 5
    assert all(a["image"] and a["image"].startswith("https://") for a in stored)
    by_id = {a["id"]: a for a in stored}
    assert by_id[1001]["image"] == "https://cdn.example.com/one.jpg"  # provider picture kept as is
    assert by_id[1002]["image"] == "https://news.example.com/photos/two.jpg"  # logo replaced by the page's own image
    assert by_id[1003]["image"] == "https://cdn.example.com/three.jpg"
    assert by_id[1006]["image"] == "https://cdn.example.com/six.jpg"  # http upgraded
    assert {1004, 1005} & set(by_id) == set()  # no picture could be found: left out
    assert by_id[1007]["summary"] == "A real description of story seven."  # blank summary filled from the page
    assert not any(c.startswith("127.0.0.1") for c in net.calls)  # the redirect to a private address was refused
    assert not any("story-1" in c or "story-6" in c for c in net.calls)  # pages are only opened when a picture is missing
    assert N.STATUS["general"]["with_image"] == 5 and N.STATUS["general"]["page_images_found"] == 3


async def test_pages_already_looked_up_are_not_opened_again(net):
    _wire(net)
    await N.refresh_category("general")
    first = [c for c in net.calls if c.startswith("news.example.com")]
    await N.refresh_category("general")
    second = [c for c in net.calls if c.startswith("news.example.com")][len(first):]
    assert second == []  # solved ones reuse their picture; the hopeless ones are remembered as looked up


async def test_picture_lookup_can_be_switched_off(net, monkeypatch):
    _wire(net)
    monkeypatch.setattr(get_settings(), "news_enrich_images", False)
    monkeypatch.setattr(get_settings(), "news_min_with_images", 1)
    await N.refresh_category("general")
    stored = (await get_snapshot("news:general"))[0]["articles"]
    assert {a["id"] for a in stored} == {1001, 1006} and not any(c.startswith("news.example.com") for c in net.calls)


async def test_an_empty_answer_never_wipes_a_good_stored_list(net):
    _wire(net)
    await N.refresh_category("general")
    net.news = []
    await N.refresh_category("general")
    assert len((await get_snapshot("news:general"))[0]["articles"]) == 5


async def test_refresh_without_a_key_explains_itself(net, monkeypatch):
    monkeypatch.setattr(get_settings(), "finnhub_api_key", "your_finnhub_api_key_here")  # the .env.example placeholder
    with pytest.raises(clients.MarketDataError, match="FINNHUB_API_KEY"):
        await N.refresh_category("general")


async def test_refresh_all_covers_every_category_and_stops_on_a_bad_key(net):
    _wire(net)
    await N.refresh_all()
    for c in N.FINNHUB_CATEGORIES:  # gold and stocks come from NewsData.io, which is not set up here
        assert await get_snapshot(f"news:{c}") is not None
    assert await get_snapshot("news:gold") is None
    net.calls.clear()
    net.finnhub_status = 401
    await N.refresh_all()
    assert len([c for c in net.calls if c.startswith("finnhub.io")]) == 1  # one rejected call, then it stops
    assert "FINNHUB_API_KEY" in N.STATUS["general"]["error"]


async def test_warmup_only_fetches_what_is_missing_or_old(net):
    _wire(net)
    await set_cached("news:general", {"fetched_at": "x", "articles": [article(1)]})  # fresh
    await N.refresh_stale()
    assert await get_snapshot("news:forex") is not None
    assert (await get_snapshot("news:general"))[0]["articles"] == [article(1)]  # untouched


# --- serving ----------------------------------------------------------------------------------------------------


async def test_the_route_serves_stored_articles_without_calling_the_provider(client, net):
    _wire(net)
    await N.refresh_category("general")
    net.calls.clear()
    r = await client.get("/api/news?category=general&limit=3")
    assert r.status_code == 200 and len(r.json()) == 3 and all(a["image"] for a in r.json())
    assert r.headers["x-news-updated"] and net.calls == []
    stamps = [a["datetime"] for a in r.json()]
    assert stamps == sorted(stamps, reverse=True)
    assert set(r.json()[0]) == {"id", "headline", "summary", "image", "source", "url", "datetime", "related"}  # no internal fields leak


async def test_the_very_first_visit_on_an_empty_database_still_gets_news(client, net):
    _wire(net)
    r = await client.get("/api/news?category=general")
    assert r.status_code == 200 and len(r.json()) == 5


async def test_old_news_is_served_at_once_and_refreshed_in_the_background(client, net, db):
    _wire(net)
    await N.refresh_category("general")
    db.execute(text("UPDATE cached_data SET refreshed_at = :t WHERE key = 'news:general'"), {"t": datetime.now(timezone.utc) - timedelta(hours=3)})
    net.news = [article(50, image="https://cdn.example.com/fresh.jpg")]
    net.calls.clear()
    r = await client.get("/api/news?category=general&limit=20")
    assert len(r.json()) == 5 and r.json()[0]["id"] != 1050  # the visitor got the stored copy immediately
    await asyncio.gather(*N._tasks)  # let the background refresh finish
    r2 = await client.get("/api/news?category=general&limit=20")
    assert [a["id"] for a in r2.json()] == [1050]


async def test_without_a_key_and_no_stored_news_the_route_says_why(client, net, monkeypatch):
    monkeypatch.setattr(get_settings(), "finnhub_api_key", "")
    r = await client.get("/api/news")
    assert r.status_code == 503 and "FINNHUB_API_KEY" in r.json()["detail"]


async def test_old_style_stored_lists_still_work(client, net):
    await set_cached("news:general", [article(1, image="https://cdn.example.com/one.jpg")])  # the shape the previous version stored
    r = await client.get("/api/news")
    assert r.status_code == 200 and r.json()[0]["id"] == 1001


async def test_category_and_limit_are_validated(client, net):
    assert (await client.get("/api/news?category=nope")).status_code == 422
    assert (await client.get("/api/news?limit=500")).status_code == 422
    assert (await client.get("/api/news?limit=0")).status_code == 422


async def test_news_status_endpoint(client, net):
    _wire(net)
    await N.refresh_category("general")
    body = (await client.get("/api/news/status")).json()
    assert body["finnhub_key_configured"] is True and body["categories"]["general"]["with_image"] == 5 and "test-key" not in str(body)


def test_related_tickers_are_cleaned():
    assert N.tickers("aapl, MSFT ,AAPL,BRK.B,not a ticker,<script>,,TOOLONGSYMBOL1") == ["AAPL", "MSFT", "BRK.B"]
    assert N.tickers("") == [] and N.tickers(None) == [] and N.tickers(["AAPL"]) == []
    assert len(N.tickers(",".join(f"A{i}" for i in range(20)))) == 6
    out = N.normalize([article(1, related="TSLA,NVDA"), article(2)])
    assert out[0]["related"] == ["TSLA", "NVDA"] and out[1]["related"] == []


async def test_the_route_returns_each_storys_tickers_and_old_stored_stories_have_none(client, net):
    await set_cached("news:general", {"fetched_at": datetime.now(timezone.utc).isoformat(), "articles": N.normalize([article(1, related="TSLA")]), "tried": []})
    body = (await client.get("/api/news?category=general")).json()
    assert body[0]["related"] == ["TSLA"]
    old = {k: v for k, v in N.normalize([article(2)])[0].items() if k != "related"}
    await set_cached("news:general", {"fetched_at": datetime.now(timezone.utc).isoformat(), "articles": [old], "tried": []})
    assert (await client.get("/api/news?category=general")).json()[0]["related"] == []  # "Story number 2 moves markets": nothing we follow


async def test_stories_get_the_stocks_they_mention_even_when_the_provider_names_none(client, net):
    raw = [{**article(1), "headline": "Tesla Stock Pops on Q3 Deliveries", "summary": "Shares of Tesla (NASDAQ: TSLA) and Rivian rose.", "related": ""}]
    await set_cached("news:general", {"fetched_at": datetime.now(timezone.utc).isoformat(), "articles": N.normalize(raw), "tried": []})
    assert (await client.get("/api/news?category=general")).json()[0]["related"] == ["TSLA", "RIVN"]
    merged = N.with_tickers([{**N.normalize([article(3, related="ZZZ,AAPL")])[0], "headline": "Apple and Microsoft lead"}])[0]["related"]
    assert merged == ["ZZZ", "AAPL", "MSFT"]  # provider's own list first, then what the text mentions, no repeats


def test_mentions_find_followed_companies_and_ignore_everyday_words():
    from app.services.market.mentions import mentioned

    assert mentioned("TSLA Stock Pops as Tesla Surprises on Q3 Deliveries") == ["TSLA"]
    assert mentioned("Applied Digital's Revenue Is Likely About to Plunge", "Nvidia and Broadcom shares slid, Apple's rally paused.") == ["NVDA", "AVGO", "AAPL"]
    assert mentioned("Dear Tesla Fans", "$NVDA and (NYSE: BA) were up; SPY and QQQ too") == ["TSLA", "NVDA", "BA", "SPY", "QQQ"]
    assert mentioned("The target is a cat bond: CAT NOW", "oracle of apple pie, visa fees, the Dow Jones, GDP and CEO") == []  # lower-case words, Dow index, acronyms
    assert mentioned("Alphabet beats; Google ads up", "") == ["GOOGL"]  # one company named twice is listed once
    assert len(mentioned(" ".join(["Apple", "Microsoft", "Nvidia", "Tesla", "Amazon", "Netflix", "Adobe", "Oracle"]))) == 6
    assert mentioned("") == []
