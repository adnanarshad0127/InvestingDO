"""Rules for referral links and click counting."""
from __future__ import annotations

import re

from app.models.broker import Broker

_BOT_RE = re.compile(
    r"bot|crawl|spider|slurp|facebookexternalhit|preview|headless|monitor|uptime|"
    r"curl/|wget/|python-requests|python-httpx|go-http-client|okhttp|libwww|scrapy|"
    r"lighthouse|pingdom|datadog|semrush|ahrefs|mj12|bingpreview|embedly|whatsapp|telegrambot",
    re.IGNORECASE,
)
_SOURCE_RE = re.compile(r"[^a-z0-9_-]")


def is_bot(user_agent: str | None) -> bool:
    """Empty or crawler-like user agents are not counted as clicks."""
    if not user_agent or not user_agent.strip():
        return True
    return bool(_BOT_RE.search(user_agent))


def clean_source(src: str | None) -> str:
    if not src:
        return ""
    return _SOURCE_RE.sub("", src.lower())[:40]


def is_https(url: str) -> bool:
    return url.lower().startswith("https://") and len(url) > len("https://") + 3 and " " not in url


def is_http(url: str) -> bool:
    low = url.lower()
    return (low.startswith("https://") or low.startswith("http://")) and " " not in url and len(url) > 10


def redirect_target(broker: Broker) -> str | None:
    """Where an Apply click goes: the saved referral link, otherwise the broker's own website."""
    if broker.affiliate_ib_link and is_https(broker.affiliate_ib_link):
        return broker.affiliate_ib_link
    if broker.website_url and is_http(broker.website_url):
        return broker.website_url
    return None
