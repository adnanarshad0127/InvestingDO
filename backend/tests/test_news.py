from datetime import timedelta

import pytest
from sqlalchemy import select

from app.db.session import session_maker
from app.models.base import utcnow
from app.models.news import NewsItem
from app.services import news_service
from tests.fake_providers import make_providers


async def rows() -> list[NewsItem]:
    async with session_maker()() as s:
        return list((await s.execute(select(NewsItem))).scalars().all())


def test_fingerprint_ignores_case_and_punctuation():
    assert news_service.fingerprint("Fed Holds Rates!") == news_service.fingerprint("fed holds rates")
    assert news_service.fingerprint("Fed holds rates") != news_service.fingerprint("Fed cuts rates")


def test_normalise_rejects_unsafe_links_and_cleans_html():
    item = {"headline": " <b>Big</b> move ", "url": "javascript:alert(1)", "datetime": 1, "summary": "x"}
    assert news_service.normalise_finnhub(item, "general") is None
    ok = news_service.normalise_finnhub({**item, "url": "https://a.example.com/x", "summary": "<p>Hello &amp; welcome</p>", "image": "javascript:x"}, "general")
    assert ok["summary"] == "Hello & welcome" and ok["image_url"] == "" and "<" not in ok["headline"]


async def test_finnhub_refresh_dedupes_across_categories(client):
    p = make_providers(finnhub_api_key="k", news_enrich_images=False)
    added = await news_service.refresh_finnhub_news(p)
    # 4 categories x ("headline one" is unique per category) + 1 shared headline; the bad link is dropped
    assert added == 4 + 1
    assert len(await rows()) == 5
    assert await news_service.refresh_finnhub_news(p) == 0  # nothing new the second time


async def test_newsdata_refresh_and_status(client):
    p = make_providers(newsdata_api_key="k")
    assert await news_service.refresh_newsdata_news(p) == 2  # gold + stocks
    st = (await client.get("/api/news/status")).json()
    assert st["providers"] == {"finnhub": False, "newsdata": False} or "newsdata" in st["providers"]
    assert st["total"] == 2 and st["counts"] == {"gold": 1, "stocks": 1}
    assert "last_refresh_newsdata" in st["refreshed"]


async def test_list_endpoint_filters_limits_and_validates(client):
    p = make_providers(finnhub_api_key="k", news_enrich_images=False)
    await news_service.refresh_finnhub_news(p)
    allr = (await client.get("/api/news?limit=3")).json()
    assert len(allr) == 3
    fx = (await client.get("/api/news?category=forex")).json()
    assert fx and all(n["category"] == "forex" for n in fx)
    assert (await client.get("/api/news?category=nonsense")).status_code == 422
    assert (await client.get("/api/news?limit=1000")).status_code == 422
    assert allr[0]["published_at"].endswith("Z")


async def test_old_stories_are_removed(client):
    async with session_maker()() as s:
        s.add(NewsItem(fingerprint="old", category="general", headline="Old", url="https://x.example.com", published_at=utcnow() - timedelta(days=30)))
        await s.commit()
        await news_service.store(s, [])
    assert await rows() == []


async def test_image_lookup_reads_og_image_from_public_hosts_only(monkeypatch):
    p = make_providers()
    monkeypatch.setattr(news_service, "_public_host", lambda host: True)
    assert await news_service.find_image(p.http, "https://news.example.com/story") == "https://news.example.com/pic/found.jpg"
    monkeypatch.undo()
    # real check: loopback and private addresses are refused before any request is made
    for host in ("127.0.0.1", "10.0.0.5", "192.168.1.1", "169.254.169.254", "localhost"):
        assert news_service._public_host(host) is False, host


async def test_enrich_images_only_when_below_the_minimum(client, monkeypatch):
    monkeypatch.setattr(news_service, "_public_host", lambda host: True)
    p = make_providers(finnhub_api_key="k", news_min_with_images=3)
    await news_service.refresh_finnhub_news(p)
    pics = [n for n in await rows() if n.image_url]
    assert len(pics) >= 3
    before = len(pics)
    async with session_maker()() as s:
        assert await news_service.enrich_images(s, p, minimum=1) == 0
    assert len([n for n in await rows() if n.image_url]) == before


async def test_sentiment_off_by_default_and_parsing(client, member):
    from app.services import sentiment_service as ss

    assert (await member.get("/api/sentiment")).json() == {"enabled": False, "summary": []}
    assert ss.parse_scores('noise [{"id":1,"score":0.5},{"id":2,"score":9},{"bad":1}] tail') == {1: 0.5, 2: 1.0}
    assert ss.parse_scores("no json") == {}
    assert ss.label_for(0.6) == "positive" and ss.label_for(-0.6) == "negative" and ss.label_for(0) == "neutral"


async def test_sentiment_run_scores_unscored_headlines(client, monkeypatch, settings):
    from app.services import sentiment_service as ss

    p = make_providers(finnhub_api_key="k", news_enrich_images=False)
    await news_service.refresh_finnhub_news(p)
    assert await ss.run_once(p.http) == 0  # disabled
    monkeypatch.setattr(settings, "sentiment_enabled", True)
    monkeypatch.setattr(settings, "anthropic_api_key", "k")
    assert await ss.run_once(p.http) == 2  # the fake reply scores items 1 and 2
    summary = await ss.summary()
    assert summary["enabled"] is True and sum(c["count"] for c in summary["summary"]) == 2
    _ = pytest
