from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import Column
from sqlmodel import Field, SQLModel

from app.models.base import JSONType, utcnow


class CachedData(SQLModel, table=True):
    """Latest snapshot of a data set, written by background jobs, read by pages."""

    __tablename__ = "cached_data"

    key: str = Field(primary_key=True, max_length=120)
    data: Any = Field(default=None, sa_column=Column(JSONType, nullable=True))
    refreshed_at: datetime = Field(default_factory=utcnow)
