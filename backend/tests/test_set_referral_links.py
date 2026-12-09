import pytest
from sqlalchemy import select

from app.db.real_brokers import BROKERS
from app.db.session import session_maker
from app.models.broker import Broker
from app.scripts.import_brokers import import_brokers
from app.scripts.set_referral_links import Row, apply_links, format_report, parse_sheet, template_csv


def test_sheet_accepts_excel_exports_and_ignores_empty_rows():
    text = "﻿slug;name;affiliate_ib_link\r\nxm;XM;https://ib.example/xm\r\navatrade;AvaTrade;\r\n#icmarkets;IC;https://x.example/ic\r\n"
    assert parse_sheet(text) == [Row("xm", "https://ib.example/xm")]
    comma = "affiliate_ib_link,slug\nhttps://ib.example/a,  AvaTrade \n"
    assert parse_sheet(comma) == [Row("avatrade", "https://ib.example/a")]
    assert parse_sheet("") == []


def test_sheet_without_the_two_columns_is_refused_with_a_clear_message():
    with pytest.raises(ValueError, match="slug and affiliate_ib_link"):
        parse_sheet("name,link\nXM,https://x.example\n")


def test_template_lists_every_real_broker_and_keeps_saved_links():
    text = template_csv({"xm": "https://ib.example/xm"})
    lines = text.strip().splitlines()
    assert lines[0] == "slug,name,affiliate_ib_link" and len(lines) == len(BROKERS) + 1
    assert "xm,XM,https://ib.example/xm" in lines[[l.split(",")[0] for l in lines].index("xm")]


async def test_links_are_set_kept_replaced_and_bad_rows_skipped(client):
    async with session_maker()() as s:
        await import_brokers(s)
    async with session_maker()() as s:
        out = await apply_links(
            s,
            [
                Row("xm", "https://ib.example/xm"),
                Row("avatrade", "http://ib.example/not-secure"),  # not https
                Row("nobody", "https://ib.example/none"),  # no such broker
                Row("xm", "https://ib.example/xm-again"),  # listed twice
                Row("mh-markets", "https://ib.example/mh with space"),
            ],
        )
    by = {(o.slug, o.result) for o in out}
    assert ("xm", "set") in by and ("avatrade", "skipped") in by and ("nobody", "skipped") in by
    assert ("xm", "skipped") in by and ("mh-markets", "skipped") in by

    r = await client.get("/api/go/xm", follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"] == "https://ib.example/xm"
    # a skipped row changes nothing: avatrade still goes to its own site
    r = await client.get("/api/go/avatrade", follow_redirects=False)
    assert r.headers["location"] == "https://www.avatrade.com"

    # a second run never replaces the saved link, with or without the same value
    async with session_maker()() as s:
        out = await apply_links(s, [Row("xm", "https://ib.example/new"), Row("xm", "https://ib.example/xm")])
    assert out[0].result == "kept" and out[1].result == "skipped"  # the repeated slug is skipped, not applied
    async with session_maker()() as s:
        out = await apply_links(s, [Row("xm", "https://ib.example/xm")])
        assert out[0].result == "unchanged"
        out = await apply_links(s, [Row("xm", "https://ib.example/new")], replace=True)
        assert out[0].result == "replaced"
        xm = (await s.execute(select(Broker).where(Broker.slug == "xm"))).scalar_one()
        assert xm.affiliate_ib_link == "https://ib.example/new"
    assert "replaced" in format_report(out)


async def test_a_broker_with_no_link_still_goes_to_its_own_site(client):
    async with session_maker()() as s:
        await import_brokers(s)
        await apply_links(s, [Row("xm", "https://ib.example/xm")])
    r = await client.get("/api/go/avatrade", follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"] == "https://www.avatrade.com"
