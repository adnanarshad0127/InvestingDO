from __future__ import annotations

import hmac
from datetime import date
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas import BonusSyncIn, _z
from app.core.config import get_settings
from app.db.session import get_session
from app.models.base import utcnow
from app.models.bonus import BonusListing
from app.models.broker import Broker
from app.services.broker_links import redirect_target

router = APIRouter(prefix="/bonuses", tags=["bonuses"])


class BonusOut(BaseModel):
    id: int
    broker_id: int | None
    broker_slug: str | None
    broker_name: str
    # True when /go/<slug> has somewhere to send the visitor. The Claim button is hidden otherwise.
    apply_available: bool = False
    bonus_type: str
    headline: str
    summary: str
    terms: list[dict[str, Any]]
    source_url: str
    expires_on: date | None
    last_verified_on: date | None
    is_active: bool
    is_sample: bool
    sort_order: int
    source: str
    updated_at: str | None


def bonus_out(r: BonusListing, broker: Broker | None) -> BonusOut:
    return BonusOut(
        id=r.id or 0,
        broker_id=r.broker_id,
        broker_slug=broker.slug if broker else None,
        broker_name=broker.name if broker else r.broker_name,
        apply_available=bool(broker and redirect_target(broker)),
        bonus_type=r.bonus_type,
        headline=r.headline,
        summary=r.summary,
        terms=list(r.terms or []),
        source_url=r.source_url,
        expires_on=r.expires_on,
        last_verified_on=r.last_verified_on,
        is_active=r.is_active,
        is_sample=r.is_sample,
        sort_order=r.sort_order,
        source=r.source,
        updated_at=_z(r.updated_at),
    )


def require_scraper_key(x_scraper_key: str | None = Header(default=None)) -> None:
    configured = get_settings().scraper_api_key
    if not configured:
        raise HTTPException(status_code=503, detail="Scraper sync is switched off (SCRAPER_API_KEY is empty).")
    if not x_scraper_key or not hmac.compare_digest(x_scraper_key, configured):
        raise HTTPException(status_code=401, detail="Bad key.")


@router.get("", response_model=list[BonusOut])
async def list_bonuses(session: AsyncSession = Depends(get_session)):
    brokers = {b.id: b for b in (await session.execute(select(Broker))).scalars().all()}
    rows = (
        await session.execute(
            select(BonusListing).where(BonusListing.is_active.is_(True)).order_by(BonusListing.sort_order.asc(), BonusListing.id.asc())
        )
    ).scalars().all()
    today = date.today()
    out = []
    for r in rows:
        broker = brokers.get(r.broker_id) if r.broker_id else None
        if r.broker_id and (broker is None or not broker.is_active):
            continue  # the broker is hidden, so its offers are too
        if r.expires_on and r.expires_on < today:
            continue  # expired offers drop off by themselves
        out.append(bonus_out(r, broker))
    return out


@router.post("/sync", dependencies=[Depends(require_scraper_key)])
async def sync_bonuses(body: BonusSyncIn, session: AsyncSession = Depends(get_session)) -> dict:
    """Upsert offers sent by the external scraper, matched on external_id."""
    created = updated = 0
    for item in body.items:
        row = (await session.execute(select(BonusListing).where(BonusListing.external_id == item.external_id))).scalar_one_or_none()
        data = item.model_dump(exclude={"external_id"})
        data["terms"] = [t if isinstance(t, dict) else t.model_dump() for t in data["terms"]]
        if item.broker_id is not None and await session.get(Broker, item.broker_id) is None:
            data["broker_id"] = None
        if row is None:
            row = BonusListing(external_id=item.external_id, headline=item.headline, source="scraper")
            created += 1
        else:
            updated += 1
        for k, v in data.items():
            setattr(row, k, v)
        row.source = "scraper"
        row.updated_at = utcnow()
        session.add(row)
    await session.commit()
    return {"created": created, "updated": updated}
