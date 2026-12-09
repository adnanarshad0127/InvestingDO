"""Read and write snapshots in the cached_data table."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import session_maker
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


# --- Key-only helpers (no session to pass around) ------------------------------------------------------------
# Used by the news service, which stores one snapshot per category ("news:<category>"). They open their own short
# session. Datetimes in the table are naive UTC; these hand back timezone-aware ones.


def _aware(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt


async def read_snapshot(key: str) -> tuple[Any, datetime] | None:
    """The stored payload and when it was stored (UTC, timezone-aware), however old it is. None when nothing is stored."""
    async with session_maker()() as session:
        snap = await get_snapshot(session, key)
    if snap is None:
        return None
    return snap[0], _aware(snap[1])


async def get_cached(key: str, max_age_seconds: int) -> Any | None:
    """The stored payload if it is fresher than max_age_seconds, else None."""
    snap = await read_snapshot(key)
    if snap is None:
        return None
    payload, refreshed_at = snap
    return payload if (datetime.now(timezone.utc) - refreshed_at).total_seconds() <= max_age_seconds else None


async def set_cached(key: str, payload: Any) -> None:
    """Stores a snapshot under `key`, replacing the old one."""
    async with session_maker()() as session:
        await set_snapshot(session, key, payload)
