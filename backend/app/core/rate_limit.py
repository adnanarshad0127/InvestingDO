"""A small in-memory sliding-window limiter.

Per process (fine for one server). Revisit before running several instances.
"""
from __future__ import annotations

import ipaddress
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class RateLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int, window_seconds: int) -> bool:
        """Record a hit; return False when the limit is already used up."""
        now = time.monotonic()
        q = self._hits[key]
        while q and now - q[0] > window_seconds:
            q.popleft()
        if len(q) >= limit:
            return False
        q.append(now)
        return True

    def reset(self) -> None:
        self._hits.clear()


limiter = RateLimiter()


def _is_private(host: str) -> bool:
    try:
        ip = ipaddress.ip_address(host)
    except ValueError:
        return False
    return ip.is_loopback or ip.is_private


def client_ip(request: Request) -> str:
    """Best-effort caller address. Behind the Next.js proxy or a host's router the real address
    is in X-Forwarded-For; it is only trusted when the direct peer is a private or loopback
    address, so a visitor cannot dodge the limits by sending the header themselves."""
    peer = request.client.host if request.client else "unknown"
    fwd = request.headers.get("x-forwarded-for")
    if fwd and _is_private(peer):
        return fwd.split(",")[0].strip()
    return peer


def enforce(request: Request, scope: str, limit: int, window_seconds: int, extra: str = "") -> None:
    key = f"{scope}:{client_ip(request)}:{extra}"
    if not limiter.check(key, limit, window_seconds):
        raise HTTPException(status_code=429, detail="Too many attempts. Please wait a little and try again.")
