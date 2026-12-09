"""The optional news-sentiment scoring (off by default).

These two tests used to live in test_news.py. They read the older `news_items` table, which the news feature no longer fills,
so they add the stories they need themselves instead of running the news refresh first."""
from app.db.session import session_maker
from app.models.base import utcnow
from app.models.news import NewsItem
from tests.fake_providers import make_providers


async def test_sentiment_off_by_default_and_parsing(client, member):
    from app.services import sentiment_service as ss

    assert (await member.get("/api/sentiment")).json() == {"enabled": False, "summary": []}
    assert ss.parse_scores('noise [{"id":1,"score":0.5},{"id":2,"score":9},{"bad":1}] tail') == {1: 0.5, 2: 1.0}
    assert ss.parse_scores("no json") == {}
    assert ss.label_for(0.6) == "positive" and ss.label_for(-0.6) == "negative" and ss.label_for(0) == "neutral"


async def test_sentiment_run_scores_unscored_headlines(client, monkeypatch, settings):
    from app.services import sentiment_service as ss

    p = make_providers(finnhub_api_key="k", news_enrich_images=False)
    async with session_maker()() as s:
        for i in (1, 2):
            s.add(NewsItem(fingerprint=f"fp{i}", category="general", headline=f"Headline {i}", url=f"https://news.example.com/{i}", published_at=utcnow()))
        await s.commit()
    assert await ss.run_once(p.http) == 0  # disabled
    monkeypatch.setattr(settings, "sentiment_enabled", True)
    monkeypatch.setattr(settings, "anthropic_api_key", "k")
    assert await ss.run_once(p.http) == 2  # the fake reply scores items 1 and 2
    summary = await ss.summary()
    assert summary["enabled"] is True and sum(c["count"] for c in summary["summary"]) == 2
