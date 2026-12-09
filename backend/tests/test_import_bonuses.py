from datetime import date

from sqlalchemy import select

from app.api.schemas import BonusIn
from app.db.real_bonuses import BONUSES, CHECKED, CHECKED_NOV, OLD_WELCOME_BONUS_LINES, WELCOME_BONUS_LINE
from app.db.real_brokers import BROKERS
from app.db.session import session_maker
from app.models.bonus import BonusListing
from app.models.broker import Broker
from app.scripts.import_bonuses import import_bonuses
from app.scripts.import_brokers import import_brokers

SLUGS = {b["slug"] for b in BROKERS}


def test_every_offer_is_complete_dated_and_points_at_the_brokers_own_page():
    ids = [o["external_id"] for o in BONUSES]
    assert len(ids) == len(set(ids))
    for o in BONUSES:
        assert o["broker_slug"] in SLUGS
        BonusIn(broker_name="x", **{k: v for k, v in o.items() if k not in {"broker_slug", "external_id"}})
        partner = o["external_id"].startswith("partner-")
        if partner:
            # A partner offer's RATE was given by the site owner; the broker does not publish it. It must say so.
            labels = {t["label"]: t["value"] for t in o["terms"]}
            assert "Partner offer" in labels["Offer type"] and "site owner" in labels["Source"]
            assert not o["source_url"] or o["source_url"].startswith("https://")
            assert o["last_verified_on"] in (None, CHECKED_NOV)  # never shown as checked on the broker's own site unless it was
        else:
            assert o["last_verified_on"] in (CHECKED, CHECKED_NOV)  # nothing is listed without the date it was checked
            assert o["source_url"].startswith("https://")
        assert len(o["terms"]) >= 3  # the conditions are the point of the page
        assert not any("fxadvisorpro" in str(v) or "vercel.app" in str(v) for v in o.values())


def test_offers_the_brokers_own_pages_show_as_ended_are_not_listed():
    text = " ".join(o["headline"].lower() for o in BONUSES)
    assert "10% trading bonus" not in text  # MH Markets' ran to 30 Sep 2026
    assert "demo trading competition" not in text  # BlackBull's has concluded


def test_every_broker_has_a_welcome_bonus_line_and_the_old_texts_stay_replaceable():
    assert set(WELCOME_BONUS_LINE) == SLUGS
    for line in WELCOME_BONUS_LINE.values():
        assert 0 < len(line) <= 200
    for b in BROKERS:
        assert b["welcome_bonus"] == WELCOME_BONUS_LINE[b["slug"]]


def test_the_partner_offers_and_the_four_new_brokers_are_all_there():
    partner = {o["external_id"] for o in BONUSES if o["external_id"].startswith("partner-")}
    assert partner == {
        "partner-mh-markets-40", "partner-gtc-fx-20", "partner-acy-securities-20", "partner-bismarkets-25", "partner-xellion-20",
    }
    assert {"vida-markets", "bismarkets", "xellion", "gtc-fx"} <= SLUGS
    by_slug = {o["external_id"]: o for o in BONUSES}
    # ACY's own promotion terms exclude Pakistan, and the partner offer must say it is not for Pakistani nationals
    assert "Pakistani" in str(by_slug["partner-acy-securities-20"]["terms"])
    # GTC's own margin bonus page excludes Pakistan; the card has to say so
    assert "Pakistan" in str(by_slug["gtc-margin-bonus"]["terms"])


async def test_import_adds_then_refreshes_but_never_touches_the_owners_settings():
    async with session_maker()() as s:
        await import_brokers(s)  # also adds the offers once
    async with session_maker()() as s:
        offer = (await s.execute(select(BonusListing).where(BonusListing.external_id == "ic-markets-deposit-bonus"))).scalar_one()
        offer.headline = "stale wording"
        offer.last_verified_on = date(2020, 1, 1)
        offer.is_active = False  # the owner hid it
        offer.sort_order = 7
        s.add(offer)
        await s.commit()
    async with session_maker()() as s:
        first = await import_bonuses(s)
        assert first["added"] == 0 and first["updated"] == 1 and first["skipped"] == 0
        assert first["unchanged"] == len(BONUSES) - 1
        offer = (await s.execute(select(BonusListing).where(BonusListing.external_id == "ic-markets-deposit-bonus"))).scalar_one()
        assert offer.headline.startswith("100% bonus") and offer.last_verified_on == CHECKED
        assert offer.is_active is False and offer.sort_order == 7  # the owner's choices stay
        again = await import_bonuses(s)
        assert again == {"added": 0, "updated": 0, "unchanged": len(BONUSES), "skipped": 0, "welcome_lines": 0}


async def test_import_works_on_a_site_that_only_has_the_old_three_offers():
    async with session_maker()() as s:
        await import_brokers(s)
        keep = {"import-acy-securities-credit", "import-multibank-deposit-bonus", "import-primexbt-rewards"}
        for row in (await s.execute(select(BonusListing))).scalars().all():
            if row.external_id not in keep:
                await s.delete(row)
        for b in (await s.execute(select(Broker))).scalars().all():
            if b.slug == "mh-markets":
                b.welcome_bonus = "Check broker for a current offer (a 10% bonus ended 30 Sep 2026)"  # what the old import wrote
            if b.slug == "xm":
                b.welcome_bonus = "My own words, typed in the admin"
            s.add(b)
        await s.commit()
    async with session_maker()() as s:
        result = await import_bonuses(s)
        assert result["added"] == len(BONUSES) - 3
        by = {b.slug: b for b in (await s.execute(select(Broker))).scalars().all()}
        assert by["mh-markets"].welcome_bonus == WELCOME_BONUS_LINE["mh-markets"]
        assert by["xm"].welcome_bonus == "My own words, typed in the admin"  # never replaced
        assert "My own words, typed in the admin" not in OLD_WELCOME_BONUS_LINES


async def test_offers_whose_broker_is_missing_are_skipped_not_crashed():
    async with session_maker()() as s:
        result = await import_bonuses(s)  # no brokers imported yet
        assert result["skipped"] == len(BONUSES) and result["added"] == 0


async def test_offers_appear_on_the_public_api_and_expired_ones_drop_off(client):
    async with session_maker()() as s:
        await import_brokers(s)
    listed = (await client.get("/api/bonuses")).json()
    ids = {o["headline"] for o in listed}
    assert "100% bonus on your first deposit, 50% on every deposit after" in ids
    # an offer whose end date has passed is hidden by the API itself
    async with session_maker()() as s:
        row = (await s.execute(select(BonusListing).where(BonusListing.external_id == "mh-markets-grand-prix-2026"))).scalar_one()
        row.expires_on = date(2020, 1, 1)
        s.add(row)
        await s.commit()
    listed = (await client.get("/api/bonuses")).json()
    assert not any("Grand Prix" in o["headline"] for o in listed)
