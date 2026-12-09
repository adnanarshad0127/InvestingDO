from __future__ import annotations

from datetime import datetime

from sqlalchemy import Column, Text
from sqlmodel import Field, SQLModel

from app.models.base import utcnow


class TrustpilotProfile(SQLModel, table=True):
    __tablename__ = "trustpilot_profiles"

    id: int | None = Field(default=None, primary_key=True)
    domain: str = Field(index=True, unique=True, max_length=200)
    display_name: str = Field(default="", max_length=200)
    trust_score: float | None = None
    review_count: int | None = None
    profile_url: str = Field(default="", max_length=500)
    fetched_at: datetime = Field(default_factory=utcnow)


class TrustpilotReview(SQLModel, table=True):
    __tablename__ = "trustpilot_reviews"

    id: int | None = Field(default=None, primary_key=True)
    profile_id: int = Field(foreign_key="trustpilot_profiles.id", index=True)
    external_id: str = Field(index=True, max_length=120)
    rating: int | None = None
    title: str = Field(default="", max_length=300)
    body: str = Field(default="", sa_column=Column(Text, nullable=False, default=""))
    reviewed_at: datetime | None = None
    fetched_at: datetime = Field(default_factory=utcnow)
