#!/bin/sh
# Apply migrations, add the starter data when the site is empty, then start the API.
set -e
python -m alembic upgrade head
python -m app.db.seed
exec python -m uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
