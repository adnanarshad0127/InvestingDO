"""A shared async limiter so every Finnhub call, from any job, stays inside the plan's per-minute budget."""
from __future__ import annotations

import asyncio
import time
from collections import deque


class AsyncRateLimiter:
    def __init__(self, calls: int, per_seconds: float = 60.0) -> None:
        self.calls = max(1, calls)
        self.per = per_seconds
        self._stamps: deque[float] = deque()
        self._lock = asyncio.Lock()

    async def acquire(self) -> None:
        async with self._lock:
            while True:
                now = time.monotonic()
                while self._stamps and now - self._stamps[0] >= self.per:
                    self._stamps.popleft()
                if len(self._stamps) < self.calls:
                    self._stamps.append(now)
                    return
                await asyncio.sleep(max(0.05, self.per - (now - self._stamps[0])))
