"""Read and write snapshots in the cached_data table."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.base import utcnow
from app.models.cache import CachedData


async def get_snapshot(session: AsyncSession, key: str) -> tuple[Any, datetime] | None:
    row = await session.get(CachedData, key)
    if row is None:
        return None
    return row.data, row.refreshed_at


async def set_snapshot(session: AsyncSession, key: str, data: Any) -> None:
    row = await session.get(CachedData, key)
    now = utcnow()
    if row is None:
        session.add(CachedData(key=key, data=data, refreshed_at=now))
    else:
        row.data = data
        row.refreshed_at = now
        session.add(row)
    await session.commit()


def age_seconds(refreshed_at: datetime) -> float:
    return (utcnow() - refreshed_at).total_seconds()
