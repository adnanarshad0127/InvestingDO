"""Fetch headlines from the providers, remove duplicates, add pictures, store and serve them."""
from __future__ import annotations

import hashlib
import ipaddress
import logging
import re
import socket
from datetime import datetime, timedelta, timezone
from html import unescape
from urllib.parse import urljoin, urlparse

import httpx
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import session_maker
from app.models.base import utcnow
from app.models.news import NewsItem
from app.services import cache_service
from app.services.market.clients import Providers, iso_utc

log = logging.getLogger(__name__)

KEEP_DAYS = 8  # "about a week of backlog"
FINNHUB_CATEGORIES = ["general", "forex", "crypto", "merger"]
NEWSDATA_QUERIES = {"gold": "gold price OR gold market", "stocks": "stock market"}
KEY_NEWS_STATUS = "news:status"

_OG_RE = re.compile(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', re.IGNORECASE)
_OG_RE2 = re.compile(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']', re.IGNORECASE)


def fingerprint(title: str) -> str:
    norm = re.sub(r"[^a-z0-9]+", " ", title.lower()).strip()
    return hashlib.sha1(norm.encode("utf-8")).hexdigest()


def _clean(text: str | None, limit: int) -> str:
    text = re.sub(r"<[^>]+>", " ", unescape(text or ""))
    return re.sub(r"\s+", " ", text).strip()[:limit]


def _safe_url(url: str) -> bool:
    """Only http(s) links with a public host are fetched or stored."""
    try:
        p = urlparse(url)
    except ValueError:
        return False
    return p.scheme in ("http", "https") and bool(p.hostname)


def _public_host(host: str) -> bool:
    try:
        infos = socket.getaddrinfo(host, None)
    except OSError:
        return False
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            return False
    return True


def normalise_finnhub(item: dict, category: str) -> dict | None:
    title = _clean(item.get("headline"), 500)
    url = item.get("url") or ""
    ts = item.get("datetime")
    if not title or not _safe_url(url) or not ts:
        return None
    return {
        "category": category,
        "headline": title,
        "summary": _clean(item.get("summary"), 600),
        "url": url,
        "source": _clean(item.get("source"), 120),
        "provider": "finnhub",
        "image_url": item.get("image") if _safe_url(item.get("image") or "") else "",
        "published_at": datetime.fromtimestamp(int(ts), tz=timezone.utc).replace(tzinfo=None),
    }


def normalise_newsdata(item: dict, category: str) -> dict | None:
    title = _clean(item.get("title"), 500)
    url = item.get("link") or ""
    if not title or not _safe_url(url):
        return None
    try:
        published = datetime.strptime(item.get("pubDate", ""), "%Y-%m-%d %H:%M:%S")  # UTC per NewsData
    except ValueError:
        published = utcnow()
    img = item.get("image_url") or ""
    return {
        "category": category,
        "headline": title,
        "summary": _clean(item.get("description"), 600),
        "url": url,
        "source": _clean(item.get("source_name") or item.get("source_id"), 120),
        "provider": "newsdata",
        "image_url": img if _safe_url(img) else "",
        "published_at": published,
    }


async def find_image(http: httpx.AsyncClient, url: str) -> str:
    """Read the article page's og:image. Small, time-limited, public hosts only."""
    host = urlparse(url).hostname or ""
    if not _public_host(host):
        return ""
    try:
        async with http.stream("GET", url, timeout=6, headers={"Accept": "text/html"}) as r:
            if r.status_code >= 400 or "html" not in r.headers.get("content-type", ""):
                return ""
            body = b""
            async for chunk in r.aiter_bytes():
                body += chunk
                if len(body) > 250_000:
                    break
    except (httpx.HTTPError, ValueError):
        return ""
    html = body.decode("utf-8", errors="ignore")
    m = _OG_RE.search(html) or _OG_RE2.search(html)
    if not m:
        return ""
    img = urljoin(url, unescape(m.group(1)))
    return img if _safe_url(img) else ""


async def store(session: AsyncSession, items: list[dict]) -> int:
    """Insert unseen headlines; return how many were new."""
    added = 0
    for it in items:
        fp = fingerprint(it["headline"])
        exists = (await session.execute(select(NewsItem.id).where(NewsItem.fingerprint == fp))).first()
        if exists:
            continue
        session.add(NewsItem(fingerprint=fp, **it))
        added += 1
    await session.commit()
    cutoff = utcnow() - timedelta(days=KEEP_DAYS)
    await session.execute(delete(NewsItem).where(NewsItem.published_at < cutoff))
    await session.commit()
    return added


async def enrich_images(session: AsyncSession, providers: Providers, minimum: int) -> int:
    """If fewer than `minimum` recent articles have a picture, look up a few more."""
    have = (await session.execute(select(func.count()).select_from(NewsItem).where(NewsItem.image_url != ""))).scalar_one()
    if have >= minimum:
        return 0
    rows = (
        await session.execute(select(NewsItem).where(NewsItem.image_url == "").order_by(NewsItem.published_at.desc()).limit(25))
    ).scalars().all()
    found = 0
    for row in rows:
        if have + found >= minimum:
            break
        img = await find_image(providers.http, row.url)
        if img:
            row.image_url = img
            session.add(row)
            found += 1
    await session.commit()
    return found


async def refresh_finnhub_news(providers: Providers) -> int:
    if not providers.finnhub:
        return 0
    items: list[dict] = []
    for cat in FINNHUB_CATEGORIES:
        for raw in (await providers.finnhub.news(cat))[:40]:
            n = normalise_finnhub(raw, cat)
            if n:
                items.append(n)
    async with session_maker()() as session:
        added = await store(session, items)
        if providers.settings.news_enrich_images:
            await enrich_images(session, providers, providers.settings.news_min_with_images)
        await cache_service.set_snapshot(session, KEY_NEWS_STATUS, await _status_payload(session, providers, "finnhub"))
    return added


async def refresh_newsdata_news(providers: Providers) -> int:
    if not providers.newsdata:
        return 0
    items: list[dict] = []
    for cat, query in NEWSDATA_QUERIES.items():
        for raw in (await providers.newsdata.latest(query))[:30]:
            n = normalise_newsdata(raw, cat)
            if n:
                items.append(n)
    async with session_maker()() as session:
        added = await store(session, items)
        await cache_service.set_snapshot(session, KEY_NEWS_STATUS, await _status_payload(session, providers, "newsdata"))
    return added


async def _status_payload(session: AsyncSession, providers: Providers, last: str) -> dict:
    prev = await cache_service.get_snapshot(session, KEY_NEWS_STATUS)
    base = dict(prev[0]) if prev and isinstance(prev[0], dict) else {}
    base[f"last_refresh_{last}"] = iso_utc()
    return base


async def list_news(session: AsyncSession, category: str | None, limit: int) -> list[NewsItem]:
    q = select(NewsItem).order_by(NewsItem.published_at.desc()).limit(limit)
    if category and category != "all":
        q = q.where(NewsItem.category == category)
    return list((await session.execute(q)).scalars().all())


async def news_status(session: AsyncSession, providers_enabled: dict[str, bool]) -> dict:
    counts = dict(
        (await session.execute(select(NewsItem.category, func.count()).group_by(NewsItem.category))).all()
    )
    snap = await cache_service.get_snapshot(session, KEY_NEWS_STATUS)
    return {
        "providers": providers_enabled,
        "counts": counts,
        "total": sum(counts.values()),
        "refreshed": snap[0] if snap else {},
    }
