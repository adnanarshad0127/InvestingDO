"""Optional news sentiment scoring through the Anthropic API.

OFF by default (SENTIMENT_ENABLED=false). Turning it on spends real API credits: each run
scores at most MAX_PER_RUN unscored headlines.
"""
from __future__ import annotations

import json
import logging
import re

import httpx
from sqlalchemy import func, select

from app.core.config import get_settings
from app.db.session import session_maker
from app.models.news import NewsItem

log = logging.getLogger(__name__)
API_URL = "https://api.anthropic.com/v1/messages"
MAX_PER_RUN = 30

PROMPT = (
    "You score financial news headlines for market sentiment. For each numbered headline return "
    "a score from -1 (very negative for markets) to 1 (very positive) and a label: negative, neutral or positive. "
    'Reply with ONLY a JSON array like [{"id":1,"score":0.2,"label":"neutral"}].'
)


def label_for(score: float) -> str:
    return "positive" if score > 0.25 else "negative" if score < -0.25 else "neutral"


def parse_scores(text: str) -> dict[int, float]:
    m = re.search(r"\[.*\]", text, re.DOTALL)
    if not m:
        return {}
    try:
        data = json.loads(m.group(0))
    except ValueError:
        return {}
    out = {}
    for d in data:
        try:
            out[int(d["id"])] = max(-1.0, min(1.0, float(d["score"])))
        except (KeyError, TypeError, ValueError):
            continue
    return out


async def run_once(http: httpx.AsyncClient | None = None) -> int:
    s = get_settings()
    if not (s.sentiment_enabled and s.anthropic_api_key):
        return 0
    own = http is None
    http = http or httpx.AsyncClient(timeout=60)
    try:
        async with session_maker()() as session:
            rows = list(
                (
                    await session.execute(
                        select(NewsItem).where(NewsItem.sentiment_score.is_(None)).order_by(NewsItem.published_at.desc()).limit(MAX_PER_RUN)
                    )
                ).scalars()
            )
            if not rows:
                return 0
            listing = "\n".join(f"{i + 1}. {r.headline}" for i, r in enumerate(rows))
            try:
                r = await http.post(
                    API_URL,
                    headers={"x-api-key": s.anthropic_api_key, "anthropic-version": "2023-06-01"},
                    json={"model": s.anthropic_model, "max_tokens": 1500, "system": PROMPT, "messages": [{"role": "user", "content": listing}]},
                )
                r.raise_for_status()
                text = "".join(b.get("text", "") for b in r.json().get("content", []))
            except (httpx.HTTPError, ValueError) as exc:
                log.warning("Sentiment run failed: %s", type(exc).__name__)
                return 0
            scores = parse_scores(text)
            done = 0
            for i, row in enumerate(rows):
                if (i + 1) in scores:
                    row.sentiment_score = scores[i + 1]
                    row.sentiment_label = label_for(scores[i + 1])
                    session.add(row)
                    done += 1
            await session.commit()
            return done
    finally:
        if own:
            await http.aclose()


async def summary() -> dict:
    s = get_settings()
    async with session_maker()() as session:
        rows = (
            await session.execute(
                select(NewsItem.category, NewsItem.sentiment_label, func.count(), func.avg(NewsItem.sentiment_score))
                .where(NewsItem.sentiment_score.is_not(None))
                .group_by(NewsItem.category, NewsItem.sentiment_label)
            )
        ).all()
    cats: dict[str, dict] = {}
    for cat, label, n, avg in rows:
        c = cats.setdefault(cat, {"category": cat, "count": 0, "positive": 0, "neutral": 0, "negative": 0, "_sum": 0.0})
        c["count"] += n
        c[label or "neutral"] += n
        c["_sum"] += float(avg or 0) * n
    out = []
    for c in cats.values():
        c["avg_score"] = round(c.pop("_sum") / c["count"], 3) if c["count"] else 0
        out.append(c)
    return {"enabled": bool(s.sentiment_enabled and s.anthropic_api_key), "summary": out}
