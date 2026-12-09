from datetime import date

import httpx
from sqlalchemy import select

from app.db.session import session_maker
from app.models.lead import Lead
from tests import fake_providers

GOOD = {
    "name": "Ali Khan",
    "whatsapp": "+92 300 1234567",
    "telegram": "@ali_khan",
    "interests": ["forex", "bonuses", "not-a-real-interest"],
    "preferred_contact": "whatsapp",
    "confirm_18": True,
    "consent": True,
    "source": "header",
}


async def all_leads() -> list[Lead]:
    async with session_maker()() as s:
        return list((await s.execute(select(Lead))).scalars().all())


async def test_valid_lead_is_saved_and_cleaned(client):
    r = await client.post("/api/leads", json=GOOD)
    assert r.status_code == 201 and r.json() == {"ok": True}
    (lead,) = await all_leads()
    assert lead.name == "Ali Khan" and lead.telegram == "ali_khan"
    assert lead.interests == ["forex", "bonuses"]
    assert lead.consent is True


async def test_no_public_endpoint_reads_leads(client):
    await client.post("/api/leads", json=GOOD)
    assert (await client.get("/api/leads")).status_code in (404, 405)  # nothing public reads leads
    for path in ("/api/admin/leads", "/api/admin/leads.csv"):
        assert (await client.get(path)).status_code == 401  # administrators only


async def test_honeypot_is_accepted_silently_but_not_saved(client):
    r = await client.post("/api/leads", json={**GOOD, "website": "http://spam.example.com"})
    assert r.status_code == 201 and r.json() == {"ok": True}
    assert await all_leads() == []


async def test_requires_consent_age_confirmation_and_a_contact_method(client):
    cases = [
        {**GOOD, "consent": False},
        {**GOOD, "confirm_18": False},
        {**GOOD, "whatsapp": "", "telegram": "", "phone": "", "email": ""},
        {**GOOD, "name": "A"},
        {**GOOD, "whatsapp": "call me maybe"},
        {**GOOD, "telegram": "bad name!"},
        {**GOOD, "email": "nope"},
        {**GOOD, "preferred_contact": "carrier-pigeon"},
        {**GOOD, "gender": "x"},
    ]
    for payload in cases:
        assert (await client.post("/api/leads", json=payload)).status_code == 422, payload
    assert await all_leads() == []


async def test_age_check_on_date_of_birth(client):
    today = date.today()
    minor = today.replace(year=today.year - 17).isoformat()
    adult = today.replace(year=today.year - 18).isoformat()
    future = today.replace(year=today.year + 1).isoformat()
    assert (await client.post("/api/leads", json={**GOOD, "date_of_birth": minor})).status_code == 422
    assert (await client.post("/api/leads", json={**GOOD, "date_of_birth": future})).status_code == 422
    assert (await client.post("/api/leads", json={**GOOD, "date_of_birth": "1850-01-01"})).status_code == 422
    assert (await client.post("/api/leads", json={**GOOD, "date_of_birth": adult})).status_code == 201


async def test_lead_form_is_rate_limited(client):
    codes = [(await client.post("/api/leads", json=GOOD)).status_code for _ in range(7)]
    assert codes[:5] == [201] * 5 and 429 in codes[5:]


async def test_x_forwarded_for_is_ignored_from_public_peers(client):
    """The limiter must not be dodged by a spoofed header when the peer is not a private address."""
    from starlette.requests import Request

    from app.core.rate_limit import client_ip

    def req(peer, xff):
        return Request({"type": "http", "headers": [(b"x-forwarded-for", xff.encode())], "client": (peer, 1), "method": "GET", "path": "/", "query_string": b""})

    assert client_ip(req("8.8.4.4", "1.2.3.4")) == "8.8.4.4"
    assert client_ip(req("127.0.0.1", "1.2.3.4, 10.0.0.1")) == "1.2.3.4"
    assert client_ip(req("10.1.2.3", "8.8.8.8")) == "8.8.8.8"


async def test_sheet_handoff_off_by_default_and_on_when_configured(client, monkeypatch):
    from app.core.config import get_settings
    from app.services import lead_sheet

    fake_providers.CALLS.clear()
    await client.post("/api/leads", json=GOOD)
    assert not [c for c in fake_providers.CALLS if c.startswith("sheet:")]

    s = get_settings()
    monkeypatch.setattr(s, "leads_sheet_webhook_url", "https://sheets.example.com/exec")
    monkeypatch.setattr(s, "leads_sheet_secret", "sheet-secret")
    (lead,) = await all_leads()
    http = fake_providers.make_http()
    assert await lead_sheet.send_lead(lead, http) is True
    assert f"sheet:{lead.id}" in fake_providers.CALLS

    monkeypatch.setattr(s, "leads_sheet_secret", "wrong")
    assert await lead_sheet.send_lead(lead, http) is False


async def test_sheet_background_push_marks_the_lead(client, monkeypatch):
    from app.core.config import get_settings
    from app.services import lead_sheet

    await client.post("/api/leads", json=GOOD)
    (lead,) = await all_leads()
    s = get_settings()
    monkeypatch.setattr(s, "leads_sheet_webhook_url", "https://sheets.example.com/exec")
    monkeypatch.setattr(s, "leads_sheet_secret", "sheet-secret")

    real = lead_sheet.send_lead

    async def with_fake(lead_obj, client_obj=None):
        return await real(lead_obj, fake_providers.make_http())

    monkeypatch.setattr(lead_sheet, "send_lead", with_fake)
    await lead_sheet.push_lead_in_background(lead.id)
    (after,) = await all_leads()
    assert after.sheet_synced_at is not None
    assert isinstance(httpx.Response(200), httpx.Response)
