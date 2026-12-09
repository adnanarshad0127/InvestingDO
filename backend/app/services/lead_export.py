"""CSV export of agent requests (leads). Personal data: never commit or share the output."""
from __future__ import annotations

import csv
import io
from collections.abc import Iterable

from app.models.lead import Lead
from app.services.user_export import safe_cell

COLUMNS = ["id", "created_at", "name", "phone", "whatsapp", "telegram", "email", "country", "date_of_birth", "gender",
           "interests", "preferred_contact", "message", "source", "sent_to_sheet"]


def leads_to_csv(leads: Iterable[Lead]) -> str:
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(COLUMNS)
    for l in leads:
        w.writerow([
            l.id, l.created_at.isoformat(timespec="seconds"), safe_cell(l.name), safe_cell(l.phone), safe_cell(l.whatsapp),
            safe_cell(l.telegram), safe_cell(l.email), safe_cell(l.country), l.date_of_birth or "", l.gender,
            ", ".join(l.interests or []), l.preferred_contact, safe_cell(l.message), safe_cell(l.source),
            "yes" if l.sheet_synced_at else "no",
        ])
    return buf.getvalue()
