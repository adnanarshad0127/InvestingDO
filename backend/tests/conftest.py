"""Test setup. Tests NEVER touch your real data: they use a throw-away database.

By default that is a temporary SQLite file. Set TEST_DATABASE_URL to a *separate* Postgres
database (for example postgresql+asyncpg://site:site_dev_password@127.0.0.1:5432/site_test) to run the
same tests against Postgres. The settings below must be set before the app is imported.
"""
from __future__ import annotations

import os
import tempfile
from pathlib import Path

_TMP = Path(tempfile.mkdtemp(prefix="site-tests-"))
os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL") or f"sqlite+aiosqlite:///{_TMP / 'test.db'}"
os.environ["ENVIRONMENT"] = "development"
os.environ["AUTH_SECRET"] = "test-secret-" + "x" * 40
os.environ["MARKET_DATA_ENABLED"] = "false"
os.environ["SCRAPER_API_KEY"] = "test-scraper-key"
for _name in (
    "FINNHUB_API_KEY", "NEWSDATA_API_KEY", "MARKET_DATA_API_KEY", "ANTHROPIC_API_KEY",
    "LEADS_SHEET_WEBHOOK_URL", "LEADS_SHEET_SECRET",
):
    os.environ[_name] = ""
os.environ["SENTIMENT_ENABLED"] = "false"

import httpx  # noqa: E402
import pytest  # noqa: E402
import pytest_asyncio  # noqa: E402
from httpx import ASGITransport  # noqa: E402
from sqlmodel import SQLModel  # noqa: E402

import app.models  # noqa: E402,F401
from app.core.config import get_settings  # noqa: E402
from app.core.rate_limit import limiter  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.db.session import dispose_engine, get_engine, session_maker  # noqa: E402
from app.main import app  # noqa: E402
from app.models.user import User  # noqa: E402


@pytest_asyncio.fixture(autouse=True)
async def database():
    """A clean set of tables for every test."""
    await dispose_engine()
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.drop_all)
        await conn.run_sync(SQLModel.metadata.create_all)
    limiter.reset()
    yield
    await dispose_engine()


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test", headers={"User-Agent": "Mozilla/5.0 TestBrowser"}) as c:
        yield c


@pytest.fixture
def settings():
    return get_settings()


async def create_user(email: str, password: str = "correct-horse-1", admin: bool = False, active: bool = True) -> User:
    async with session_maker()() as s:
        u = User(email=email, password_hash=hash_password(password), is_admin=admin, is_active=active)
        s.add(u)
        await s.commit()
        await s.refresh(u)
        return u


async def login(client: httpx.AsyncClient, email: str, password: str = "correct-horse-1") -> httpx.Response:
    return await client.post("/api/auth/login", json={"email": email, "password": password})


@pytest_asyncio.fixture
async def member(client):
    await create_user("member@example.com")
    r = await login(client, "member@example.com")
    assert r.status_code == 200
    return client


@pytest_asyncio.fixture
async def admin(client):
    await create_user("boss@example.com", admin=True)
    r = await login(client, "boss@example.com")
    assert r.status_code == 200
    return client


@pytest.fixture
def valid_broker() -> dict:
    return {
        "slug": "test-broker",
        "name": "Test Broker",
        "website_url": "https://broker.example.com",
        "affiliate_ib_link": "https://broker.example.com/?ref=abc",
        "is_partner": False,
        "tagline": "Just a test.",
        "regulators": ["Test Regulator"],
        "min_deposit_usd": 100,
        "faq": [{"question": "Q?", "answer": "A."}],
    }
