from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import JSON
from sqlalchemy.dialects.postgresql import JSONB

# JSONB on Postgres, plain JSON elsewhere (SQLite fallback and tests).
JSONType = JSON().with_variant(JSONB(), "postgresql")


def utcnow() -> datetime:
    """Naive UTC. Every datetime column in this project is UTC without tzinfo
    so Postgres and SQLite behave the same."""
    return datetime.now(timezone.utc).replace(tzinfo=None)
