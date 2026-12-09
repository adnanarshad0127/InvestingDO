from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.core.security import JWT_ALGORITHM, JWT_ISSUER, SESSION_COOKIE, create_token, decode_token
from tests.conftest import create_user, login

PW = "correct-horse-1"


async def test_register_sets_httponly_cookie_and_me_works(client):
    r = await client.post("/api/auth/register", json={"email": "New@Example.com", "password": PW, "source": "tiktok"})
    assert r.status_code == 201
    assert r.json()["email"] == "new@example.com"
    assert r.json()["is_admin"] is False
    cookie = r.headers["set-cookie"].lower()
    assert SESSION_COOKIE in cookie and "httponly" in cookie and "samesite=lax" in cookie
    me = await client.get("/api/auth/me")
    assert me.status_code == 200 and me.json()["email"] == "new@example.com"


async def test_password_is_stored_as_argon2_hash(client):
    from sqlalchemy import select

    from app.db.session import session_maker
    from app.models.user import User

    await client.post("/api/auth/register", json={"email": "h@example.com", "password": PW})
    async with session_maker()() as s:
        u = (await s.execute(select(User))).scalar_one()
    assert u.password_hash.startswith("$argon2id$") and PW not in u.password_hash


async def test_source_is_saved_from_ref(client):
    from sqlalchemy import select

    from app.db.session import session_maker
    from app.models.user import User

    await client.post("/api/auth/register", json={"email": "s@example.com", "password": PW, "source": "ref-abc"})
    async with session_maker()() as s:
        assert (await s.execute(select(User))).scalar_one().source == "ref-abc"


async def test_register_rejects_duplicates_and_weak_passwords(client):
    assert (await client.post("/api/auth/register", json={"email": "a@example.com", "password": PW})).status_code == 201
    client.cookies.clear()
    assert (await client.post("/api/auth/register", json={"email": "A@example.com", "password": PW})).status_code == 409
    assert (await client.post("/api/auth/register", json={"email": "b@example.com", "password": "short"})).status_code == 422
    assert (await client.post("/api/auth/register", json={"email": "not-an-email", "password": PW})).status_code == 422


async def test_login_wrong_password_and_unknown_email_look_the_same(client):
    await create_user("real@example.com")
    bad_pw = await login(client, "real@example.com", "wrong-password")
    unknown = await login(client, "ghost@example.com")
    assert bad_pw.status_code == unknown.status_code == 401
    assert bad_pw.json() == unknown.json()


async def test_login_logout_cycle(client):
    await create_user("u@example.com")
    assert (await client.get("/api/auth/me")).status_code == 401
    assert (await login(client, "u@example.com")).status_code == 200
    assert (await client.get("/api/auth/me")).status_code == 200
    out = await client.post("/api/auth/logout")
    assert out.status_code == 204
    client.cookies.clear()
    assert (await client.get("/api/auth/me")).status_code == 401


async def test_session_endpoint_is_200_null_for_visitors(client):
    r = await client.get("/api/auth/session")
    assert r.status_code == 200 and r.json() is None


async def test_login_is_rate_limited(client):
    await create_user("r@example.com")
    codes = [(await login(client, "r@example.com", "nope-nope-nope")).status_code for _ in range(12)]
    assert codes[:10] == [401] * 10
    assert 429 in codes[10:]


async def test_inactive_user_cannot_log_in_or_use_old_cookie(client):
    from app.db.session import session_maker
    from app.models.user import User

    u = await create_user("off@example.com")
    assert (await login(client, "off@example.com")).status_code == 200
    async with session_maker()() as s:
        row = await s.get(User, u.id)
        row.is_active = False
        s.add(row)
        await s.commit()
    assert (await client.get("/api/auth/me")).status_code == 401
    client.cookies.clear()
    assert (await login(client, "off@example.com")).status_code == 401


async def test_forged_expired_and_wrong_issuer_tokens_are_rejected(client, settings):
    u = await create_user("t@example.com")
    secret = settings.resolved_auth_secret()
    now = datetime.now(timezone.utc)
    forged = jwt.encode({"sub": str(u.id), "iss": JWT_ISSUER, "exp": now + timedelta(days=1)}, "a-different-secret-that-is-long-enough-32b", algorithm=JWT_ALGORITHM)
    expired = jwt.encode({"sub": str(u.id), "iss": JWT_ISSUER, "exp": now - timedelta(seconds=5)}, secret, algorithm=JWT_ALGORITHM)
    wrong_iss = jwt.encode({"sub": str(u.id), "iss": "someone-else", "exp": now + timedelta(days=1)}, secret, algorithm=JWT_ALGORITHM)
    none_alg = jwt.encode({"sub": str(u.id), "iss": JWT_ISSUER}, "", algorithm="none")
    for bad in (forged, expired, wrong_iss, none_alg, "garbage"):
        assert decode_token(bad) is None
        client.cookies.clear()
        client.cookies.set(SESSION_COOKIE, bad)
        assert (await client.get("/api/auth/me")).status_code == 401
    assert decode_token(create_token(u.id)) == u.id


async def test_login_locked_api_needs_a_member(client):
    assert (await client.get("/api/correlation")).status_code == 401
    assert (await client.get("/api/sentiment")).status_code == 401


async def test_production_requires_auth_secret(monkeypatch):
    from app.core.config import Settings

    s = Settings(environment="production", auth_secret="")
    with pytest.raises(RuntimeError):
        s.resolved_auth_secret()
    assert s.secure_cookies is True
