"""python -m app.scripts.make_admin you@example.com   (the person must have signed up first)"""
from __future__ import annotations

import asyncio
import sys

from sqlalchemy import select

from app.db.session import dispose_engine, session_maker
from app.models.user import User


async def main(email: str) -> int:
    async with session_maker()() as session:
        user = (await session.execute(select(User).where(User.email == email.strip().lower()))).scalar_one_or_none()
        if user is None:
            print(f"No member with the email {email!r}. Sign up on the website first, then run this again.")
            return 1
        if user.is_admin:
            print(f"{user.email} is already an administrator.")
            return 0
        user.is_admin = True
        session.add(user)
        await session.commit()
        print(f"Done: {user.email} is now an administrator. Log out and back in to see the Admin menu.")
    await dispose_engine()
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: make-admin.bat your@email.com")
        raise SystemExit(2)
    raise SystemExit(asyncio.run(main(sys.argv[1])))
