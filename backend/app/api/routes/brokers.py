from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas import BrokerOut
from app.api.serializers import broker_out
from app.db.session import get_session
from app.models.broker import Broker

router = APIRouter(prefix="/brokers", tags=["brokers"])


def _order():
    # Partners first, then the owner's order, then best rated.
    return (Broker.is_partner.desc(), Broker.sort_order.asc(), Broker.name.asc())


@router.get("", response_model=list[BrokerOut])
async def list_brokers(session: AsyncSession = Depends(get_session)) -> list[BrokerOut]:
    rows = (await session.execute(select(Broker).where(Broker.is_active.is_(True)).order_by(*_order()))).scalars().all()
    return [broker_out(b) for b in rows]


@router.get("/{slug}", response_model=BrokerOut)
async def get_broker(slug: str, session: AsyncSession = Depends(get_session)) -> BrokerOut:
    row = (await session.execute(select(Broker).where(Broker.slug == slug, Broker.is_active.is_(True)))).scalar_one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="Broker not found.")
    return broker_out(row)
