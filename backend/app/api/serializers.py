from __future__ import annotations

from app.api.schemas import AdminBrokerOut, AdminLeadOut, AdminUserOut, BrokerOut, ClickStats, UserOut, _z
from app.models.broker import Broker
from app.models.lead import Lead
from app.services.broker_links import redirect_target
from app.models.user import User


def broker_out(b: Broker) -> BrokerOut:
    return BrokerOut(
        id=b.id or 0,
        slug=b.slug,
        name=b.name,
        website_url=b.website_url,
        logo_path=b.logo_path,
        is_partner=b.is_partner,
        is_sample=b.is_sample,
        rating=b.rating,
        tagline=b.tagline,
        founded_year=b.founded_year,
        headquarters=b.headquarters,
        regulators=list(b.regulators or []),
        min_deposit_usd=b.min_deposit_usd,
        max_leverage=b.max_leverage,
        spread_eurusd_pips=b.spread_eurusd_pips,
        commission=b.commission,
        deposit_fee=b.deposit_fee,
        withdrawal_fee=b.withdrawal_fee,
        inactivity_fee=b.inactivity_fee,
        withdrawal_speed=b.withdrawal_speed,
        welcome_bonus=b.welcome_bonus,
        platforms=list(b.platforms or []),
        instruments=list(b.instruments or []),
        deposit_methods=list(b.deposit_methods or []),
        summary=b.summary,
        verdict=b.verdict,
        pros=list(b.pros or []),
        cons=list(b.cons or []),
        red_flags=list(b.red_flags or []),
        faq=list(b.faq or []),
        reviewer_name=b.reviewer_name,
        reviewed_on=b.reviewed_on,
        updated_at=_z(b.updated_at),
        apply_available=redirect_target(b) is not None,
    )


def admin_broker_out(b: Broker, clicks: ClickStats | None = None) -> AdminBrokerOut:
    base = broker_out(b).model_dump()
    return AdminBrokerOut(
        **base,
        affiliate_ib_link=b.affiliate_ib_link,
        is_active=b.is_active,
        sort_order=b.sort_order,
        has_referral_link=bool(b.affiliate_ib_link),
        clicks=clicks or ClickStats(),
    )


def user_out(u: User) -> UserOut:
    return UserOut(id=u.id or 0, email=u.email, is_admin=u.is_admin, created_at=_z(u.created_at))


def admin_lead_out(l: Lead) -> AdminLeadOut:
    return AdminLeadOut(
        id=l.id or 0,
        created_at=_z(l.created_at),
        name=l.name,
        phone=l.phone,
        whatsapp=l.whatsapp,
        telegram=l.telegram,
        email=l.email,
        country=l.country,
        date_of_birth=l.date_of_birth,
        gender=l.gender,
        interests=list(l.interests or []),
        preferred_contact=l.preferred_contact,
        message=l.message,
        source=l.source,
        consent=l.consent,
        sent_to_sheet=l.sheet_synced_at is not None,
    )


def admin_user_out(u: User) -> AdminUserOut:
    return AdminUserOut(
        id=u.id or 0,
        email=u.email,
        is_admin=u.is_admin,
        created_at=_z(u.created_at),
        is_active=u.is_active,
        source=u.source,
        last_login_at=_z(u.last_login_at),
    )
