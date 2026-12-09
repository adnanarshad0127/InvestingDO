from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_admin
from app.api.schemas import AdminLeadOut, AdminUserOut
from app.api.serializers import admin_lead_out, admin_user_out
from app.db.session import get_session
from app.models.lead import Lead
from app.models.user import User
from app.services.lead_export import leads_to_csv
from app.services.user_export import users_to_csv

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users", response_model=list[AdminUserOut])
async def list_users(session: AsyncSession = Depends(get_session)):
    rows = (await session.execute(select(User).order_by(User.created_at.desc()))).scalars().all()
    return [admin_user_out(u) for u in rows]


@router.get("/users.csv")
async def users_csv(session: AsyncSession = Depends(get_session)):
    rows = (await session.execute(select(User).order_by(User.created_at.desc()))).scalars().all()
    return Response(
        users_to_csv(rows),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="members-export.csv"', "Cache-Control": "no-store"},
    )


@router.get("/leads", response_model=list[AdminLeadOut])
async def list_leads(session: AsyncSession = Depends(get_session)):
    """The 500 newest agent requests. Use /leads.csv for all of them."""
    rows = (await session.execute(select(Lead).order_by(Lead.created_at.desc()).limit(500))).scalars().all()
    return [admin_lead_out(l) for l in rows]


@router.get("/leads.csv")
async def leads_csv(session: AsyncSession = Depends(get_session)):
    rows = (await session.execute(select(Lead).order_by(Lead.created_at.desc()))).scalars().all()
    return Response(
        "\ufeff" + leads_to_csv(rows),  # byte-order mark so Excel reads names correctly
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="agent-requests-export.csv"', "Cache-Control": "no-store"},
    )
