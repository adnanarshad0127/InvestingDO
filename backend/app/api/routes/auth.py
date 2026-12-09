from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user_optional, require_user
from app.api.schemas import LoginIn, RegisterIn, UserOut
from app.api.serializers import user_out
from app.core.config import get_settings
from app.core.rate_limit import enforce
from app.core.security import SESSION_COOKIE, create_token, hash_password, needs_rehash, verify_password
from app.db.session import get_session
from app.models.base import utcnow
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["auth"])

# Checked against when the email is unknown, so the response time does not reveal which emails exist.
_DUMMY_HASH = hash_password("not-a-real-password")


def _set_cookie(response: Response, user_id: int) -> None:
    s = get_settings()
    response.set_cookie(
        SESSION_COOKIE,
        create_token(user_id),
        max_age=s.session_days * 86400,
        httponly=True,
        samesite="lax",
        secure=s.secure_cookies,
        path="/",
    )


@router.post("/register", response_model=UserOut, status_code=201)
async def register(body: RegisterIn, request: Request, response: Response, session: AsyncSession = Depends(get_session)):
    enforce(request, "register", limit=8, window_seconds=3600)
    email = body.email.lower()
    exists = (await session.execute(select(func.count()).select_from(User).where(User.email == email))).scalar_one()
    if exists:
        raise HTTPException(status_code=409, detail="An account with this email already exists. Try logging in.")
    user = User(email=email, password_hash=hash_password(body.password), source=body.source.strip()[:60], last_login_at=utcnow())
    session.add(user)
    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists. Try logging in.")
    await session.refresh(user)
    _set_cookie(response, user.id or 0)
    return user_out(user)


@router.post("/login", response_model=UserOut)
async def login(body: LoginIn, request: Request, response: Response, session: AsyncSession = Depends(get_session)):
    email = body.email.lower()
    enforce(request, "login", limit=10, window_seconds=600, extra=email)
    user = (await session.execute(select(User).where(User.email == email))).scalar_one_or_none()
    ok = verify_password(body.password, user.password_hash if user else _DUMMY_HASH)
    if not user or not ok or not user.is_active:
        raise HTTPException(status_code=401, detail="Email or password is not right.")
    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
    user.last_login_at = utcnow()
    session.add(user)
    await session.commit()
    _set_cookie(response, user.id or 0)
    return user_out(user)


@router.post("/logout", status_code=204)
async def logout(response: Response) -> Response:
    response.delete_cookie(SESSION_COOKIE, path="/")
    response.status_code = 204
    return response


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(require_user)):
    return user_out(user)


@router.get("/session", response_model=UserOut | None)
async def session_info(user: User | None = Depends(get_current_user_optional)):
    """Like /me but answers 200 with null for visitors who are not logged in (used by the menu)."""
    return user_out(user) if user else None
