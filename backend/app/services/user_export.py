"""CSV export of members. Personal data: never commit the output."""
from __future__ import annotations

import csv
import io
from collections.abc import Iterable

from app.models.user import User

COLUMNS = ["id", "email", "created_at", "last_login_at", "source", "is_admin", "is_active"]


def safe_cell(value: object) -> str:
    """Stop spreadsheet formulas: a cell that starts with = + - @ is prefixed with an apostrophe."""
    text = "" if value is None else str(value)
    if text and text[0] in "=+-@\t\r":
        return "'" + text
    return text


def users_to_csv(users: Iterable[User]) -> str:
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(COLUMNS)
    for u in users:
        w.writerow(
            [
                u.id,
                safe_cell(u.email),
                u.created_at.isoformat(timespec="seconds") if u.created_at else "",
                u.last_login_at.isoformat(timespec="seconds") if u.last_login_at else "",
                safe_cell(u.source),
                u.is_admin,
                u.is_active,
            ]
        )
    return buf.getvalue()
