from datetime import timedelta

from sqlalchemy import select

from app.db.session import session_maker
from app.models.base import utcnow
from app.models.broker import Broker, BrokerClick


async def add_broker(**kw) -> Broker:
    data = dict(slug="b1", name="B1", website_url="https://b1.example.com", affiliate_ib_link=None, is_active=True)
    data.update(kw)
    async with session_maker()() as s:
        b = Broker(**data)
        s.add(b)
        await s.commit()
        await s.refresh(b)
        return b


async def clicks() -> list[BrokerClick]:
    async with session_maker()() as s:
        return list((await s.execute(select(BrokerClick))).scalars().all())


async def test_public_list_hides_inactive_and_never_leaks_referral_link(client):
    await add_broker(slug="shown", name="Shown", affiliate_ib_link="https://ref.example.com/?id=SECRET123")
    await add_broker(slug="hidden", name="Hidden", is_active=False)
    r = await client.get("/api/brokers")
    assert r.status_code == 200
    assert [b["slug"] for b in r.json()] == ["shown"]
    assert "SECRET123" not in r.text and "affiliate" not in r.text
    one = await client.get("/api/brokers/shown")
    assert one.status_code == 200 and "SECRET123" not in one.text
    assert (await client.get("/api/brokers/hidden")).status_code == 404
    assert (await client.get("/api/brokers/nope")).status_code == 404


async def test_partners_are_listed_first(client):
    await add_broker(slug="a", name="Aaa", sort_order=1)
    await add_broker(slug="p", name="Zzz", is_partner=True, sort_order=99)
    slugs = [b["slug"] for b in (await client.get("/api/brokers")).json()]
    assert slugs == ["p", "a"]


async def test_go_redirects_to_referral_link_and_counts_one_click(client):
    b = await add_broker(affiliate_ib_link="https://ref.example.com/?id=1")
    r = await client.get("/api/go/b1?src=card", follow_redirects=False)
    assert r.status_code == 302
    assert r.headers["location"] == "https://ref.example.com/?id=1"
    assert r.headers["cache-control"] == "no-store"
    assert "noindex" in r.headers["x-robots-tag"]
    rows = await clicks()
    assert len(rows) == 1 and rows[0].broker_id == b.id and rows[0].source == "card"


async def test_go_falls_back_to_website_when_no_referral_link(client):
    await add_broker()
    r = await client.get("/api/go/b1", follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"] == "https://b1.example.com"


async def test_go_ignores_bots_and_empty_user_agents(client):
    await add_broker(affiliate_ib_link="https://ref.example.com/x")
    for ua in ("Googlebot/2.1", "curl/8.0", "python-requests/2.31", "facebookexternalhit/1.1", ""):
        r = await client.get("/api/go/b1", headers={"User-Agent": ua}, follow_redirects=False)
        assert r.status_code == 302  # still redirects
    assert await clicks() == []


async def test_go_cleans_the_source_label(client):
    await add_broker(affiliate_ib_link="https://ref.example.com/x")
    await client.get("/api/go/b1?src=Card%20<script>alert(1)</script>_Top", follow_redirects=False)
    (row,) = await clicks()
    assert row.source == "cardscriptalert1script_top"[:40] or "<" not in row.source
    assert "<" not in row.source and " " not in row.source


async def test_go_unknown_hidden_or_linkless_broker_is_404(client):
    await add_broker(slug="hid", is_active=False, affiliate_ib_link="https://ref.example.com/x")
    await add_broker(slug="nolink", website_url="", affiliate_ib_link=None)
    for slug in ("hid", "nolink", "ghost"):
        assert (await client.get(f"/api/go/{slug}", follow_redirects=False)).status_code == 404
    assert await clicks() == []


async def test_go_refuses_non_https_referral_link_and_uses_website(client):
    await add_broker(affiliate_ib_link="javascript:alert(1)")
    r = await client.get("/api/go/b1", follow_redirects=False)
    assert r.headers["location"] == "https://b1.example.com"


async def test_click_stats_by_window(admin):
    b = await add_broker(affiliate_ib_link="https://ref.example.com/x")
    now = utcnow()
    async with session_maker()() as s:
        for delta in (timedelta(minutes=1), timedelta(days=3), timedelta(days=20), timedelta(days=60)):
            s.add(BrokerClick(broker_id=b.id, source="t", clicked_at=now - delta))
        await s.commit()
    rows = (await admin.get("/api/admin/brokers")).json()
    stats = rows[0]["clicks"]
    assert stats["total"] == 4 and stats["days_30"] == 3 and stats["days_7"] == 2
    assert stats["today"] in (0, 1)  # 1 minute ago is "today" unless the test runs at 00:00 UTC


async def test_apply_available_flag_never_reveals_the_link(client):
    await add_broker(slug="with-link", affiliate_ib_link="https://ref.example.com/SECRET9")
    await add_broker(slug="site-only")
    await add_broker(slug="nothing", website_url="")
    flags = {b["slug"]: b["apply_available"] for b in (await client.get("/api/brokers")).json()}
    assert flags == {"with-link": True, "site-only": True, "nothing": False}
    assert "SECRET9" not in (await client.get("/api/brokers")).text
