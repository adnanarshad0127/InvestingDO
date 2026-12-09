from datetime import date, timedelta

from app.db.session import session_maker
from app.models.bonus import BonusListing
from app.models.broker import Broker


async def make_broker(slug="b1", active=True) -> Broker:
    async with session_maker()() as s:
        b = Broker(slug=slug, name=slug.upper(), website_url="https://x.example.com", is_active=active)
        s.add(b)
        await s.commit()
        await s.refresh(b)
        return b


def payload(**kw) -> dict:
    d = {"broker_name": "Some Broker", "bonus_type": "Welcome", "headline": "100% match", "terms": [{"label": "Min. deposit", "value": "$100"}]}
    d.update(kw)
    return d


async def test_public_list_only_shows_live_offers(client, admin):
    live = await make_broker("live")
    hidden = await make_broker("hid", active=False)
    ok = (await admin.post("/api/admin/bonuses", json=payload(broker_id=live.id, headline="Live offer"))).json()
    await admin.post("/api/admin/bonuses", json=payload(broker_id=hidden.id, headline="Hidden broker offer"))
    await admin.post("/api/admin/bonuses", json=payload(headline="Expired", expires_on=(date.today() - timedelta(days=1)).isoformat()))
    await admin.post("/api/admin/bonuses", json=payload(headline="Switched off", is_active=False))
    await admin.post("/api/admin/bonuses", json=payload(headline="Unlinked but live"))

    admin.cookies.clear()
    r = await admin.get("/api/bonuses")
    heads = sorted(b["headline"] for b in r.json())
    assert heads == ["Live offer", "Unlinked but live"]
    linked = [b for b in r.json() if b["id"] == ok["id"]][0]
    assert linked["broker_slug"] == "live" and linked["broker_name"] == "LIVE"


async def test_admin_crud_and_validation(admin):
    bad = [
        payload(bonus_type="Mystery"),
        payload(broker_name="", broker_id=None),
        payload(source_url="javascript:alert(1)"),
        payload(headline=""),
        payload(broker_id=999),
    ]
    for p in bad:
        assert (await admin.post("/api/admin/bonuses", json=p)).status_code in (422,), p
    created = (await admin.post("/api/admin/bonuses", json=payload(last_verified_on=date.today().isoformat()))).json()
    bid = created["id"]
    upd = (await admin.put(f"/api/admin/bonuses/{bid}", json=payload(headline="Changed", is_sample=True))).json()
    assert upd["headline"] == "Changed" and upd["is_sample"] is True
    assert (await admin.delete(f"/api/admin/bonuses/{bid}")).status_code == 204
    assert (await admin.delete(f"/api/admin/bonuses/{bid}")).status_code == 404


async def test_scraper_sync_needs_the_key_and_upserts(client):
    body = {"items": [{**payload(headline="First"), "external_id": "ext-1"}]}
    assert (await client.post("/api/bonuses/sync", json=body)).status_code == 401
    assert (await client.post("/api/bonuses/sync", json=body, headers={"X-Scraper-Key": "wrong"})).status_code == 401
    ok = await client.post("/api/bonuses/sync", json=body, headers={"X-Scraper-Key": "test-scraper-key"})
    assert ok.json() == {"created": 1, "updated": 0}
    body["items"][0]["headline"] = "First (edited)"
    again = await client.post("/api/bonuses/sync", json=body, headers={"X-Scraper-Key": "test-scraper-key"})
    assert again.json() == {"created": 0, "updated": 1}
    rows = (await client.get("/api/bonuses")).json()
    assert len(rows) == 1 and rows[0]["headline"] == "First (edited)" and rows[0]["source"] == "scraper"


async def test_scraper_sync_is_off_without_a_configured_key(client, monkeypatch, settings):
    monkeypatch.setattr(settings, "scraper_api_key", "")
    r = await client.post("/api/bonuses/sync", json={"items": []}, headers={"X-Scraper-Key": "anything"})
    assert r.status_code == 503


async def test_trustpilot_sync_and_read(client):
    body = {"domain": "Broker.Example.com", "display_name": "Broker", "trust_score": 4.2, "review_count": 10,
            "reviews": [{"external_id": "r1", "rating": 5, "title": "Good", "body": "Fine"}]}
    assert (await client.post("/api/trustpilot/sync", json=body)).status_code == 401
    h = {"X-Scraper-Key": "test-scraper-key"}
    assert (await client.post("/api/trustpilot/sync", json=body, headers=h)).json()["reviews_added"] == 1
    assert (await client.post("/api/trustpilot/sync", json=body, headers=h)).json()["reviews_added"] == 0
    got = (await client.get("/api/trustpilot/broker.example.com")).json()
    assert got["trust_score"] == 4.2 and len(got["reviews"]) == 1
    assert (await client.get("/api/trustpilot/unknown.example.com")).status_code == 404
    _ = BonusListing  # imported for the module's type checks
