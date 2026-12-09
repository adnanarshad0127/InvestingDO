"""Bonus manager (an addition to the guide: bonuses are one of the three site jobs)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_admin
from app.api.routes.bonuses import BonusOut, bonus_out
from app.api.schemas import BonusIn
from app.db.session import get_session
from app.models.base import utcnow
from app.models.bonus import BonusListing
from app.models.broker import Broker

router = APIRouter(prefix="/admin/bonuses", tags=["admin"], dependencies=[Depends(require_admin)])


async def _check_broker(session: AsyncSession, broker_id: int | None) -> None:
    if broker_id is not None and await session.get(Broker, broker_id) is None:
        raise HTTPException(status_code=422, detail="That broker does not exist.")


def _apply(row: BonusListing, body: BonusIn) -> None:
    data = body.model_dump()
    data["terms"] = [t.model_dump() if hasattr(t, "model_dump") else t for t in body.terms]
    for k, v in data.items():
        setattr(row, k, v)
    row.updated_at = utcnow()


@router.get("", response_model=list[BonusOut])
async def list_all(session: AsyncSession = Depends(get_session)):
    rows = (await session.execute(select(BonusListing).order_by(BonusListing.sort_order.asc(), BonusListing.id.asc()))).scalars().all()
    brokers = {b.id: b for b in (await session.execute(select(Broker))).scalars().all()}
    return [bonus_out(r, brokers.get(r.broker_id)) for r in rows]


@router.post("", response_model=BonusOut, status_code=201)
async def create(body: BonusIn, session: AsyncSession = Depends(get_session)):
    await _check_broker(session, body.broker_id)
    row = BonusListing(headline=body.headline)
    _apply(row, body)
    session.add(row)
    await session.commit()
    await session.refresh(row)
    return bonus_out(row, await session.get(Broker, row.broker_id) if row.broker_id else None)


@router.put("/{bonus_id}", response_model=BonusOut)
async def replace(bonus_id: int, body: BonusIn, session: AsyncSession = Depends(get_session)):
    row = await session.get(BonusListing, bonus_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Bonus not found.")
    await _check_broker(session, body.broker_id)
    _apply(row, body)
    session.add(row)
    await session.commit()
    await session.refresh(row)
    return bonus_out(row, await session.get(Broker, row.broker_id) if row.broker_id else None)


@router.delete("/{bonus_id}", status_code=204)
async def hide_or_delete(bonus_id: int, session: AsyncSession = Depends(get_session)):
    """Removes a bonus listing (it holds no member data, unlike a broker's click history)."""
    row = await session.get(BonusListing, bonus_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Bonus not found.")
    await session.delete(row)
    await session.commit()
    return Response(status_code=204)
