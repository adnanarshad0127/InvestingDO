"""Set the referral (IB) link of many brokers at once from a spreadsheet saved as CSV.

    python -m app.scripts.set_referral_links ../referral-links.csv             fill brokers that have no link yet
    python -m app.scripts.set_referral_links ../referral-links.csv --replace   also replace links you saved before
    python -m app.scripts.set_referral_links ../referral-links.csv --template  write an empty sheet to fill in

The sheet has the columns  slug, name, affiliate_ib_link  (the name column is only there to help you).
Only https:// links are accepted. A link you already saved is never replaced unless you pass --replace.
Everything it does can also be done by hand in /admin/brokers; this is only the faster way for all of the brokers at once.
"""
from __future__ import annotations

import asyncio
import csv
import io
import sys
from dataclasses import dataclass
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.real_brokers import BROKERS
from app.db.session import dispose_engine, session_maker
from app.models.base import utcnow
from app.models.broker import Broker
from app.services.broker_links import is_https

MAX_LINK = 1000  # same limit as the admin form


@dataclass
class Row:
    slug: str
    link: str


@dataclass
class Outcome:
    slug: str
    before: str
    after: str
    result: str  # set | replaced | kept | unchanged | skipped
    note: str = ""


def parse_sheet(text: str) -> list[Row]:
    """Read the CSV text. Accepts a BOM (Excel's "CSV UTF-8"), commas or semicolons, any column order.
    Rows with no link are ignored, and so are rows whose slug starts with #."""
    text = text.lstrip("﻿")
    first = text.splitlines()[0] if text.strip() else ""
    delimiter = ";" if first.count(";") > first.count(",") else ","
    reader = csv.DictReader(io.StringIO(text), delimiter=delimiter)
    if reader.fieldnames is None:
        return []
    names = {(n or "").strip().lower(): n for n in reader.fieldnames}
    if "slug" not in names or "affiliate_ib_link" not in names:
        raise ValueError("The first row must contain the column names slug and affiliate_ib_link.")
    rows: list[Row] = []
    for raw in reader:
        slug = (raw.get(names["slug"]) or "").strip().lower()
        link = (raw.get(names["affiliate_ib_link"]) or "").strip()
        if not slug or slug.startswith("#") or not link:
            continue
        rows.append(Row(slug=slug, link=link))
    return rows


async def apply_links(session: AsyncSession, rows: list[Row], replace: bool = False) -> list[Outcome]:
    by_slug = {b.slug: b for b in (await session.execute(select(Broker))).scalars().all()}
    outcomes: list[Outcome] = []
    seen: set[str] = set()
    for row in rows:
        broker = by_slug.get(row.slug)
        if row.slug in seen:
            outcomes.append(Outcome(row.slug, "", row.link, "skipped", "listed twice; only the first row is used"))
            continue
        seen.add(row.slug)
        if broker is None:
            outcomes.append(Outcome(row.slug, "", row.link, "skipped", "no broker with this slug"))
            continue
        before = (broker.affiliate_ib_link or "").strip()
        if not is_https(row.link) or len(row.link) > MAX_LINK:
            outcomes.append(Outcome(row.slug, before, row.link, "skipped", "must be a full https:// link (at most 1000 characters)"))
            continue
        if before == row.link:
            outcomes.append(Outcome(row.slug, before, row.link, "unchanged"))
        elif before and not replace:
            outcomes.append(Outcome(row.slug, before, row.link, "kept", "already has a link; use --replace to change it"))
        else:
            broker.affiliate_ib_link = row.link
            broker.updated_at = utcnow()
            session.add(broker)
            outcomes.append(Outcome(row.slug, before, row.link, "replaced" if before else "set"))
    await session.commit()
    return outcomes


def template_csv(existing: dict[str, str]) -> str:
    """An empty sheet with one line per real broker; links already saved are filled in."""
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\r\n")
    writer.writerow(["slug", "name", "affiliate_ib_link"])
    for b in BROKERS:
        writer.writerow([b["slug"], b["name"], existing.get(b["slug"], "")])
    return out.getvalue()


def _short(url: str, width: int = 46) -> str:
    if not url:
        return "(none)"
    return url if len(url) <= width else url[: width - 3] + "..."


def format_report(outcomes: list[Outcome]) -> str:
    lines = [f"{'broker':<18} {'result':<10} {'link now':<48} note"]
    for o in outcomes:
        shown = o.after if o.result in {"set", "replaced", "unchanged"} else o.before
        lines.append(f"{o.slug:<18} {o.result:<10} {_short(shown):<48} {o.note}")
    return "\n".join(lines)


async def main(path: Path, replace: bool = False, template: bool = False) -> int:
    if template:
        if path.exists():
            print(f"{path.name} already exists, so it was left alone. Open it, add the links, save it, then run this again.")
            return 0
        async with session_maker()() as session:
            existing = {b.slug: (b.affiliate_ib_link or "") for b in (await session.execute(select(Broker))).scalars().all()}
        await dispose_engine()
        path.write_text(template_csv(existing), encoding="utf-8-sig", newline="")
        print(f"Created {path.resolve()}")
        print("Open it in Excel, paste each broker's referral link into the last column, save as CSV, then run this again.")
        return 0
    if not path.exists():
        print(f"Cannot find {path}. Run with --template first to create it.")
        return 1
    try:
        rows = parse_sheet(path.read_text(encoding="utf-8-sig"))
    except ValueError as exc:
        print(exc)
        return 1
    if not rows:
        print("The sheet has no links in it yet, so nothing was changed.")
        return 0
    async with session_maker()() as session:
        outcomes = await apply_links(session, rows, replace=replace)
    await dispose_engine()
    print(format_report(outcomes))
    changed = sum(o.result in {"set", "replaced"} for o in outcomes)
    problems = sum(o.result == "skipped" for o in outcomes)
    kept = sum(o.result == "kept" for o in outcomes)
    print(f"\nLinks saved: {changed}. Kept as they were: {kept}. Rows skipped: {problems}.")
    if kept:
        print("Some brokers already had a link. They were not changed. Run again with --replace if you want the sheet to win.")
    return 0


if __name__ == "__main__":
    args = sys.argv[1:]
    flags = {a for a in args if a.startswith("--")}
    unknown = flags - {"--replace", "--template"}
    if unknown:
        print(f"Unknown option(s): {' '.join(sorted(unknown))}. Use --replace or --template.")
        raise SystemExit(2)
    files = [a for a in args if not a.startswith("--")]
    target = Path(files[0]) if files else Path("referral-links.csv")
    raise SystemExit(asyncio.run(main(target, replace="--replace" in flags, template="--template" in flags)))
