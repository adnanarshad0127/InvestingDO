"""Apply-button redirect. Counts the click (no personal data, bots ignored), then sends the
visitor to the saved referral link, or to the broker's own website while none is saved."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.models.broker import Broker, BrokerClick
from app.services.broker_links import clean_source, is_bot, redirect_target

router = APIRouter(tags=["go"])


@router.get("/go/{slug}")
async def go(slug: str, request: Request, src: str | None = None, session: AsyncSession = Depends(get_session)):
    broker = (
        await session.execute(select(Broker).where(Broker.slug == slug, Broker.is_active.is_(True)))
    ).scalar_one_or_none()
    if broker is None:
        raise HTTPException(status_code=404, detail="Broker not found.")
    target = redirect_target(broker)
    if target is None:
        raise HTTPException(status_code=404, detail="This broker has no link yet.")
    if not is_bot(request.headers.get("user-agent")):
        session.add(BrokerClick(broker_id=broker.id, source=clean_source(src)))
        await session.commit()
    return RedirectResponse(
        target,
        status_code=302,
        headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow"},
    )
