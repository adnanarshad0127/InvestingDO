"""All settings live here. Values come from environment variables or backend/.env.

Variable *names* are listed in .env.example. Never put a real key in code.
"""
from __future__ import annotations

import secrets
from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
AUTH_SECRET_FILE = BACKEND_DIR / ".auth_secret"

DEFAULT_DB = "postgresql+asyncpg://site:site_dev_password@127.0.0.1:5432/site"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        # "NAME=" with nothing after it means "not set": use the default instead of failing to read "" as a number or switch.
        env_ignore_empty=True,
    )

    # Database --------------------------------------------------------------
    database_url: str = DEFAULT_DB

    # Environment / login system ------------------------------------------
    environment: str = "development"
    auth_secret: str = ""
    session_days: int = 7
    cookie_secure: bool | None = None  # None = auto (True in production)

    # Web server --------------------------------------------------------------
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    backend_port: int = 8000

    # Market data and news ----------------------------------------------------
    market_data_enabled: bool = True
    finnhub_api_key: str = ""
    newsdata_api_key: str = ""
    market_data_provider: str = "twelvedata"
    market_data_api_key: str = ""
    stock_quote_provider: str = "auto"  # auto | finnhub | yahoo
    market_refresh_minutes: int = 5
    news_refresh_minutes: int = 30
    newsdata_refresh_minutes: int = 60
    forex_poll_minutes: int = 15
    finnhub_calls_per_minute: int = 50
    news_enrich_images: bool = True
    news_min_with_images: int = 6
    finnhub_base_url: str = "https://finnhub.io/api/v1"
    newsdata_base_url: str = "https://newsdata.io/api/1"

    # Optional news sentiment (off by default; costs real credits when on) ------
    anthropic_api_key: str = ""
    anthropic_model: str = "claude-haiku-5-5"
    sentiment_enabled: bool = False

    # Reserved, unused ------------------------------------------------------
    voyage_api_key: str = ""

    # External scraper (bonuses / Trustpilot) ---------------------------------
    scraper_api_key: str = ""

    # Leads -> Google Sheet (both empty = off) -------------------------------
    leads_sheet_webhook_url: str = ""
    leads_sheet_secret: str = ""

    @field_validator("database_url")
    @classmethod
    def _normalise_db(cls, v: str) -> str:
        v = v.strip()
        if v.startswith("postgres://"):
            v = "postgresql+asyncpg://" + v[len("postgres://"):]
        elif v.startswith("postgresql://"):
            v = "postgresql+asyncpg://" + v[len("postgresql://"):]
        # Windows resolves "localhost" to IPv6 first and then fails; use IPv4.
        return v.replace("@localhost:", "@127.0.0.1:")

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"

    @property
    def secure_cookies(self) -> bool:
        return self.is_production if self.cookie_secure is None else self.cookie_secure

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_sqlite(self) -> bool:
        return self.database_url.startswith("sqlite")

    @property
    def leads_sheet_enabled(self) -> bool:
        return bool(self.leads_sheet_webhook_url and self.leads_sheet_secret)

    def resolved_auth_secret(self) -> str:
        """Production must set AUTH_SECRET. In development one is generated once
        and kept in backend/.auth_secret (git-ignored); this code never prints it."""
        if self.auth_secret:
            return self.auth_secret
        if self.is_production:
            raise RuntimeError("AUTH_SECRET must be set when ENVIRONMENT=production.")
        if AUTH_SECRET_FILE.exists():
            existing = AUTH_SECRET_FILE.read_text(encoding="utf-8").strip()
            if existing:
                return existing
        value = secrets.token_urlsafe(48)
        AUTH_SECRET_FILE.write_text(value, encoding="utf-8")
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
