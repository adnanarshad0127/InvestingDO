from __future__ import annotations

from datetime import date, datetime
from typing import Any

from sqlalchemy import Column, Text
from sqlmodel import Field, SQLModel

from app.models.base import JSONType, utcnow


class BonusListing(SQLModel, table=True):
    __tablename__ = "bonus_listings"

    id: int | None = Field(default=None, primary_key=True)
    external_id: str | None = Field(default=None, index=True, unique=True, max_length=120)  # scraper upserts by this
    broker_id: int | None = Field(default=None, foreign_key="brokers.id", index=True)
    broker_name: str = Field(default="", max_length=120)  # used when no broker row is linked
    bonus_type: str = Field(default="Welcome", max_length=30)  # Welcome | No-deposit | Deposit match | Cashback | Promotion
    headline: str = Field(max_length=200)
    summary: str = Field(default="", sa_column=Column(Text, nullable=False, default=""))
    terms: list[dict[str, Any]] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    source_url: str = Field(default="", max_length=1000)  # the broker's own promotion page (for checking)
    expires_on: date | None = None
    last_verified_on: date | None = None
    source: str = Field(default="manual", max_length=20)  # manual | scraper
    is_active: bool = Field(default=True, index=True)
    is_sample: bool = Field(default=False)
    sort_order: int = Field(default=100)
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
