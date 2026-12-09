from __future__ import annotations

from datetime import date, datetime
from typing import Any

from sqlalchemy import Column, Text
from sqlmodel import Field, SQLModel

from app.models.base import JSONType, utcnow


class Broker(SQLModel, table=True):
    __tablename__ = "brokers"

    id: int | None = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True, max_length=80)
    name: str = Field(max_length=120)

    # Links. The referral link is private to the admin; public pages only ever
    # see /go/<slug>, never this value.
    website_url: str = Field(default="", max_length=500)
    affiliate_ib_link: str | None = Field(default=None, max_length=1000)
    logo_path: str = Field(default="", max_length=300)

    # Flags
    is_active: bool = Field(default=True, index=True)
    is_partner: bool = Field(default=False, index=True)
    is_sample: bool = Field(default=False)
    sort_order: int = Field(default=100)

    # Headline facts (shown on cards and in the comparison table)
    rating: float | None = None
    tagline: str = Field(default="", max_length=240)
    founded_year: int | None = None
    headquarters: str = Field(default="", max_length=120)
    regulators: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    min_deposit_usd: float | None = None
    max_leverage: str = Field(default="", max_length=60)
    spread_eurusd_pips: float | None = None
    commission: str = Field(default="", max_length=200)
    deposit_fee: str = Field(default="", max_length=200)
    withdrawal_fee: str = Field(default="", max_length=200)
    inactivity_fee: str = Field(default="", max_length=200)
    withdrawal_speed: str = Field(default="", max_length=200)
    welcome_bonus: str = Field(default="", max_length=200)
    platforms: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    instruments: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    deposit_methods: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))

    # Review text
    summary: str = Field(default="", sa_column=Column(Text, nullable=False, default=""))
    verdict: str = Field(default="", sa_column=Column(Text, nullable=False, default=""))
    pros: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    cons: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    red_flags: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    faq: list[dict[str, Any]] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    reviewer_name: str = Field(default="", max_length=120)
    reviewed_on: date | None = None

    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)


class BrokerClick(SQLModel, table=True):
    """One counted click on an Apply button. No personal data is stored."""

    __tablename__ = "broker_clicks"

    id: int | None = Field(default=None, primary_key=True)
    broker_id: int = Field(foreign_key="brokers.id", index=True)
    source: str = Field(default="", max_length=40)
    clicked_at: datetime = Field(default_factory=utcnow, index=True)
