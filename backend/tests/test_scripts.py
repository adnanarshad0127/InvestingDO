import csv

from sqlalchemy import select

from app.db.session import session_maker
from app.models.lead import Lead
from app.models.user import User
from app.scripts import export_leads, make_admin
from tests.conftest import create_user


async def test_make_admin(capsys):
    await create_user("future@example.com")
    assert await make_admin.main("nobody@example.com") == 1
    assert await make_admin.main("Future@Example.com") == 0
    async with session_maker()() as s:
        assert (await s.execute(select(User).where(User.email == "future@example.com"))).scalar_one().is_admin is True
    assert await make_admin.main("future@example.com") == 0  # already admin
    out = capsys.readouterr().out
    assert "Sign up on the website first" in out and "already an administrator" in out


async def test_export_leads_is_formula_safe(tmp_path):
    async with session_maker()() as s:
        s.add(Lead(name="=HYPERLINK(\"http://evil\")", whatsapp="+1 555 0100", consent=True, interests=["forex", "bonuses"]))
        await s.commit()
    out = tmp_path / "leads.csv"
    assert await export_leads.main(out) == 0
    rows = list(csv.reader(out.open(encoding="utf-8-sig")))
    assert rows[0][0] == "id" and len(rows) == 2
    assert rows[1][2].startswith("'=")
    assert rows[1][10] == "forex, bonuses"
