from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes.bonuses import require_scraper_key
from app.api.schemas import _z
from app.db.session import get_session
from app.models.base import utcnow
from app.models.trustpilot import TrustpilotProfile, TrustpilotReview

router = APIRouter(prefix="/trustpilot", tags=["trustpilot"])


class ReviewIn(BaseModel):
    external_id: str = Field(min_length=1, max_length=120)
    rating: int | None = Field(default=None, ge=1, le=5)
    title: str = Field(default="", max_length=300)
    body: str = Field(default="", max_length=4000)
    reviewed_at: datetime | None = None


class ProfileSyncIn(BaseModel):
    domain: str = Field(min_length=3, max_length=200)
    display_name: str = Field(default="", max_length=200)
    trust_score: float | None = Field(default=None, ge=0, le=5)
    review_count: int | None = Field(default=None, ge=0)
    profile_url: str = Field(default="", max_length=500)
    reviews: list[ReviewIn] = Field(default_factory=list, max_length=100)


@router.get("/{domain}")
async def get_profile(domain: str, session: AsyncSession = Depends(get_session)) -> dict:
    profile = (await session.execute(select(TrustpilotProfile).where(TrustpilotProfile.domain == domain.lower()))).scalar_one_or_none()
    if profile is None:
        raise HTTPException(status_code=404, detail="No Trustpilot data for this domain yet.")
    reviews = (
        await session.execute(
            select(TrustpilotReview).where(TrustpilotReview.profile_id == profile.id).order_by(TrustpilotReview.reviewed_at.desc()).limit(20)
        )
    ).scalars().all()
    return {
        "domain": profile.domain,
        "display_name": profile.display_name,
        "trust_score": profile.trust_score,
        "review_count": profile.review_count,
        "profile_url": profile.profile_url,
        "fetched_at": _z(profile.fetched_at),
        "reviews": [
            {"rating": r.rating, "title": r.title, "body": r.body, "reviewed_at": _z(r.reviewed_at)} for r in reviews
        ],
    }


@router.post("/sync", dependencies=[Depends(require_scraper_key)])
async def sync_profile(body: ProfileSyncIn, session: AsyncSession = Depends(get_session)) -> dict:
    domain = body.domain.lower()
    profile = (await session.execute(select(TrustpilotProfile).where(TrustpilotProfile.domain == domain))).scalar_one_or_none()
    if profile is None:
        profile = TrustpilotProfile(domain=domain)
    profile.display_name = body.display_name
    profile.trust_score = body.trust_score
    profile.review_count = body.review_count
    profile.profile_url = body.profile_url
    profile.fetched_at = utcnow()
    session.add(profile)
    await session.commit()
    await session.refresh(profile)
    added = 0
    for item in body.reviews:
        existing = (
            await session.execute(
                select(TrustpilotReview.id).where(TrustpilotReview.profile_id == profile.id, TrustpilotReview.external_id == item.external_id)
            )
        ).first()
        if existing:
            continue
        session.add(TrustpilotReview(profile_id=profile.id, **item.model_dump()))
        added += 1
    await session.commit()
    return {"domain": domain, "reviews_added": added}
