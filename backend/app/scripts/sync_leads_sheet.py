"""python -m app.scripts.sync_leads_sheet   Sends every lead to the agent's Google Sheet.

Safe to run again: the Sheet script skips ids it already has."""
from __future__ import annotations

import asyncio

import httpx
from sqlalchemy import select

from app.core.config import get_settings
from app.db.session import dispose_engine, session_maker
from app.models.base import utcnow
from app.models.lead import Lead
from app.services.lead_sheet import send_lead


async def main() -> int:
    if not get_settings().leads_sheet_enabled:
        print("The Google Sheet hand-off is off. Set LEADS_SHEET_WEBHOOK_URL and LEADS_SHEET_SECRET in backend/.env first.")
        return 1
    sent = failed = 0
    async with httpx.AsyncClient(timeout=20, follow_redirects=True) as http, session_maker()() as session:
        for lead in (await session.execute(select(Lead).order_by(Lead.id))).scalars().all():
            if await send_lead(lead, http):
                lead.sheet_synced_at = lead.sheet_synced_at or utcnow()
                session.add(lead)
                sent += 1
            else:
                failed += 1
        await session.commit()
    await dispose_engine()
    print(f"Sent {sent} lead(s); {failed} failed.")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
