"""Request and response shapes. The public broker shape never includes the referral link."""
from __future__ import annotations

import re
from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.services.broker_links import is_http, is_https

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def _z(dt: datetime | None) -> str | None:
    return dt.isoformat(timespec="seconds") + "Z" if dt else None


# ------------------------------------------------------------------ brokers
class FaqItem(BaseModel):
    question: str = Field(min_length=1, max_length=300)
    answer: str = Field(min_length=1, max_length=2000)


def _clean_list(values: list[str], max_items: int = 40, max_len: int = 200) -> list[str]:
    out = []
    for v in values:
        v = (v or "").strip()
        if v:
            out.append(v[:max_len])
    return out[:max_items]


class BrokerIn(BaseModel):
    """Everything an admin can edit. Used for create (POST) and replace (PUT)."""

    slug: str = Field(min_length=2, max_length=80)
    name: str = Field(min_length=1, max_length=120)
    website_url: str = Field(default="", max_length=500)
    affiliate_ib_link: str | None = Field(default=None, max_length=1000)
    logo_path: str = Field(default="", max_length=300)
    is_active: bool = True
    is_partner: bool = False
    is_sample: bool = False
    sort_order: int = Field(default=100, ge=0, le=100000)
    rating: float | None = Field(default=None, ge=0, le=5)
    tagline: str = Field(default="", max_length=240)
    founded_year: int | None = Field(default=None, ge=1800, le=2100)
    headquarters: str = Field(default="", max_length=120)
    regulators: list[str] = Field(default_factory=list)
    min_deposit_usd: float | None = Field(default=None, ge=0)
    max_leverage: str = Field(default="", max_length=60)
    spread_eurusd_pips: float | None = Field(default=None, ge=0)
    commission: str = Field(default="", max_length=200)
    deposit_fee: str = Field(default="", max_length=200)
    withdrawal_fee: str = Field(default="", max_length=200)
    inactivity_fee: str = Field(default="", max_length=200)
    withdrawal_speed: str = Field(default="", max_length=200)
    welcome_bonus: str = Field(default="", max_length=200)
    platforms: list[str] = Field(default_factory=list)
    instruments: list[str] = Field(default_factory=list)
    deposit_methods: list[str] = Field(default_factory=list)
    summary: str = Field(default="", max_length=6000)
    verdict: str = Field(default="", max_length=4000)
    pros: list[str] = Field(default_factory=list)
    cons: list[str] = Field(default_factory=list)
    red_flags: list[str] = Field(default_factory=list)
    faq: list[FaqItem] = Field(default_factory=list)
    reviewer_name: str = Field(default="", max_length=120)
    reviewed_on: date | None = None

    @field_validator("slug")
    @classmethod
    def _slug(cls, v: str) -> str:
        v = v.strip().lower()
        if not SLUG_RE.match(v):
            raise ValueError("Use lowercase letters, numbers and single hyphens only.")
        return v

    @field_validator("website_url")
    @classmethod
    def _website(cls, v: str) -> str:
        v = v.strip()
        if v and not is_http(v):
            raise ValueError("The website address must start with https:// (or http://).")
        return v

    @field_validator("affiliate_ib_link")
    @classmethod
    def _affiliate(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        if not v:
            return None
        if not is_https(v):
            raise ValueError("The referral link must start with https://")
        return v

    @field_validator("logo_path")
    @classmethod
    def _logo(cls, v: str) -> str:
        v = v.strip()
        if v and not (v.startswith("/images/") and ".." not in v and " " not in v):
            raise ValueError("Logo path must look like /images/brokers/<file>.")
        return v

    @field_validator("regulators", "platforms", "instruments", "deposit_methods", "pros", "cons", "red_flags")
    @classmethod
    def _lists(cls, v: list[str]) -> list[str]:
        return _clean_list(v)


class BrokerPatch(BaseModel):
    """Partial update. Only fields that are sent change."""

    model_config = ConfigDict(extra="forbid")
    # Re-use the validators by declaring the same optional fields we need for quick actions.
    is_active: bool | None = None
    is_partner: bool | None = None
    affiliate_ib_link: str | None = None
    sort_order: int | None = Field(default=None, ge=0, le=100000)
    rating: float | None = Field(default=None, ge=0, le=5)

    @field_validator("affiliate_ib_link")
    @classmethod
    def _affiliate(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        if not v:
            return ""
        if not is_https(v):
            raise ValueError("The referral link must start with https://")
        return v


class BrokerOut(BaseModel):
    id: int
    slug: str
    name: str
    website_url: str
    logo_path: str
    is_partner: bool
    is_sample: bool
    rating: float | None
    tagline: str
    founded_year: int | None
    headquarters: str
    regulators: list[str]
    min_deposit_usd: float | None
    max_leverage: str
    spread_eurusd_pips: float | None
    commission: str
    deposit_fee: str
    withdrawal_fee: str
    inactivity_fee: str
    withdrawal_speed: str
    welcome_bonus: str
    platforms: list[str]
    instruments: list[str]
    deposit_methods: list[str]
    summary: str
    verdict: str
    pros: list[str]
    cons: list[str]
    red_flags: list[str]
    faq: list[dict[str, Any]]
    reviewer_name: str
    reviewed_on: date | None
    updated_at: str | None
    # True when /go/<slug> has somewhere to send the visitor (never reveals the link itself).
    apply_available: bool = False


class ClickStats(BaseModel):
    today: int = 0
    days_7: int = 0
    days_30: int = 0
    total: int = 0


class AdminBrokerOut(BrokerOut):
    affiliate_ib_link: str | None
    is_active: bool
    sort_order: int
    has_referral_link: bool
    clicks: ClickStats


# ------------------------------------------------------------------ auth
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    source: str = Field(default="", max_length=60)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    id: int
    email: str
    is_admin: bool
    created_at: str | None


class AdminLeadOut(BaseModel):
    id: int
    created_at: str | None
    name: str
    phone: str
    whatsapp: str
    telegram: str
    email: str
    country: str
    date_of_birth: date | None
    gender: str
    interests: list[str]
    preferred_contact: str
    message: str
    source: str
    consent: bool
    sent_to_sheet: bool


class AdminUserOut(UserOut):
    is_active: bool
    source: str
    last_login_at: str | None


# ------------------------------------------------------------------ leads
INTERESTS = ["forex", "indices", "stocks", "commodities", "crypto", "learning", "bonuses"]
CONTACT_METHODS = ["whatsapp", "telegram", "phone", "email"]
GENDERS = ["male", "female", "other", "prefer_not_to_say"]


class LeadIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(default="", max_length=40)
    whatsapp: str = Field(default="", max_length=40)
    telegram: str = Field(default="", max_length=60)
    email: str = Field(default="", max_length=254)
    country: str = Field(default="", max_length=80)
    date_of_birth: date | None = None
    gender: str = Field(default="", max_length=20)
    interests: list[str] = Field(default_factory=list)
    preferred_contact: str = Field(default="", max_length=20)
    message: str = Field(default="", max_length=1000)
    confirm_18: bool = False
    consent: bool = False
    source: str = Field(default="", max_length=60)
    # Honeypot: real visitors never see or fill this.
    website: str = Field(default="", max_length=200)

    @field_validator("name", "country", "message", "telegram", "email", "phone", "whatsapp", "source")
    @classmethod
    def _strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("phone", "whatsapp")
    @classmethod
    def _phone(cls, v: str) -> str:
        if not v:
            return v
        if not re.fullmatch(r"\+?[0-9 ()\-]{6,25}", v):
            raise ValueError("Enter the number with digits only (you can start with +).")
        return v

    @field_validator("telegram")
    @classmethod
    def _telegram(cls, v: str) -> str:
        v = v.lstrip("@")
        if v and not re.fullmatch(r"[A-Za-z0-9_]{3,40}", v):
            raise ValueError("Telegram usernames use letters, numbers and underscores.")
        return v

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        if v and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]{2,}", v):
            raise ValueError("That email address does not look right.")
        return v.lower()

    @field_validator("gender")
    @classmethod
    def _gender(cls, v: str) -> str:
        if v and v not in GENDERS:
            raise ValueError("Unknown option.")
        return v

    @field_validator("preferred_contact")
    @classmethod
    def _pref(cls, v: str) -> str:
        if v and v not in CONTACT_METHODS:
            raise ValueError("Unknown contact method.")
        return v

    @field_validator("interests")
    @classmethod
    def _interests(cls, v: list[str]) -> list[str]:
        return [i for i in dict.fromkeys(v) if i in INTERESTS]

    @model_validator(mode="after")
    def _rules(self) -> "LeadIn":
        if not (self.phone or self.whatsapp or self.telegram or self.email):
            raise ValueError("Give at least one way to reach you: phone, WhatsApp, Telegram or email.")
        if not self.confirm_18:
            raise ValueError("You must confirm that you are 18 or older.")
        if not self.consent:
            raise ValueError("Please agree to be contacted so an agent can reply.")
        if self.date_of_birth:
            today = date.today()
            if self.date_of_birth > today or self.date_of_birth.year < 1900:
                raise ValueError("That date of birth does not look right.")
            age = today.year - self.date_of_birth.year - (
                (today.month, today.day) < (self.date_of_birth.month, self.date_of_birth.day)
            )
            if age < 18:
                raise ValueError("You must be 18 or older.")
        return self


# ------------------------------------------------------------------ bonuses
class BonusTerm(BaseModel):
    label: str = Field(min_length=1, max_length=80)
    value: str = Field(min_length=1, max_length=200)


BONUS_TYPES = ["Welcome", "No-deposit", "Deposit match", "Cashback", "Promotion"]


class BonusIn(BaseModel):
    broker_id: int | None = None
    broker_name: str = Field(default="", max_length=120)
    bonus_type: str = "Welcome"
    headline: str = Field(min_length=1, max_length=200)
    summary: str = Field(default="", max_length=2000)
    terms: list[BonusTerm] = Field(default_factory=list)
    source_url: str = Field(default="", max_length=1000)
    expires_on: date | None = None
    last_verified_on: date | None = None
    is_active: bool = True
    is_sample: bool = False
    sort_order: int = Field(default=100, ge=0, le=100000)

    @field_validator("bonus_type")
    @classmethod
    def _type(cls, v: str) -> str:
        if v not in BONUS_TYPES:
            raise ValueError(f"Type must be one of: {', '.join(BONUS_TYPES)}.")
        return v

    @field_validator("source_url")
    @classmethod
    def _url(cls, v: str) -> str:
        v = v.strip()
        if v and not is_http(v):
            raise ValueError("The address must start with https://")
        return v

    @model_validator(mode="after")
    def _needs_broker(self) -> "BonusIn":
        if self.broker_id is None and not self.broker_name.strip():
            raise ValueError("Choose a broker or type the broker's name.")
        return self


class BonusSyncItem(BonusIn):
    external_id: str = Field(min_length=1, max_length=120)


class BonusSyncIn(BaseModel):
    items: list[BonusSyncItem] = Field(max_length=500)
