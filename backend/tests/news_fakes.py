"""A pretend Finnhub, NewsData.io and news websites, so the news pipeline can be tested without the internet.

Copied from the FX Advisor Pro site's tests/fake_providers.py. The pretend Yahoo / quote / earnings answers are left out:
this site's market boards have their own fakes in tests/fake_providers.py."""
from datetime import datetime, timedelta, timezone

import httpx


class Providers:
    """Counts calls and answers like the real services. Change the attributes between calls to simulate trouble."""

    def __init__(self):
        self.calls: list[str] = []
        self.finnhub_status = 200
        self.news: list[dict] = []
        self.newsdata_status = 200
        self.newsdata: list[dict] = []
        self.newsdata_params: list[dict] = []
        self.pages: dict[str, httpx.Response] = {}

    def __call__(self, request: httpx.Request) -> httpx.Response:
        host, path = request.url.host, request.url.path
        self.calls.append(f"{host}{path}")
        if host == "finnhub.io":
            return self._finnhub(request, path)
        if host == "newsdata.io":
            return self._newsdata(request, path)
        key = f"{host}{path}"
        if key in self.pages:
            return self.pages[key]
        return httpx.Response(404, text="not found")

    # -- Finnhub ---------------------------------------------------------------------------------------------
    def _finnhub(self, request, path):
        if self.finnhub_status != 200:
            return httpx.Response(self.finnhub_status, headers={"Retry-After": "2"}, json={"error": "nope"})
        if path.endswith("/news"):
            return httpx.Response(200, json=self.news)
        return httpx.Response(404)

    # -- NewsData.io -----------------------------------------------------------------------------------------
    def _newsdata(self, request, path):
        self.newsdata_params.append(dict(request.url.params))
        if self.newsdata_status == 401:
            return httpx.Response(401, json={"status": "error", "results": {"message": "API key is invalid.", "code": "Unauthorized"}})
        if self.newsdata_status == 429:
            return httpx.Response(429, json={"status": "error", "results": {"message": "Rate limit exceeded.", "code": "RateLimitExceeded"}})
        if self.newsdata_status == 422:
            return httpx.Response(422, json={"status": "error", "results": {"message": "Query too long.", "code": "UnsupportedQueryLength"}})
        if self.newsdata_status != 200:
            return httpx.Response(self.newsdata_status, text="nope")
        if path.endswith("/latest"):
            return httpx.Response(200, json={"status": "success", "totalResults": len(self.newsdata), "results": self.newsdata, "nextPage": "abc"})
        return httpx.Response(404)


def html_page(image: str | None = None, description: str | None = None, extra_head: str = "") -> httpx.Response:
    head = ""
    if image:
        head += f'<meta property="og:image" content="{image}">'
    if description:
        head += f'<meta property="og:description" content="{description}">'
    html = f"<!doctype html><html><head><title>t</title>{head}{extra_head}</head><body><p>{'x' * 50}</p></body></html>"
    return httpx.Response(200, text=html, headers={"content-type": "text/html; charset=utf-8"})


def article(i: int, image: str | None = "https://img.example.com/a.jpg", url: str | None = None, **extra) -> dict:
    return {
        "id": 1000 + i,
        "headline": f"Story number {i} moves markets",
        "summary": f"Summary of story {i} " + "word " * 12,
        "image": image or "",
        "source": "Example Wire",
        "url": url or f"https://news.example.com/story-{i}",
        "datetime": 1_760_000_000 - i * 60,
        "category": "top news",
        **extra,
    }


def nd_article(i: int, image: str | None = "https://img.example.com/nd.jpg", **extra) -> dict:
    """One story the way NewsData.io's /latest endpoint sends it on the free plan."""
    item = {
        "article_id": f"nd{i:04d}",
        "link": f"https://news.example.com/nd-{i}",
        "title": f"Gold story number {i} lifts the market",
        "description": f"NewsData summary of story {i} " + "word " * 12,
        "content": "ONLY AVAILABLE IN PAID PLANS",
        "keywords": ["gold"],
        "creator": None,
        "language": "english",
        "country": ["united states of america"],
        "category": ["business"],
        "datatype": "news",
        "pubDate": (datetime.now(timezone.utc) - timedelta(hours=i)).strftime("%Y-%m-%d %H:%M:%S"),  # always recent, so the tests never go out of date
        "pubDateTZ": "UTC",
        "image_url": image,
        "video_url": None,
        "source_id": "example_wire",
        "source_name": "Example Wire",
        "source_priority": 1000,
        "source_url": "https://example.com",
        "source_icon": None,
        "sentiment": "ONLY AVAILABLE IN PROFESSIONAL AND CORPORATE PLANS",
        "duplicate": False,
    }
    item.update(extra)
    return item
