"""Shape stored snapshots into what the pages need. Pure functions: no network, no database."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from app.services.market import hours


def _age(as_of: str | None) -> float | None:
    if not as_of:
        return None
    try:
        dt = datetime.fromisoformat(as_of.replace("Z", "+00:00"))
    except ValueError:
        return None
    return (datetime.now(timezone.utc) - dt).total_seconds()


def meta(snapshot: dict[str, Any] | None, open_now: bool, stale_after_seconds: int) -> dict[str, Any]:
    if not snapshot:
        return {"available": False, "as_of": None, "stale": True, "provider": None, "market_open": open_now}
    age = _age(snapshot.get("as_of"))
    return {
        "available": True,
        "as_of": snapshot.get("as_of"),
        "stale": age is None or age > stale_after_seconds,
        "provider": snapshot.get("provider"),
        "market_open": open_now,
    }


def _pct(r: dict[str, Any]) -> float:
    v = r.get("change_pct")
    return v if isinstance(v, (int, float)) else 0.0


def top(rows: list[dict[str, Any]], key: str, n: int, reverse: bool = True) -> list[dict[str, Any]]:
    usable = [r for r in rows if isinstance(r.get(key), (int, float))]
    return sorted(usable, key=lambda r: r[key], reverse=reverse)[:n]


def merge_fundamentals(rows: list[dict[str, Any]], fundamentals: dict[str, Any] | None) -> list[dict[str, Any]]:
    by_symbol = (fundamentals or {}).get("by_symbol", {})
    out = []
    for r in rows:
        f = by_symbol.get(r["symbol"], {})
        merged = dict(r)
        for k in ("week52_high", "week52_low", "market_cap"):
            if merged.get(k) is None and f.get(k) is not None:
                merged[k] = f[k]
        out.append(merged)
    return out


def near_range(rows: list[dict[str, Any]], which: str, n: int = 8, within_pct: float = 5.0) -> list[dict[str, Any]]:
    """Stocks trading within `within_pct` of their 52-week high ("high") or low ("low")."""
    out = []
    for r in rows:
        price, hi, lo = r.get("price"), r.get("week52_high"), r.get("week52_low")
        if not price or not hi or not lo:
            continue
        if which == "high":
            gap = (hi - price) / hi * 100
        else:
            gap = (price - lo) / lo * 100
        if 0 <= gap <= within_pct:
            out.append({**r, "gap_pct": round(gap, 2)})
    return sorted(out, key=lambda r: r["gap_pct"])[:n]


def stocks_view(stocks: dict[str, Any] | None, fundamentals: dict[str, Any] | None, earnings: dict[str, Any] | None, indices: dict[str, Any] | None) -> dict[str, Any]:
    rows = merge_fundamentals((stocks or {}).get("rows", []), fundamentals)
    sectors: dict[str, list[float]] = {}
    for r in rows:
        sectors.setdefault(r.get("sector", "Other"), []).append(_pct(r))
    return {
        "indices": (indices or {}).get("rows", []),
        "gainers": top(rows, "change_pct", 8),
        "losers": top(rows, "change_pct", 8, reverse=False),
        "most_active": top(rows, "volume", 8),
        "near_52w_high": near_range(rows, "high"),
        "near_52w_low": near_range(rows, "low"),
        "sectors": sorted(
            [{"sector": k, "avg_change_pct": round(sum(v) / len(v), 2), "count": len(v)} for k, v in sectors.items()],
            key=lambda x: x["avg_change_pct"],
            reverse=True,
        ),
        "earnings": (earnings or {}).get("rows", []),
        "rows": rows,
    }


def etfs_view(etfs: dict[str, Any] | None, indices: dict[str, Any] | None) -> dict[str, Any]:
    rows = (etfs or {}).get("rows", [])
    classes: dict[str, list[float]] = {}
    for r in rows:
        classes.setdefault(r.get("asset_class", "Other"), []).append(_pct(r))
    return {
        "indices": (indices or {}).get("rows", []),
        "leaders": top(rows, "change_pct", 6),
        "laggards": top(rows, "change_pct", 6, reverse=False),
        "asset_classes": sorted(
            [{"asset_class": k, "avg_change_pct": round(sum(v) / len(v), 2), "count": len(v)} for k, v in classes.items()],
            key=lambda x: x["avg_change_pct"],
            reverse=True,
        ),
        "rows": rows,
    }


def futures_view(futures: dict[str, Any] | None) -> dict[str, Any]:
    rows = (futures or {}).get("rows", [])
    groups: dict[str, list[dict[str, Any]]] = {}
    for r in rows:
        groups.setdefault(r.get("group", "Other"), []).append(r)
    return {"groups": [{"group": g, "rows": rs} for g, rs in groups.items()], "rows": rows, "open": hours.futures_open()}


def pick_quotes(symbols: list[str], *snapshots: dict[str, Any] | None, forex: dict[str, Any] | None = None) -> list[dict[str, Any]]:
    index: dict[str, dict[str, Any]] = {}
    for snap in snapshots:
        for r in (snap or {}).get("rows", []):
            index[r["symbol"].upper()] = r
    for sym, q in ((forex or {}).get("prices") or {}).items():
        index[sym.upper()] = {"symbol": sym, "name": sym, **q}
    return [index[s.upper()] for s in symbols if s.upper() in index]
