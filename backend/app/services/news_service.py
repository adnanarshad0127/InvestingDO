"""Financial news: fetched in the background, stored in the database, served instantly.

Two providers feed it. Finnhub (FINNHUB_API_KEY) supplies the main, forex, crypto and merger headlines. NewsData.io
(NEWSDATA_API_KEY) supplies the gold and stocks headlines, and stands in for Finnhub on the main and forex headlines
when there is no Finnhub key. Everything below works the same whichever provider a category comes from.

Visitors never wait on a provider. A scheduled job (every NEWS_REFRESH_MINUTES, default 30) fetches each category, makes
sure every article has a picture, and stores the result in the cached_data table. New stories are added to the ones
already stored (a backlog of KEEP_DAYS days, newest first), so the page keeps yesterday's news as well as today's.
Summaries are cut down to a short plain-text snippet (some feeds send raw HTML). The /api/news route only reads
that stored copy. If it is older than expected the route still answers at once and starts a refresh in the
background (stale-while-revalidate), so the page is never empty and never slow.

Pictures: Finnhub's `image` field is blank for some sources and a generic logo for others. Those articles get a second
chance: we open the article page and read its own preview image (the og:image tag every news site publishes for link
cards). Only articles that end up with a real picture are kept, unless there are too few of them (see
NEWS_MIN_WITH_IMAGES), in which case imageless ones fill in so a page is never empty.
"""
import asyncio
import hashlib
import ipaddress
import logging
import re
import socket
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse

import httpx

from app.core.config import get_settings
from app.services.cache_service import read_snapshot as get_snapshot, set_cached
from app.services.market.mentions import mentioned
from app.services.market.news_clients import (
    AuthError,
    FinnhubClient,
    MarketDataError,
    NewsDataClient,
    RateLimited,
    finnhub_key,
    make_client,
    newsdata_key,
)

logger = logging.getLogger(__name__)

FINNHUB_CATEGORIES = ["general", "forex", "crypto", "merger"]
NEWSDATA_CATEGORIES = ["gold", "stocks"]  # only NewsData.io has these
NEWS_CATEGORIES = FINNHUB_CATEGORIES + NEWSDATA_CATEGORIES
NEWSDATA_STANDS_IN_FOR = ("general", "forex")  # used when there is no Finnhub key
# What to ask NewsData.io for. The free plan allows 100 characters per query.
NEWSDATA_QUERIES = {
    "general": "stock market OR Wall Street OR economy OR inflation OR Federal Reserve",
    "forex": "forex OR currency OR US dollar OR euro OR yen OR sterling",
    "gold": "gold OR XAU OR bullion OR gold price",
    "stocks": "stocks OR shares OR earnings OR Nasdaq OR S&P 500",
}
KEEP_DAYS = 7  # the backlog: stories stay for a week, so a quiet day or a late start still leaves the page full
KEEP_PER_CATEGORY = 150  # the most stories stored per category (the route serves up to 100 of them)
SUMMARY_CHARS = 240  # a summary is a teaser, not the article: a short snippet next to the headline
MAX_PAGE_LOOKUPS = 40  # article pages opened per category per refresh (already-resolved ones are reused)
PAGE_TIMEOUT = 6.0
MAX_PAGE_BYTES = 262_144
MAX_REDIRECTS = 4

STATUS: dict[str, dict] = {}
_locks: dict[str, asyncio.Lock] = {}
_last_attempt: dict[str, datetime] = {}  # categories whose last refresh failed, and when it started (stops retry storms)
RETRY_AFTER_SECONDS = 300
_tasks: set[asyncio.Task] = set()

# Pictures that are a site's logo or a stand-in, not the story's own image.
_PLACEHOLDER = re.compile(r"(logo|placeholder|default[-_]|/default\.|no[-_]?image|noimage|blank\.|spacer|favicon|/finnhubimage/|apple-touch-icon|yahoo_default|social/images/yahoo)", re.I)
_VECTOR = re.compile(r"\.(svg|ico)(\?|$)", re.I)


def cache_key(category: str) -> str:
    return f"news:{category}"


def _now() -> datetime:
    return datetime.now(timezone.utc)


def clean_image_url(url: str | None, base: str | None = None) -> str | None:
    """A usable https picture address, or None for blanks, logos, icons and anything that is not a web address."""
    if not url or not isinstance(url, str):
        return None
    url = url.strip()
    if base:
        url = urljoin(base, url)
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return None
    if _PLACEHOLDER.search(url) or _VECTOR.search(url):
        return None
    if parsed.scheme == "http":
        url = "https://" + url[len("http://"):]  # an http picture is blocked as mixed content on an https site
    return url[:1000]


_TICKER = re.compile(r"^[A-Z][A-Z0-9.\-]{0,9}$")


def tickers(value) -> list[str]:
    """Finnhub's "related" field: the ticker symbols a story is about, comma separated ("AAPL,MSFT"), often empty."""
    if not isinstance(value, str):
        return []
    out: list[str] = []
    for part in value.split(","):
        t = part.strip().upper()
        if _TICKER.match(t) and t not in out:
            out.append(t)
    return out[:6]


class _PlainText(HTMLParser):
    """Collects the words of a piece of HTML: no tags, and nothing from inside <script> or <style>."""

    _BLOCKS = {"br", "p", "div", "li", "ul", "ol", "tr", "td", "h1", "h2", "h3", "h4", "blockquote"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self._hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self._hidden += 1
        elif tag in self._BLOCKS:
            self.parts.append(" ")  # a paragraph or line break must not glue two words together

    def handle_startendtag(self, tag, attrs):
        if tag in self._BLOCKS:
            self.parts.append(" ")

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self._hidden = max(0, self._hidden - 1)
        elif tag in self._BLOCKS:
            self.parts.append(" ")

    def handle_data(self, data):
        if not self._hidden:
            self.parts.append(data)


def plain_text(value) -> str:
    """Words only: HTML tags removed, entities decoded ("&amp;" -> "&"), runs of spaces and line breaks made into one
    space. "" for anything that is not text. Some feeds (ForexLive, for one) send a summary as raw HTML."""
    if not isinstance(value, str):
        return ""
    text = value
    for _ in range(2):  # twice, because some feeds send HTML that is itself escaped ("&lt;p&gt;...")
        if "<" not in text and "&" not in text:
            break
        parser = _PlainText()
        try:
            parser.feed(text)
            parser.close()
            text = "".join(parser.parts)
        except Exception:  # markup too broken to read: fall back to cutting out anything that looks like a tag
            text = re.sub(r"<[^>]*>", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def snippet(value, limit: int = SUMMARY_CHARS) -> str:
    """plain_text, cut to `limit` characters at a word boundary with an ellipsis."""
    text = plain_text(value)
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0].rstrip(" ,;:-–—") or text[:limit]
    return cut + "…"


def tidy(article: dict) -> dict:
    """An article with a clean headline and a short plain-text summary (safe to apply again and again)."""
    return {**article, "headline": plain_text(article.get("headline"))[:300], "summary": snippet(article.get("summary")), "source": plain_text(article.get("source"))[:80]}


def normalize(raw: list[dict]) -> list[dict]:
    """Finnhub items -> our article shape, newest first, without duplicates."""
    seen: set[str] = set()
    out: list[dict] = []
    for a in raw:
        headline = plain_text(a.get("headline"))
        url = (a.get("url") or "").strip()
        if not headline or not url.startswith(("http://", "https://")):
            continue
        dedupe = re.sub(r"\W+", " ", headline.lower()).strip()
        if dedupe in seen:
            continue
        seen.add(dedupe)
        out.append(
            {
                "id": int(a.get("id") or 0),
                "headline": headline[:300],
                "summary": snippet(a.get("summary")),
                "image": clean_image_url(a.get("image")),
                "source": plain_text(a.get("source"))[:80],
                "url": url,
                "datetime": int(a.get("datetime") or 0),
                "related": tickers(a.get("related")),
            }
        )
    out.sort(key=lambda a: a["datetime"], reverse=True)
    return out


def _text(value) -> str:
    """A plain string, or "" for anything else, including NewsData's "ONLY AVAILABLE IN PAID PLANS" stand-ins."""
    if not isinstance(value, str):
        return ""
    value = value.strip()
    return "" if value.upper().startswith("ONLY AVAILABLE") else value


def _newsdata_time(value) -> int:
    """NewsData's pubDate ("2026-10-05 08:30:12", always UTC) as a Unix timestamp, or 0 if it is not understood."""
    try:
        return int(datetime.strptime(str(value).strip(), "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc).timestamp())
    except ValueError:
        return 0


def normalize_newsdata(raw: list[dict]) -> list[dict]:
    """NewsData.io items -> our article shape, newest first, without duplicates."""
    seen: set[str] = set()
    out: list[dict] = []
    for a in raw:
        if not isinstance(a, dict) or a.get("duplicate") is True:
            continue
        headline, url = plain_text(_text(a.get("title"))), _text(a.get("link"))
        stamp = _newsdata_time(a.get("pubDate"))
        if not headline or not url.startswith(("http://", "https://")) or not stamp:
            continue
        dedupe = re.sub(r"\W+", " ", headline.lower()).strip()
        if dedupe in seen:
            continue
        seen.add(dedupe)
        source = plain_text(_text(a.get("source_name"))) or _text(a.get("source_id")).replace("_", " ").title()
        out.append(
            {
                "id": int(hashlib.sha1((_text(a.get("article_id")) or url).encode()).hexdigest()[:12], 16),  # stable, and small enough for JavaScript
                "headline": headline[:300],
                "summary": snippet(_text(a.get("description"))),
                "image": clean_image_url(_text(a.get("image_url"))),
                "source": source[:80],
                "url": url,
                "datetime": stamp,
                "related": [],
            }
        )
    out.sort(key=lambda a: a["datetime"], reverse=True)
    return out


def merge_with_stored(fresh: list[dict], stored: list[dict]) -> list[dict]:
    """The backlog: fresh stories plus the stored ones not seen again, newest first, without repeats.

    Stored stories older than KEEP_DAYS are dropped (fresh ones never are: the provider decides what is current).
    Stored stories are tidied on the way through, so lists saved before the text cleaning existed get cleaned too."""
    cutoff = int(_now().timestamp()) - KEEP_DAYS * 86400
    seen_url = {a["url"] for a in fresh}
    seen_headline = {re.sub(r"\W+", " ", a["headline"].lower()).strip() for a in fresh}
    merged = list(fresh)
    for a in stored:
        if not isinstance(a, dict) or not a.get("url") or not a.get("headline") or a["url"] in seen_url:
            continue
        key = re.sub(r"\W+", " ", plain_text(a["headline"]).lower()).strip()
        if key in seen_headline or int(a.get("datetime") or 0) < cutoff:
            continue
        seen_headline.add(key)
        merged.append(tidy(a))
    merged.sort(key=lambda a: a["datetime"], reverse=True)
    return merged


# ---------------------------------------------------------------------------------------------------------------
# Reading a page's own preview image
# ---------------------------------------------------------------------------------------------------------------


class _HeadMeta(HTMLParser):
    """Collects og:image / twitter:image / description from the <head> and stops at </head>."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.images: list[str] = []
        self.description: str | None = None
        self.done = False

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "meta":
            key = (a.get("property") or a.get("name") or "").lower()
            content = a.get("content", "")
            if not content:
                return
            if key in ("og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src"):
                self.images.append(content)
            elif key in ("og:description", "twitter:description", "description") and not self.description:
                self.description = content.strip()
        elif tag == "link" and a.get("rel", "").lower() == "image_src" and a.get("href"):
            self.images.append(a["href"])
        elif tag == "body":
            self.done = True

    def handle_endtag(self, tag):
        if tag == "head":
            self.done = True


def parse_head_meta(html: str, base_url: str) -> dict:
    parser = _HeadMeta()
    try:
        parser.feed(html)
    except Exception:  # broken markup: use whatever was read before it
        pass
    image = next((img for img in (clean_image_url(i, base_url) for i in parser.images) if img), None)
    return {"image": image, "description": parser.description}


def _is_public_ip(ip: str) -> bool:
    addr = ipaddress.ip_address(ip)
    return not (addr.is_private or addr.is_loopback or addr.is_link_local or addr.is_reserved or addr.is_multicast or addr.is_unspecified)


async def _resolve(host: str, port: int) -> list[str]:
    infos = await asyncio.get_running_loop().getaddrinfo(host, port, type=socket.SOCK_STREAM)
    return [i[4][0] for i in infos]


async def is_public_url(url: str) -> bool:
    """False for anything that would make our server call something on its own network (localhost, 10.x, cloud metadata)."""
    p = urlparse(url)
    if p.scheme not in ("http", "https") or not p.hostname:
        return False
    host = p.hostname
    try:
        return _is_public_ip(host)  # the host is already an IP address
    except ValueError:
        pass
    try:
        addresses = await _resolve(host, p.port or (443 if p.scheme == "https" else 80))
    except OSError:
        return False
    return bool(addresses) and all(_is_public_ip(a) for a in addresses)


async def fetch_page_meta(http: httpx.AsyncClient, url: str) -> dict | None:
    """Opens an article page (following up to a few redirects, each checked) and reads its preview image and description."""
    current = url
    try:
        for _ in range(MAX_REDIRECTS + 1):
            if not await is_public_url(current):
                return None
            async with http.stream("GET", current, headers={"Accept": "text/html,application/xhtml+xml"}, follow_redirects=False, timeout=PAGE_TIMEOUT) as resp:
                if resp.status_code in (301, 302, 303, 307, 308) and resp.headers.get("location"):
                    current = urljoin(current, resp.headers["location"])
                    continue
                if resp.status_code != 200 or "html" not in resp.headers.get("content-type", "").lower():
                    return None
                body = b""
                async for chunk in resp.aiter_bytes():
                    body += chunk
                    if len(body) >= MAX_PAGE_BYTES or b"</head>" in body.lower():
                        break
                return parse_head_meta(body.decode(resp.encoding or "utf-8", errors="replace"), current)
    except Exception as e:  # best effort: a page that cannot be read just means no picture from it
        logger.debug("news: could not read %s: %s", url, e.__class__.__name__)
        return None
    return None


async def add_pictures(articles: list[dict], previous: dict[str, dict], tried: list[str]) -> int:
    """Gives imageless articles their page's preview image. Returns how many were filled in.

    `tried` is the memory of pages already opened without finding a picture (it is updated here), so the same
    hopeless page is not opened again on every refresh."""
    settings = get_settings()
    # Reuse what an earlier refresh already worked out, so the same page is not opened twice.
    for a in articles:
        old = previous.get(a["url"])
        if old and not a["image"] and old.get("image"):
            a["image"] = old["image"]
    if not settings.news_enrich_images:
        return 0
    skip = set(tried)
    todo = [a for a in articles if not a["image"] and a["url"] not in skip][:MAX_PAGE_LOOKUPS]
    if not todo:
        return 0
    filled = 0
    sem = asyncio.Semaphore(6)

    async with make_client(timeout=PAGE_TIMEOUT) as http:

        async def one(a: dict) -> None:
            nonlocal filled
            async with sem:
                meta = await fetch_page_meta(http, a["url"])
            if meta and meta["image"]:
                a["image"] = meta["image"]
                filled += 1
            else:
                tried.append(a["url"])
            if meta and meta["description"] and len(a["summary"]) < 40:
                a["summary"] = snippet(meta["description"])

        try:
            await asyncio.wait_for(asyncio.gather(*(one(a) for a in todo), return_exceptions=True), timeout=60)
        except asyncio.TimeoutError:
            logger.warning("news: picture lookups hit the 60s budget; keeping what finished")
    return filled


def select_articles(articles: list[dict], min_with_images: int) -> list[dict]:
    """Keep only articles with a picture, unless there are fewer than `min_with_images` (then imageless ones fill in)."""
    with_img = [a for a in articles if a["image"]]
    if len(with_img) >= min_with_images:
        return with_img[:KEEP_PER_CATEGORY]
    without = [a for a in articles if not a["image"]]
    return (with_img + without)[:KEEP_PER_CATEGORY]


# ---------------------------------------------------------------------------------------------------------------
# Refresh and serve
# ---------------------------------------------------------------------------------------------------------------


def provider_for(category: str) -> str | None:
    """Where a category's headlines come from right now: "finnhub", "newsdata", or None when no key covers it."""
    if category in FINNHUB_CATEGORIES and finnhub_key():
        return "finnhub"
    if (category in NEWSDATA_CATEGORIES or category in NEWSDATA_STANDS_IN_FOR) and newsdata_key():
        return "newsdata"
    return None


def no_key_message(category: str) -> str:
    if category in NEWSDATA_CATEGORIES:
        return "NEWSDATA_API_KEY is not set: sign up free at newsdata.io and add it to backend/.env"
    if category in NEWSDATA_STANDS_IN_FOR:
        return "FINNHUB_API_KEY is not set: sign up free at finnhub.io and add it to backend/.env (or set NEWSDATA_API_KEY from newsdata.io)"
    return "FINNHUB_API_KEY is not set: sign up free at finnhub.io and add it to backend/.env"


def refresh_minutes(provider: str | None) -> int:
    settings = get_settings()
    return max(5, settings.newsdata_refresh_minutes if provider == "newsdata" else settings.news_refresh_minutes)


async def refresh_category(category: str) -> int:
    """Fetches one category from its provider, adds pictures, stores it. Returns the number of articles stored."""
    provider = provider_for(category)
    if provider is None:
        raise MarketDataError(no_key_message(category))
    lock = _locks.setdefault(category, asyncio.Lock())
    async with lock:
        _last_attempt[category] = _now()
        async with make_client() as http:
            if provider == "finnhub":
                raw = await FinnhubClient(http, finnhub_key() or "").news(category)
            else:
                raw = await NewsDataClient(http, newsdata_key() or "").latest(NEWSDATA_QUERIES[category])
        articles = normalize(raw) if provider == "finnhub" else normalize_newsdata(raw)
        snap = await get_snapshot(cache_key(category))
        previous_list: list = []
        tried: list[str] = []
        if snap:
            previous_list = snap[0].get("articles", []) if isinstance(snap[0], dict) else snap[0]
            tried = list(snap[0].get("tried", [])) if isinstance(snap[0], dict) else []
        # The backlog: new stories go on top of the ones already stored, so yesterday's news is still there today.
        articles = merge_with_stored(articles, [a for a in previous_list if isinstance(a, dict)])
        previous = {a["url"]: a for a in previous_list if isinstance(a, dict) and a.get("url")}
        filled = await add_pictures(articles, previous, tried)
        chosen = select_articles(articles, get_settings().news_min_with_images)
        # Never replace a good stored list with an empty one because the provider hiccuped.
        if chosen or not snap:
            await set_cached(cache_key(category), {"fetched_at": _now().isoformat(), "articles": chosen, "tried": tried[-500:]})
        new = sum(1 for a in chosen if a["url"] not in previous)
        STATUS[category] = {
            "at": _now().isoformat(), "provider": provider, "fetched": len(raw), "new": new, "kept": len(chosen),
            "with_image": sum(1 for a in chosen if a["image"]), "page_images_found": filled, "error": None,
        }
        _last_attempt.pop(category, None)  # it worked
        logger.info("news %s (%s): %d fetched, %d new, %d stored (%d with picture, %d found on article pages)", category, provider, len(raw), new, len(chosen), STATUS[category]["with_image"], filled)
        return len(chosen)


async def _fresh_enough(category: str, provider: str, factor: float = 1.0) -> bool:
    snap = await get_snapshot(cache_key(category))
    return bool(snap) and (_now() - snap[1]).total_seconds() < refresh_minutes(provider) * 60 * factor


async def refresh_all() -> None:
    """The scheduled job. Finnhub categories are fetched every time it runs. NewsData ones only when they are due, so the
    free plan's 200 daily requests are never wasted (the job runs more often than NewsData needs)."""
    if not any(provider_for(c) for c in NEWS_CATEGORIES):
        logger.warning("news: neither FINNHUB_API_KEY nor NEWSDATA_API_KEY is set, so no headlines will be fetched.")
        return
    stopped: set[str] = set()  # providers that said "bad key" or "slow down": skip the rest of their categories
    for category in NEWS_CATEGORIES:
        provider = provider_for(category)
        if provider is None or provider in stopped:
            continue
        # 0.9: the job's timer drifts a little, and a story list 59 minutes old should not wait another full cycle.
        if provider == "newsdata" and await _fresh_enough(category, provider, 0.9):
            continue
        try:
            await refresh_category(category)
        except (RateLimited, AuthError, MarketDataError) as e:
            STATUS[category] = {"at": _now().isoformat(), "provider": provider, "error": str(e)}
            logger.warning("news %s: %s", category, e)
            if isinstance(e, (RateLimited, AuthError)):
                stopped.add(provider)
        except Exception:
            STATUS[category] = {"at": _now().isoformat(), "provider": provider, "error": "crashed, see server log"}
            logger.exception("news refresh crashed for %s", category)


async def refresh_stale() -> None:
    """Startup warm-up: only fetch categories that have nothing stored or whose copy is older than one refresh interval."""
    if not any(provider_for(c) for c in NEWS_CATEGORIES):
        logger.warning("news: neither FINNHUB_API_KEY nor NEWSDATA_API_KEY is set, so no headlines will be fetched.")
        return
    stopped: set[str] = set()
    for category in NEWS_CATEGORIES:
        provider = provider_for(category)
        if provider is None or provider in stopped or await _fresh_enough(category, provider):
            continue
        try:
            await refresh_category(category)
        except Exception as e:
            STATUS[category] = {"at": _now().isoformat(), "provider": provider, "error": str(e)}
            logger.warning("news %s warm-up failed: %s", category, e)
            if isinstance(e, (RateLimited, AuthError)):
                stopped.add(provider)


def _spawn_refresh(category: str) -> None:
    lock = _locks.setdefault(category, asyncio.Lock())
    if lock.locked():
        return
    last = _last_attempt.get(category)
    if last and (_now() - last).total_seconds() < RETRY_AFTER_SECONDS:
        return  # it was tried a moment ago (and the stored copy is still old, so it failed): do not hammer the provider

    async def run() -> None:
        try:
            await refresh_category(category)
        except Exception as e:
            STATUS[category] = {"at": _now().isoformat(), "provider": provider_for(category), "error": str(e)}
            logger.warning("news %s background refresh failed: %s", category, e)

    task = asyncio.create_task(run())
    _tasks.add(task)
    task.add_done_callback(_tasks.discard)


async def get_articles(category: str, limit: int) -> tuple[list[dict], datetime | None]:
    """The stored articles (newest first) and when they were fetched. Never calls a provider while a visitor waits,
    except the very first time on an empty database, where one short wait beats an empty page."""
    provider = provider_for(category)
    snap = await get_snapshot(cache_key(category))
    if snap is None:
        if provider is None:
            raise MarketDataError(no_key_message(category))
        try:
            await asyncio.wait_for(refresh_category(category), timeout=25)
        except (asyncio.TimeoutError, MarketDataError):
            return [], None
        snap = await get_snapshot(cache_key(category))
        if snap is None:
            return [], None
    payload, fetched = snap
    articles = payload.get("articles", []) if isinstance(payload, dict) else payload
    articles = sorted((a for a in articles if isinstance(a, dict)), key=lambda a: int(a.get("datetime") or 0), reverse=True)  # always newest first
    # Overdue (the scheduler missed a beat or the server just woke up): answer now, refresh behind the scenes.
    if provider and (_now() - fetched).total_seconds() > refresh_minutes(provider) * 60 * 2:
        _spawn_refresh(category)
    return articles[:limit], fetched


def with_tickers(articles: list[dict]) -> list[dict]:
    """Each story with the symbols it is about: the ones the provider named, then the followed stocks and ETFs found in
    the headline and summary. Done when serving (cheap, no network), so stories stored before this existed get it too."""
    out = []
    for a in map(tidy, articles):  # tidied first, so stories saved with HTML in them (before the cleaning existed) read well too
        syms = list(a.get("related") or [])
        for s in mentioned(a.get("headline", ""), a.get("summary", "")):
            if s not in syms:
                syms.append(s)
        out.append({**a, "related": syms[:8]})
    return out
