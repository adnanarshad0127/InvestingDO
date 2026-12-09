from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel

from app.models.base import utcnow


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True, max_length=254)
    password_hash: str = Field(max_length=300)
    is_admin: bool = Field(default=False)
    is_active: bool = Field(default=True)
    source: str = Field(default="", max_length=60)  # ?ref= / ?utm_source= at sign-up
    created_at: datetime = Field(default_factory=utcnow)
    last_login_at: datetime | None = None
