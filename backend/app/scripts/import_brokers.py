"""Load the real broker list (and the offers their pages mention) into the site.

    python -m app.scripts.import_brokers                 add what is missing, hide the sample brokers
    python -m app.scripts.import_brokers --update        also refresh the FACTS of brokers added earlier
    python -m app.scripts.import_brokers --keep-samples  leave the sample brokers visible

Safe to run again. It never touches your own settings: referral link, partner flag, shown/hidden
state, order and logo stay exactly as you set them in /admin/brokers. Nothing is ever deleted.
The one thing a re-run does without --update: a broker whose website is still BLANK gets the website
from this list (a website you typed is never replaced), so its Apply button has somewhere to go.
"""
from __future__ import annotations

import asyncio
import sys

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.real_brokers import BONUSES, BROKERS
from app.db.session import dispose_engine, session_maker
from app.models.base import utcnow
from app.models.bonus import BonusListing
from app.models.broker import Broker

# Settings that belong to the site owner. An update never overwrites these.
OWNER_FIELDS = {"slug", "is_active", "is_partner", "affiliate_ib_link", "sort_order", "logo_path", "website_url"}


async def import_brokers(session: AsyncSession, update: bool = False, keep_samples: bool = False) -> dict[str, int]:
    added = updated = bonuses_added = bonuses_updated = hidden = filled = 0

    for data in BROKERS:
        row = (await session.execute(select(Broker).where(Broker.slug == data["slug"]))).scalar_one_or_none()
        if row is None:
            session.add(Broker(is_sample=False, is_active=True, is_partner=False, **data))
            added += 1
        elif not row.is_sample:
            changed = False
            if update:
                for key, value in data.items():
                    if key not in OWNER_FIELDS:
                        setattr(row, key, value)
                updated += 1
                changed = True
            if not (row.website_url or "").strip() and data.get("website_url"):
                row.website_url = data["website_url"]  # only ever fills a blank; never replaces one you saved
                filled += 1
                changed = True
            if changed:
                row.updated_at = utcnow()
                session.add(row)
    await session.commit()

    by_slug = {b.slug: b for b in (await session.execute(select(Broker))).scalars().all()}

    for data in BONUSES:
        broker = by_slug.get(data["broker_slug"])
        if broker is None:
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
            bonuses_added += 1
        elif update:
            for key, value in fields.items():
                if key != "sort_order":
                    setattr(existing, key, value)
            existing.updated_at = utcnow()
            session.add(existing)
            bonuses_updated += 1
    await session.commit()

    if not keep_samples:
        for broker in by_slug.values():
            if broker.is_sample and broker.is_active:
                broker.is_active = False  # hidden, not deleted; tick "shown" again in /admin/brokers any time
                broker.updated_at = utcnow()
                session.add(broker)
                hidden += 1
        await session.commit()

    return {
        "brokers_added": added,
        "brokers_updated": updated,
        "offers_added": bonuses_added,
        "offers_updated": bonuses_updated,
        "samples_hidden": hidden,
        "websites_filled": filled,
    }


async def main(update: bool = False, keep_samples: bool = False) -> int:
    async with session_maker()() as session:
        result = await import_brokers(session, update=update, keep_samples=keep_samples)
    await dispose_engine()
    print(
        f"Done. Brokers added: {result['brokers_added']}, refreshed: {result['brokers_updated']}. "
        f"Offers added: {result['offers_added']}, refreshed: {result['offers_updated']}. "
        f"Sample brokers hidden: {result['samples_hidden']}. Blank websites filled: {result['websites_filled']}."
    )
    print("Next: open /admin/brokers, add YOUR referral link to each broker, and check the figures against each broker's own site.")
    return 0


if __name__ == "__main__":
    flags = set(sys.argv[1:])
    unknown = flags - {"--update", "--keep-samples"}
    if unknown:
        print(f"Unknown option(s): {' '.join(sorted(unknown))}. Use --update and/or --keep-samples.")
        raise SystemExit(2)
    raise SystemExit(asyncio.run(main(update="--update" in flags, keep_samples="--keep-samples" in flags)))
