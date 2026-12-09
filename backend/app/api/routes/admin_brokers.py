from __future__ import annotations

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_admin
from app.api.schemas import AdminBrokerOut, BrokerIn, BrokerPatch, ClickStats
from app.api.serializers import admin_broker_out
from app.db.session import get_session
from app.models.base import utcnow
from app.models.broker import Broker, BrokerClick

router = APIRouter(prefix="/admin/brokers", tags=["admin"], dependencies=[Depends(require_admin)])


async def click_stats(session: AsyncSession, broker_id: int | None = None) -> dict[int, ClickStats]:
    now = utcnow()
    start_today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    d7 = now - timedelta(days=7)
    d30 = now - timedelta(days=30)
    q = select(
        BrokerClick.broker_id,
        func.count(BrokerClick.id),
        func.sum(case((BrokerClick.clicked_at >= start_today, 1), else_=0)),
        func.sum(case((BrokerClick.clicked_at >= d7, 1), else_=0)),
        func.sum(case((BrokerClick.clicked_at >= d30, 1), else_=0)),
    ).group_by(BrokerClick.broker_id)
    if broker_id is not None:
        q = q.where(BrokerClick.broker_id == broker_id)
    out: dict[int, ClickStats] = {}
    for bid, total, today, w7, w30 in (await session.execute(q)).all():
        out[bid] = ClickStats(today=int(today or 0), days_7=int(w7 or 0), days_30=int(w30 or 0), total=int(total or 0))
    return out


async def _unique_slug(session: AsyncSession, slug: str, ignore_id: int | None = None) -> None:
    q = select(Broker.id).where(Broker.slug == slug)
    found = (await session.execute(q)).scalars().first()
    if found is not None and found != ignore_id:
        raise HTTPException(status_code=409, detail="That web address (slug) is already used by another broker.")


def _apply(broker: Broker, data: dict) -> None:
    for key, value in data.items():
        if key == "faq":
            value = [f if isinstance(f, dict) else f.model_dump() for f in value]
        setattr(broker, key, value)
    broker.updated_at = utcnow()


@router.get("", response_model=list[AdminBrokerOut])
async def list_all(session: AsyncSession = Depends(get_session)):
    rows = (
        await session.execute(select(Broker).order_by(Broker.is_partner.desc(), Broker.sort_order.asc(), Broker.name.asc()))
    ).scalars().all()
    stats = await click_stats(session)
    return [admin_broker_out(b, stats.get(b.id or 0)) for b in rows]


@router.post("", response_model=AdminBrokerOut, status_code=201)
async def create(body: BrokerIn, session: AsyncSession = Depends(get_session)):
    await _unique_slug(session, body.slug)
    broker = Broker(slug=body.slug, name=body.name)
    _apply(broker, body.model_dump())
    session.add(broker)
    await session.commit()
    await session.refresh(broker)
    return admin_broker_out(broker)


@router.get("/{broker_id}", response_model=AdminBrokerOut)
async def get_one(broker_id: int, session: AsyncSession = Depends(get_session)):
    broker = await session.get(Broker, broker_id)
    if broker is None:
        raise HTTPException(status_code=404, detail="Broker not found.")
    stats = await click_stats(session, broker_id)
    return admin_broker_out(broker, stats.get(broker_id))


@router.put("/{broker_id}", response_model=AdminBrokerOut)
async def replace(broker_id: int, body: BrokerIn, session: AsyncSession = Depends(get_session)):
    broker = await session.get(Broker, broker_id)
    if broker is None:
        raise HTTPException(status_code=404, detail="Broker not found.")
    await _unique_slug(session, body.slug, ignore_id=broker_id)
    _apply(broker, body.model_dump())
    session.add(broker)
    await session.commit()
    await session.refresh(broker)
    stats = await click_stats(session, broker_id)
    return admin_broker_out(broker, stats.get(broker_id))


@router.patch("/{broker_id}", response_model=AdminBrokerOut)
async def patch(broker_id: int, body: BrokerPatch, session: AsyncSession = Depends(get_session)):
    broker = await session.get(Broker, broker_id)
    if broker is None:
        raise HTTPException(status_code=404, detail="Broker not found.")
    data = body.model_dump(exclude_unset=True)
    if "affiliate_ib_link" in data and not data["affiliate_ib_link"]:
        data["affiliate_ib_link"] = None
    _apply(broker, data)
    session.add(broker)
    await session.commit()
    await session.refresh(broker)
    stats = await click_stats(session, broker_id)
    return admin_broker_out(broker, stats.get(broker_id))
