import os
import subprocess
import sys
import tempfile
from pathlib import Path

from sqlalchemy import select

from app.db.seed import seed
from app.db.session import session_maker
from app.models.bonus import BonusListing
from app.models.broker import Broker

BACKEND = Path(__file__).resolve().parents[1]


async def test_seed_adds_samples_once_and_marks_them():
    async with session_maker()() as s:
        first = await seed(s)
    assert first == {"brokers_added": 3, "brokers_updated": 0, "bonuses_added": 3}
    async with session_maker()() as s:
        assert await seed(s) == {"brokers_added": 0, "brokers_updated": 0, "bonuses_added": 0}
        brokers = (await s.execute(select(Broker))).scalars().all()
        assert all(b.is_sample for b in brokers)
        assert all(b.affiliate_ib_link is None for b in brokers)
        bonuses = (await s.execute(select(BonusListing))).scalars().all()
        assert len(bonuses) == 3 and all(x.is_sample for x in bonuses)


async def test_seed_does_not_add_samples_to_a_site_with_real_brokers():
    async with session_maker()() as s:
        s.add(Broker(slug="real", name="Real Broker", website_url="https://real.example.com", is_sample=False))
        await s.commit()
    async with session_maker()() as s:
        assert (await seed(s))["brokers_added"] == 0
        assert len((await s.execute(select(Broker))).scalars().all()) == 1


async def test_force_rewrites_sample_text_but_never_owner_settings():
    async with session_maker()() as s:
        await seed(s)
        b = (await s.execute(select(Broker).where(Broker.slug == "sample-broker-a"))).scalar_one()
        b.tagline = "edited"
        b.is_partner = True
        b.is_active = False
        b.affiliate_ib_link = "https://ref.example.com/me"
        s.add(b)
        await s.commit()
    async with session_maker()() as s:
        assert (await seed(s, force=True))["brokers_updated"] == 3
        b = (await s.execute(select(Broker).where(Broker.slug == "sample-broker-a"))).scalar_one()
        assert b.tagline.startswith("A low-cost")
        assert b.is_partner is True and b.is_active is False and b.affiliate_ib_link == "https://ref.example.com/me"


async def test_force_leaves_real_brokers_alone():
    async with session_maker()() as s:
        s.add(Broker(slug="sample-broker-a", name="Now Real", website_url="https://r.example.com", is_sample=False, tagline="mine"))
        await s.commit()
    async with session_maker()() as s:
        await seed(s, force=True)
        b = (await s.execute(select(Broker).where(Broker.slug == "sample-broker-a"))).scalar_one()
        assert b.tagline == "mine" and b.name == "Now Real"


def test_migrations_build_the_same_schema_as_the_models():
    """alembic upgrade head on an empty database, then compare with the SQLModel tables."""
    with tempfile.TemporaryDirectory() as tmp:
        url = f"sqlite+aiosqlite:///{tmp}/m.db"
        env = {**os.environ, "DATABASE_URL": url}
        r = subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=BACKEND, env=env, capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
        check = (
            "import asyncio, app.models\n"
            "from alembic.autogenerate import compare_metadata\n"
            "from alembic.migration import MigrationContext\n"
            "from sqlalchemy.ext.asyncio import create_async_engine\n"
            "from sqlmodel import SQLModel\n"
            f"e = create_async_engine({url!r})\n"
            "async def run():\n"
            "    async with e.connect() as c:\n"
            "        diff = await c.run_sync(lambda sc: compare_metadata(MigrationContext.configure(sc), SQLModel.metadata))\n"
            "    print('DIFF', diff)\n"
            "asyncio.run(run())\n"
        )
        out = subprocess.run([sys.executable, "-c", check], cwd=BACKEND, env=env, capture_output=True, text=True)
        assert out.returncode == 0, out.stderr
        assert "DIFF []" in out.stdout, out.stdout
