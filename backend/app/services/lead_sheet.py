"""Copy each new lead to the agent's Google Sheet (an Apps Script web app).

Off while LEADS_SHEET_WEBHOOK_URL or LEADS_SHEET_SECRET is empty. The script in
integrations/google-sheet/leads-sheet.gs skips ids it already has, so resending is safe.
"""
from __future__ import annotations

import logging

import httpx
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db.session import session_maker
from app.models.base import utcnow
from app.models.lead import Lead

log = logging.getLogger(__name__)


async def send_lead(lead: Lead, client: httpx.AsyncClient | None = None) -> bool:
    s = get_settings()
    if not s.leads_sheet_enabled:
        return False
    payload = {"secret": s.leads_sheet_secret, "lead": lead.sheet_payload()}
    own = client is None
    client = client or httpx.AsyncClient(timeout=15, follow_redirects=True)
    try:
        r = await client.post(s.leads_sheet_webhook_url, json=payload)
        data = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
        return r.status_code < 400 and bool(data.get("ok", True))
    except (httpx.HTTPError, ValueError) as exc:
        log.warning("Lead sheet hand-off failed: %s", type(exc).__name__)
        return False
    finally:
        if own:
            await client.aclose()


async def push_lead_in_background(lead_id: int) -> None:
    if not get_settings().leads_sheet_enabled:
        return
    async with session_maker()() as session:  # type: AsyncSession
        lead = await session.get(Lead, lead_id)
        if lead is None or lead.sheet_synced_at is not None:
            return
        if await send_lead(lead):
            lead.sheet_synced_at = utcnow()
            session.add(lead)
            await session.commit()
