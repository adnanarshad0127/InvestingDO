"""Add the fictional starter brokers and offers.

    python -m app.db.seed            # only when there are no brokers yet
    python -m app.db.seed --force    # rewrite the SAMPLE brokers' text; never touches the referral
                                     # link, partner flag or hidden/shown state, and never touches real brokers
"""
from __future__ import annotations

import asyncio
import sys

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.seed_data import BONUSES, BROKERS
from app.db.session import dispose_engine, session_maker
from app.models.base import utcnow
from app.models.bonus import BonusListing
from app.models.broker import Broker

PROTECTED = {"is_partner", "is_active", "affiliate_ib_link", "slug"}


async def seed(session: AsyncSession, force: bool = False) -> dict[str, int]:
    added = updated = bonuses = 0
    count = (await session.execute(select(func.count()).select_from(Broker))).scalar_one()
    if count == 0 or force:
        for data in BROKERS:
            existing = (await session.execute(select(Broker).where(Broker.slug == data["slug"]))).scalar_one_or_none()
            if existing is None:
                if count == 0 or force:
                    session.add(Broker(**data))
                    added += 1
            elif force and existing.is_sample:
                for k, v in data.items():
                    if k not in PROTECTED:
                        setattr(existing, k, v)
                existing.updated_at = utcnow()
                session.add(existing)
                updated += 1
        await session.commit()

    bonus_count = (await session.execute(select(func.count()).select_from(BonusListing))).scalar_one()
    if bonus_count == 0:
        by_slug = {b.slug: b for b in (await session.execute(select(Broker))).scalars().all()}
        for data in BONUSES:
            broker = by_slug.get(data["broker_slug"])
            if broker is None or not broker.is_sample:
                continue
            row = {k: v for k, v in data.items() if k != "broker_slug"}
            session.add(BonusListing(broker_id=broker.id, broker_name=broker.name, is_sample=True, **row))
            bonuses += 1
        await session.commit()
    return {"brokers_added": added, "brokers_updated": updated, "bonuses_added": bonuses}


async def main() -> None:
    force = "--force" in sys.argv
    async with session_maker()() as session:
        result = await seed(session, force=force)
    await dispose_engine()
    print(f"Seed done: {result}")


if __name__ == "__main__":
    asyncio.run(main())
