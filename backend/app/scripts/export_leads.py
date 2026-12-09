"""python -m app.scripts.export_leads [output.csv]   Personal data: never share or commit the file."""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

from sqlalchemy import select

from app.db.session import dispose_engine, session_maker
from app.models.lead import Lead
from app.services.lead_export import leads_to_csv

async def main(out: Path) -> int:
    async with session_maker()() as session:
        leads = (await session.execute(select(Lead).order_by(Lead.created_at.desc()))).scalars().all()
    out.write_text(leads_to_csv(leads), encoding="utf-8-sig", newline="")  # utf-8-sig so Excel reads names correctly
    await dispose_engine()
    print(f"Wrote {len(leads)} lead(s) to {out.resolve()}")
    print("This file contains personal data. Do not share it or put it in git.")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main(Path(sys.argv[1]) if len(sys.argv) > 1 else Path("leads-export.csv"))))
