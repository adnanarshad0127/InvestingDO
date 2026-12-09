from sqlalchemy import select

from app.api.schemas import BonusIn, BrokerIn
from app.db.real_brokers import BONUSES, BROKERS
from app.db.seed import seed
from app.db.session import session_maker
from app.models.bonus import BonusListing
from app.models.broker import Broker
from app.scripts.import_brokers import import_brokers


def test_every_imported_broker_passes_the_admin_form_rules():
    """If this fails the admin screen would also refuse to save the broker."""
    slugs = [b["slug"] for b in BROKERS]
    assert len(slugs) == len(set(slugs)) == len(BROKERS) == 16
    for data in BROKERS:
        BrokerIn(**data)


def test_imported_data_never_carries_someone_elses_rating_links_or_flags():
    for data in BROKERS:
        assert data.get("rating") is None  # their scores are their opinion, not ours
        assert not data.get("affiliate_ib_link")  # their referral links are theirs
        assert not data.get("logo_path")
        assert not data.get("is_partner")
        assert data["website_url"].startswith("https://")  # every broker has somewhere to send the Apply button
        assert "fxadvisorpro" not in str(data) and "vercel.app" not in str(data)


def test_imported_faqs_do_not_repeat_the_questions_the_review_page_writes_itself():
    """The page adds minimum deposit, regulation, leverage and spread answers from the broker's fields.
    A second copy would give React two items with the same key."""
    template = ("minimum deposit", "is ", "how much leverage", "typical eur/usd spread")
    for data in BROKERS:
        questions = [f["question"] for f in data["faq"]]
        assert len(questions) == len(set(questions)) and questions
        for q in questions:
            low = q.lower()
            assert "minimum deposit" not in low and "how much leverage" not in low and "typical eur/usd spread" not in low
            assert not low.startswith(f"is {data['name'].lower()} regulated")


def test_imported_offers_pass_the_admin_form_rules():
    for data in BONUSES:
        fields = {k: v for k, v in data.items() if k not in {"broker_slug", "external_id"}}
        BonusIn(broker_name="x", **fields)
        assert any(b["slug"] == data["broker_slug"] for b in BROKERS)


async def test_import_adds_brokers_and_offers_once_and_hides_the_samples():
    async with session_maker()() as s:
        await seed(s)  # the 3 sample brokers a fresh site starts with
    async with session_maker()() as s:
        first = await import_brokers(s)
    assert first == {
        "brokers_added": len(BROKERS),
        "brokers_updated": 0,
        "offers_added": len(BONUSES),
        "offers_updated": 0,
        "samples_hidden": 3,
        "websites_filled": 0,
    }
    async with session_maker()() as s:
        second = await import_brokers(s)
        assert second == {"brokers_added": 0, "brokers_updated": 0, "offers_added": 0, "offers_updated": 0, "samples_hidden": 0, "websites_filled": 0}
        rows = (await s.execute(select(Broker))).scalars().all()
        assert len(rows) == len(BROKERS) + 3  # the real brokers plus the 3 hidden samples
        assert {b.slug for b in rows if b.is_sample and b.is_active} == set()
        assert all(b.is_active for b in rows if not b.is_sample)
        offers = (await s.execute(select(BonusListing).where(BonusListing.is_sample.is_(False)))).scalars().all()
        assert len(offers) == len(BONUSES) and all(o.broker_id for o in offers)


async def test_keep_samples_leaves_them_visible():
    async with session_maker()() as s:
        await seed(s)
        result = await import_brokers(s, keep_samples=True)
        assert result["samples_hidden"] == 0
        assert all(b.is_active for b in (await s.execute(select(Broker))).scalars().all())


async def test_update_refreshes_facts_but_never_the_owners_settings():
    async with session_maker()() as s:
        await import_brokers(s)
        b = (await s.execute(select(Broker).where(Broker.slug == "xm"))).scalar_one()
        b.min_deposit_usd = 999  # a fact: an update may correct it
        b.is_partner = True
        b.is_active = False
        b.affiliate_ib_link = "https://ref.example.com/me"
        b.sort_order = 7
        b.logo_path = "/images/brokers/xm.png"
        b.website_url = "https://www.xm.example/own"
        b.rating = 4.5
        s.add(b)
        await s.commit()
    async with session_maker()() as s:
        assert (await import_brokers(s, update=True))["brokers_updated"] == len(BROKERS)
        b = (await s.execute(select(Broker).where(Broker.slug == "xm"))).scalar_one()
        assert b.min_deposit_usd == 5
        assert b.is_partner is True and b.is_active is False
        assert b.affiliate_ib_link == "https://ref.example.com/me"
        assert b.sort_order == 7 and b.logo_path == "/images/brokers/xm.png"
        assert b.website_url == "https://www.xm.example/own"


async def test_imported_brokers_show_on_the_public_api(client):
    async with session_maker()() as s:
        await seed(s)
        await import_brokers(s)
    listed = (await client.get("/api/brokers")).json()
    assert [b["slug"] for b in listed][:3] == ["acy-securities", "avatrade", "blackbull-markets"]
    assert len(listed) == len(BROKERS) == 16 and not any(b["is_sample"] for b in listed)
    one = (await client.get("/api/brokers/primexbt")).json()
    assert one["rating"] is None and one["spread_eurusd_pips"] is None
    assert (await client.get("/api/brokers/exness")).json()["min_deposit_usd"] == 10


async def test_apply_button_goes_to_the_broker_site_until_the_owner_adds_a_link(client):
    async with session_maker()() as s:
        await import_brokers(s)
    r = await client.get("/api/go/avatrade", follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"] == "https://www.avatrade.com"
    for slug, site in (("mh-markets", "https://mhmarkets.com"), ("multibank-group", "https://multibankfx.com")):
        r = await client.get(f"/api/go/{slug}", follow_redirects=False)
        assert r.status_code == 302 and r.headers["location"] == site
    # A broker with no website and no referral link has nowhere to send people
    async with session_maker()() as s:
        mh = (await s.execute(select(Broker).where(Broker.slug == "mh-markets"))).scalar_one()
        mh.website_url = ""
        s.add(mh)
        await s.commit()
    assert (await client.get("/api/go/mh-markets", follow_redirects=False)).status_code == 404


async def test_rerun_fills_a_blank_website_but_never_replaces_one_the_owner_saved():
    async with session_maker()() as s:
        await import_brokers(s)
        by = {b.slug: b for b in (await s.execute(select(Broker))).scalars().all()}
        by["mh-markets"].website_url = ""  # a site set up before the homepage was known
        by["xm"].website_url = "https://www.xm.example/own"
        for b in (by["mh-markets"], by["xm"]):
            s.add(b)
        await s.commit()
    async with session_maker()() as s:
        result = await import_brokers(s)  # no --update
        assert result["websites_filled"] == 1 and result["brokers_updated"] == 0
        by = {b.slug: b for b in (await s.execute(select(Broker))).scalars().all()}
        assert by["mh-markets"].website_url == "https://mhmarkets.com"
        assert by["xm"].website_url == "https://www.xm.example/own"
        assert (await import_brokers(s))["websites_filled"] == 0


async def test_claim_button_is_only_offered_when_the_broker_has_somewhere_to_send_people():
    from app.api.routes.bonuses import bonus_out

    async with session_maker()() as s:
        await import_brokers(s)
        offers = {o.external_id: o for o in (await s.execute(select(BonusListing).where(BonusListing.is_sample.is_(False)))).scalars().all()}
        brokers = {b.slug: b for b in (await s.execute(select(Broker))).scalars().all()}
        acy = bonus_out(offers["import-acy-securities-credit"], brokers["acy-securities"])
        multibank = bonus_out(offers["import-multibank-deposit-bonus"], brokers["multibank-group"])
        assert acy.apply_available is True  # has the broker's own website
        assert multibank.apply_available is True  # its website is saved too
        brokers["multibank-group"].website_url = ""  # no website and no referral link: nowhere to send people
        assert bonus_out(offers["import-multibank-deposit-bonus"], brokers["multibank-group"]).apply_available is False
        brokers["multibank-group"].affiliate_ib_link = "https://ref.example.com/me"
        assert bonus_out(offers["import-multibank-deposit-bonus"], brokers["multibank-group"]).apply_available is True
        assert bonus_out(offers["import-acy-securities-credit"], None).apply_available is False
