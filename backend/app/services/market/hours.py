"""Rough trading-hours checks (Eastern Time). US market holidays are NOT tracked."""
from __future__ import annotations

from datetime import datetime, time, timezone
from zoneinfo import ZoneInfo

ET = ZoneInfo("America/New_York")


def _now_et(now: datetime | None) -> datetime:
    now = now or datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    return now.astimezone(ET)


def us_stocks_open(now: datetime | None = None) -> bool:
    t = _now_et(now)
    return t.weekday() < 5 and time(9, 30) <= t.time() < time(16, 0)


def us_extended_hours(now: datetime | None = None) -> bool:
    """Pre- and post-market, 04:00-20:00 ET on weekdays."""
    t = _now_et(now)
    return t.weekday() < 5 and time(4, 0) <= t.time() < time(20, 0)


def futures_open(now: datetime | None = None) -> bool:
    """CME-style week: Sunday 18:00 ET to Friday 17:00 ET, with a daily break 17:00-18:00 ET."""
    t = _now_et(now)
    wd, tm = t.weekday(), t.time()
    if wd == 5:  # Saturday
        return False
    if wd == 6:  # Sunday
        return tm >= time(18, 0)
    if wd == 4 and tm >= time(17, 0):  # Friday after close
        return False
    return not (time(17, 0) <= tm < time(18, 0))


def forex_open(now: datetime | None = None) -> bool:
    """Sunday 17:00 ET to Friday 17:00 ET."""
    t = _now_et(now)
    wd, tm = t.weekday(), t.time()
    if wd == 5:
        return False
    if wd == 6:
        return tm >= time(17, 0)
    if wd == 4:
        return tm < time(17, 0)
    return True
