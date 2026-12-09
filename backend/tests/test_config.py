"""The shipped .env.example must load as-is (a blank "NAME=" line means "use the default")."""
from pathlib import Path

from app.core.config import BACKEND_DIR, Settings


def test_env_example_loads_without_errors():
    s = Settings(_env_file=str(BACKEND_DIR / ".env.example"))
    assert s.cookie_secure is None
    assert s.secure_cookies is False  # development default
    assert s.session_days == 7
    assert s.leads_sheet_enabled is False


def test_blank_values_fall_back_to_defaults(tmp_path: Path):
    env = tmp_path / ".env"
    env.write_text("COOKIE_SECURE=\nSESSION_DAYS=\nMARKET_REFRESH_MINUTES=\nSENTIMENT_ENABLED=\n", encoding="utf-8")
    s = Settings(_env_file=str(env))
    assert s.cookie_secure is None
    assert s.session_days == 7
    assert s.market_refresh_minutes == 5
    assert s.sentiment_enabled is False


def test_real_values_still_apply(tmp_path: Path):
    env = tmp_path / ".env"
    env.write_text("COOKIE_SECURE=true\nSESSION_DAYS=3\n", encoding="utf-8")
    s = Settings(_env_file=str(env))
    assert s.cookie_secure is True
    assert s.session_days == 3
