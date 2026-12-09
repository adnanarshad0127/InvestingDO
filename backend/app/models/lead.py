from __future__ import annotations

from datetime import date, datetime
from typing import Any

from sqlalchemy import Column, Text
from sqlmodel import Field, SQLModel

from app.models.base import JSONType, utcnow


class Lead(SQLModel, table=True):
    """Personal data. There is deliberately no public endpoint that reads this table."""

    __tablename__ = "leads"

    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=120)
    phone: str = Field(default="", max_length=40)
    whatsapp: str = Field(default="", max_length=40)
    telegram: str = Field(default="", max_length=60)
    email: str = Field(default="", max_length=254)
    country: str = Field(default="", max_length=80)
    date_of_birth: date | None = None
    gender: str = Field(default="", max_length=20)
    interests: list[str] = Field(default_factory=list, sa_column=Column(JSONType, nullable=False))
    preferred_contact: str = Field(default="", max_length=20)
    message: str = Field(default="", sa_column=Column(Text, nullable=False, default=""))
    consent: bool = Field(default=False)
    source: str = Field(default="", max_length=60)
    created_at: datetime = Field(default_factory=utcnow, index=True)
    sheet_synced_at: datetime | None = None

    def sheet_payload(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "created_at": self.created_at.isoformat(timespec="seconds") + "Z",
            "name": self.name,
            "phone": self.phone,
            "whatsapp": self.whatsapp,
            "telegram": self.telegram,
            "email": self.email,
            "country": self.country,
            "date_of_birth": self.date_of_birth.isoformat() if self.date_of_birth else "",
            "gender": self.gender,
            "interests": ", ".join(self.interests or []),
            "preferred_contact": self.preferred_contact,
            "message": self.message,
            "source": self.source,
        }
