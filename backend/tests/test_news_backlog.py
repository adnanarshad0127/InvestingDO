"""The news backlog (yesterday's stories stay next to today's) and the plain-text summaries (no raw HTML, short)."""
from datetime import datetime, timezone

import httpx
import pytest

from app.core.config import get_settings
from app.services import news_service as N
from app.services.cache_service import read_snapshot as get_snapshot, set_cached
from app.services.market import news_clients as clients
from tests.news_fakes import Providers, article, nd_article

DAY = 86400


def now_ts() -> int:
    return int(datetime.now(timezone.utc).timestamp())


@pytest.fixture
def net(monkeypatch, store):
    providers = Providers()
    settings = get_settings()
    monkeypatch.setattr(settings, "finnhub_api_key", "test-key")
    monkeypatch.setattr(settings, "newsdata_api_key", "")
    monkeypatch.setattr(settings, "finnhub_calls_per_minute", 600_000)
    monkeypatch.setattr(settings, "news_enrich_images", True)
    monkeypatch.setattr(settings, "news_min_with_images", 3)
    monkeypatch.setattr(settings, "news_refresh_minutes", 30)

    async def public(host, port):
        return ["93.184.216.34"]

    monkeypatch.setattr(N, "_resolve", public)
    clients._limiter = None
    clients.use_transport(httpx.MockTransport(providers))
    N.STATUS.clear()
    N._last_attempt.clear()
    yield providers
    clients.use_transport(None)
    clients._limiter = None


# --- plain text ---------------------------------------------------------------------------------------------------


def test_html_becomes_plain_words():
    raw = '<p>The <b>dollar</b> rose &amp; stocks fell.</p><br/><a href="https://x.example/a">Read more</a>'
    assert N.plain_text(raw) == "The dollar rose & stocks fell. Read more"
    assert N.plain_text("<p>First</p><p>Second</p>") == "First Second"  # paragraphs do not glue words together
    assert N.plain_text("line one\n\n   line two\t") == "line one line two"


def test_escaped_html_and_hidden_parts_are_cleaned_too():
    assert N.plain_text("&lt;p&gt;Gold &amp;amp; silver&lt;/p&gt;") == "Gold & silver"  # HTML that was itself escaped
    assert N.plain_text("<style>p{color:red}</style><script>alert(1)</script>Real text") == "Real text"
    assert N.plain_text("<div class='x' onclick='steal()'>Plain</div>") == "Plain"


def test_ordinary_text_is_left_alone():
    for text in ("AT&T and R&D spending", "S&P 500 rose 1.2%", "Yields: 2y < 10y today", "Fed's 'dot plot' - what it means"):
        assert N.plain_text(text) == text
    assert N.plain_text(None) == "" and N.plain_text(42) == "" and N.plain_text("   ") == ""


def test_snippets_are_short_and_end_on_a_whole_word():
    short = "A short summary."
    assert N.snippet(short) == short
    out = N.snippet("<p>" + "market " * 100 + "</p>")
    assert out.endswith("…") and len(out) <= N.SUMMARY_CHARS + 1 and "<" not in out
    assert out[:-1].split(" ")[-1] == "market"  # not cut in the middle of a word
    assert N.snippet("x" * 500).endswith("…") and len(N.snippet("x" * 500)) == N.SUMMARY_CHARS + 1  # one giant word still gets cut


def test_finnhub_stories_get_clean_headlines_and_short_summaries():
    long_html = "<p>Intro &amp; more</p>" + "<br>" + "<span>sentence </span>" * 200
    out = N.normalize([article(1, summary=long_html, headline="Fed &amp; markets: <b>rates</b> hold", source="Forex<i>live</i>")])
    assert out[0]["headline"] == "Fed & markets: rates hold"
    assert out[0]["source"] == "Forexlive"
    assert out[0]["summary"].startswith("Intro & more sentence") and "<" not in out[0]["summary"] and len(out[0]["summary"]) <= N.SUMMARY_CHARS + 1


def test_newsdata_stories_get_clean_text_too():
    out = N.normalize_newsdata([nd_article(1, title="Gold &amp; silver <em>surge</em>", description="<p>Gold rose.</p><p>Silver followed.</p>")])
    assert out[0]["headline"] == "Gold & silver surge" and out[0]["summary"] == "Gold rose. Silver followed."


# --- the backlog ----------------------------------------------------------------------------------------------------


def test_merge_keeps_a_week_drops_older_and_never_repeats():
    now = now_ts()
    fresh = [article(1, datetime=now - 60, url="https://a.example/1")]
    stored = [
        article(1, datetime=now - 60, url="https://a.example/1"),  # same link
        article(2, datetime=now - 3 * DAY, url="https://a.example/2"),
        article(3, datetime=now - 6 * DAY, url="https://a.example/3"),
        article(4, datetime=now - 8 * DAY, url="https://a.example/4"),  # past the week
        article(5, datetime=now - 2 * DAY, url="https://a.example/5", headline="Story number 1 moves markets"),  # same headline, other link
    ]
    out = N.merge_with_stored(fresh, stored)
    assert [a["url"] for a in out] == ["https://a.example/1", "https://a.example/2", "https://a.example/3"]


def test_merge_cleans_stories_that_were_stored_with_html():
    now = now_ts()
    stored = [article(2, datetime=now - DAY, url="https://a.example/2", summary="<p>Old &amp; messy</p>")]
    assert N.merge_with_stored([], stored)[0]["summary"] == "Old & messy"


async def test_yesterdays_news_stays_when_todays_arrives(net):
    now = now_ts()
    net.news = [article(i, datetime=now - DAY - i * 60) for i in range(1, 5)]  # yesterday's four
    await N.refresh_category("general")
    net.news = [article(i, datetime=now - i * 60) for i in range(11, 15)]  # four new ones
    await N.refresh_category("general")
    stored = (await get_snapshot("news:general"))[0]["articles"]
    assert [a["id"] for a in stored] == [1011, 1012, 1013, 1014, 1001, 1002, 1003, 1004]  # today first, then yesterday
    assert N.STATUS["general"]["new"] == 4 and N.STATUS["general"]["kept"] == 8


async def test_the_same_stories_arriving_again_are_not_stored_twice(net):
    now = now_ts()
    net.news = [article(i, datetime=now - i * 60) for i in range(1, 6)]
    await N.refresh_category("general")
    await N.refresh_category("general")
    await N.refresh_category("general")
    assert len((await get_snapshot("news:general"))[0]["articles"]) == 5
    assert N.STATUS["general"]["new"] == 0  # nothing new on the later rounds, and the status says so


async def test_the_backlog_has_a_size_limit(client, net):
    now = now_ts()
    net.news = [article(i, datetime=now - i * 60) for i in range(1, 201)]
    await N.refresh_category("general")
    stored = (await get_snapshot("news:general"))[0]["articles"]
    assert len(stored) == N.KEEP_PER_CATEGORY
    assert stored[0]["id"] == 1001  # the newest ones are the ones kept
    r = await client.get("/api/news?category=general&limit=100")
    assert r.status_code == 200 and len(r.json()) == 100
    assert (await client.get("/api/news?category=general&limit=101")).status_code == 422


async def test_the_route_serves_the_backlog_newest_first_with_clean_text(client, net):
    now = now_ts()
    old = {**article(1, datetime=now - 2 * DAY), "summary": "<p>Raw &amp; ugly</p><br>" + "text " * 200}
    new = article(2, datetime=now - 60)
    await set_cached("news:general", {"fetched_at": datetime.now(timezone.utc).isoformat(), "articles": [old, new], "tried": []})  # stored the old way, out of order
    r = await client.get("/api/news?category=general&limit=100")
    body = r.json()
    assert [a["id"] for a in body] == [1002, 1001]  # newest first, whatever order they were stored in
    summary = next(a for a in body if a["id"] == 1001)["summary"]
    assert summary.startswith("Raw & ugly text") and "<" not in summary and len(summary) <= N.SUMMARY_CHARS + 1


def test_example_text_left_in_the_newsdata_setting_counts_as_no_key(monkeypatch):
    settings = get_settings()
    for placeholder in ("PASTE_YOUR_KEY_HERE", "your_newsdata_key", "  ", ""):
        monkeypatch.setattr(settings, "newsdata_api_key", placeholder)
        assert clients.newsdata_key() is None, placeholder
    monkeypatch.setattr(settings, "newsdata_api_key", "pub_0123456789abcdef")
    assert clients.newsdata_key() == "pub_0123456789abcdef"
