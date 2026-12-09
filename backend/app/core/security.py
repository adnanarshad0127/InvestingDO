"""Passwords (argon2id) and login tokens (signed JWT in an httpOnly cookie).

WARNING: SESSION_COOKIE and JWT_ISSUER must match the frontend
(`frontend/src/config/access.ts`). Renaming either signs every member out.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.core.config import get_settings

SESSION_COOKIE = "site_session"
JWT_ISSUER = "broker-site"
JWT_ALGORITHM = "HS256"

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def needs_rehash(password_hash: str) -> bool:
    try:
        return _hasher.check_needs_rehash(password_hash)
    except InvalidHashError:
        return False


def create_token(user_id: int) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iss": JWT_ISSUER,
        "iat": now,
        "exp": now + timedelta(days=settings.session_days),
    }
    return jwt.encode(payload, settings.resolved_auth_secret(), algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> int | None:
    """Return the user id inside a valid token, otherwise None."""
    try:
        data = jwt.decode(
            token,
            get_settings().resolved_auth_secret(),
            algorithms=[JWT_ALGORITHM],
            issuer=JWT_ISSUER,
            options={"require": ["exp", "iss", "sub"]},
        )
        return int(data["sub"])
    except (jwt.PyJWTError, ValueError, KeyError):
        return None
