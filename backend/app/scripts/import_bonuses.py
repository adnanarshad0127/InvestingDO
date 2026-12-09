"""Refresh the broker offers on the Bonuses page and on each broker's review page.

    python -m app.scripts.import_bonuses

The offers live in app/db/real_bonuses.py. They were read from each broker's own website; every one carries the
date it was checked and the page it came from.

Safe to run again. For each offer it:
  * adds the offer if it is missing, or refreshes its wording, terms, dates and source link if it is already there;
  * never changes the order you set (sort_order), the shown/hidden switch (is_active) or the broker an offer is
    linked to, so an offer you hid in /admin/bonuses stays hidden;
  * never deletes anything.
It also refreshes each broker's short "Welcome bonus" line, but only when that line is still one an earlier import
wrote. A line you typed yourself in /admin/brokers is kept.
"""
from __future__ import annotations

import asyncio
import sys

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.real_bonuses import BONUSES, OLD_WELCOME_BONUS_LINES, WELCOME_BONUS_LINE
from app.db.session import dispose_engine, session_maker
from app.models.base import utcnow
from app.models.bonus import BonusListing
from app.models.broker import Broker

# Settings that belong to the site owner. A refresh never overwrites these.
OWNER_FIELDS = {"sort_order", "is_active", "broker_id", "broker_name"}


async def import_bonuses(session: AsyncSession) -> dict[str, int]:
    added = updated = unchanged = skipped = lines = 0

    by_slug = {b.slug: b for b in (await session.execute(select(Broker))).scalars().all()}

    for data in BONUSES:
        broker = by_slug.get(data["broker_slug"])
        if broker is None:
            skipped += 1  # that broker is not on the site yet: run import-brokers.bat first
            continue
        fields = {k: v for k, v in data.items() if k not in {"broker_slug", "external_id"}}
        existing = (
            await session.execute(select(BonusListing).where(BonusListing.external_id == data["external_id"]))
        ).scalar_one_or_none()
        if existing is None:
            session.add(
                BonusListing(
                    broker_id=broker.id,
                    broker_name=broker.name,
                    external_id=data["external_id"],
                    source="manual",
                    is_sample=False,
                    **fields,
                )
            )
            added += 1
            continue
        changed = False
        for key, value in fields.items():
            if key in OWNER_FIELDS:
                continue
            if getattr(existing, key) != value:
                setattr(existing, key, value)
                changed = True
        if existing.broker_id is None:
            existing.broker_id = broker.id  # an offer left without a broker gets its broker back
            existing.broker_name = broker.name
            changed = True
        if existing.is_sample:
            existing.is_sample = False  # these are real offers now
            changed = True
        if changed:
            existing.updated_at = utcnow()
            session.add(existing)
            updated += 1
        else:
            unchanged += 1

    for slug, line in WELCOME_BONUS_LINE.items():
        broker = by_slug.get(slug)
        if broker is None or broker.is_sample:
            continue
        current = (broker.welcome_bonus or "").strip()
        if current != line and current in OLD_WELCOME_BONUS_LINES:
            broker.welcome_bonus = line
            broker.updated_at = utcnow()
            session.add(broker)
            lines += 1

    await session.commit()
    return {"added": added, "updated": updated, "unchanged": unchanged, "skipped": skipped, "welcome_lines": lines}


async def main() -> int:
    async with session_maker()() as session:
        result = await import_bonuses(session)
    await dispose_engine()
    print(
        f"Done. Offers added: {result['added']}, refreshed: {result['updated']}, already up to date: {result['unchanged']}. "
        f"Broker 'welcome bonus' lines refreshed: {result['welcome_lines']}."
    )
    if result["skipped"]:
        print(f"{result['skipped']} offer(s) were skipped because their broker is not on the site yet. Run import-brokers.bat first, then this again.")
    print("Each offer shows the date it was checked. Offers change often, so re-check the broker's page before you promote one.")
    return 0


if __name__ == "__main__":
    if len(sys.argv) > 1:
        print("This command takes no options.")
        raise SystemExit(2)
    raise SystemExit(asyncio.run(main()))
