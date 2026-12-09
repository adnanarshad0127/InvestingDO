from __future__ import annotations

from datetime import datetime

from sqlalchemy import Column, Text
from sqlmodel import Field, SQLModel

from app.models.base import utcnow


class NewsItem(SQLModel, table=True):
    __tablename__ = "news_items"

    id: int | None = Field(default=None, primary_key=True)
    fingerprint: str = Field(index=True, unique=True, max_length=64)  # hash of normalised title
    category: str = Field(index=True, max_length=20)  # general | forex | crypto | merger | gold | stocks
    headline: str = Field(max_length=500)
    summary: str = Field(default="", sa_column=Column(Text, nullable=False, default=""))
    url: str = Field(max_length=1000)
    source: str = Field(default="", max_length=120)
    provider: str = Field(default="", max_length=30)
    image_url: str = Field(default="", max_length=1000)
    published_at: datetime = Field(index=True)
    fetched_at: datetime = Field(default_factory=utcnow)
    # Optional sentiment (off by default).
    sentiment_score: float | None = None
    sentiment_label: str = Field(default="", max_length=20)
