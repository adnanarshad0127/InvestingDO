from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas import LeadIn
from app.core.rate_limit import enforce
from app.db.session import get_session
from app.models.lead import Lead
from app.services.lead_sheet import push_lead_in_background

router = APIRouter(tags=["leads"])


@router.post("/leads", status_code=201)
async def create_lead(body: LeadIn, request: Request, tasks: BackgroundTasks, session: AsyncSession = Depends(get_session)) -> dict:
    enforce(request, "lead", limit=5, window_seconds=3600)
    if body.website:
        # A bot filled the hidden field. Pretend it worked so it learns nothing.
        return {"ok": True}
    lead = Lead(
        name=body.name,
        phone=body.phone,
        whatsapp=body.whatsapp,
        telegram=body.telegram,
        email=body.email,
        country=body.country,
        date_of_birth=body.date_of_birth,
        gender=body.gender,
        interests=body.interests,
        preferred_contact=body.preferred_contact,
        message=body.message,
        consent=body.consent,
        source=body.source[:60],
    )
    session.add(lead)
    await session.commit()
    await session.refresh(lead)
    tasks.add_task(push_lead_in_background, lead.id or 0)
    return {"ok": True}
