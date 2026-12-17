"""
Starter data for the TableDine follow-up page (/qr): team logins and the first client list.

Run once after deploying, from the backend folder (or /app inside the container):

    python -m app.seeds.tabledine

Safe to run again: logins and clients that already exist are left exactly as they are.
Every new login gets the password admin123. To use a different one, set
TABLEDINE_TEAM_PASSWORD (at least 6 characters) before running.
"""

import asyncio
import os
from datetime import date

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import AsyncSessionLocal, close_db, init_db
from app.core.security import get_password_hash
from app.models.followup_model import FollowUpLog
from app.models.user_model import User

EMAIL_DOMAIN = "tbspltd.com"
DEFAULT_PASSWORD = "admin123"
LIST_DATE = date(2026, 12, 11)

# username -> name shown in the app
TEAM = {
    "lenin": "Lenin",
    "udhaya": "Udhaya",
    "praga": "Praga",
    "mrishank": "Mrishank",
}

# client, outlet type, area, note, next follow-up, next step, assigned to
CLIENTS = [
    ("Cosmo", "theatre", None, "", date(2026, 12, 11), "follow_up", "lenin"),
    ("Kalpana", "theatre", None, "", date(2026, 12, 15), "follow_up", "udhaya"),
    ("Jaythi", "theatre", None, "", date(2026, 12, 11), "follow_up", "udhaya"),
    ("Shooters Bar", "pub_bar", None, "", date(2026, 12, 14), "follow_up", "lenin"),
    ("PSG College", "canteen", None, "Need to talk to them.", None, "follow_up", "lenin"),
    ("GRG (outer canteen)", "canteen", None, "Need to send them a mail.", None, "follow_up", "lenin"),
    ("GRG (inner canteen)", "canteen", None, "Need to meet him.", None, "schedule_meeting", "lenin"),
    ("CIT", "canteen", None, "They gave us a number and said they will speak to management about this. Need to follow up.", None, "follow_up", "udhaya"),
    ("Karpagam", "canteen", "Sundharapuram", "Meet Vivek in Sundharapuram.", None, "schedule_meeting", "udhaya"),
    ("PPG College", "canteen", None, "Need to talk to them.", None, "follow_up", "udhaya"),
    ("SNS Tech", "canteen", None, "Set up TableDine.", None, "technical_team", "praga"),
    ("Besto Cafe", "restaurant", None, "Set up TableDine.", None, "technical_team", "praga"),
    ("Tasty Bakes", "restaurant", None, "Owner is out of station. Need to follow up.", None, "follow_up", "lenin"),
    ("Amutham Cafe", "restaurant", None, "Need to meet him.", None, "schedule_meeting", "lenin"),
    ("Haribhavanam", "restaurant", None, "Need to talk with their corporate office.", None, "follow_up", "lenin"),
    ("Bones Cafe", "restaurant", None, "Need to talk to them.", None, "follow_up", "lenin"),
    ("Mario", "restaurant", "Saravanapatti", "Need to talk to them.", None, "follow_up", "udhaya"),
    ("Happy Ending", "restaurant", "Saravanapatti", "Need to talk to them.", None, "follow_up", "udhaya"),
    ("Happy Ending", "restaurant", "Kondampalayam", "Need to talk to them.", None, "follow_up", "udhaya"),
    ("Vela Cafe", "restaurant", None, "Need to talk to them.", None, "follow_up", "udhaya"),
]


async def seed(db: AsyncSession) -> dict:
    """Adds whatever is missing, all or nothing. Returns the usernames created and the client count."""
    password = os.getenv("TABLEDINE_TEAM_PASSWORD") or DEFAULT_PASSWORD
    if len(password) < 6:
        raise SystemExit("TABLEDINE_TEAM_PASSWORD must be at least 6 characters")

    people, created = {}, []
    for username, name in TEAM.items():
        email = f"{username}@{EMAIL_DOMAIN}"
        user = (await db.execute(select(User).where(User.email == email))).scalars().first()
        if not user:
            created.append(username)
            user = User(
                email=email, full_name=name, hashed_password=get_password_hash(password),
                role="user", is_active=True, is_verified=True, permissions=[],
            )
            db.add(user)
        people[username] = user

    # The list loads once as a whole, so clients the team has since renamed are never added twice.
    seeded = (await db.execute(select(FollowUpLog.id).where(FollowUpLog.created_by_name == "Starter list").limit(1))).first()
    added = 0
    if not seeded:
        for client, outlet, area, note, follow_up, step, username in CLIENTS:
            owner = people[username]
            db.add(FollowUpLog(
                client_name=client, client_type=outlet, address=area, notes=note,
                log_date=LIST_DATE, next_followup_date=follow_up, next_action=step, status="open",
                assigned_to_name=owner.full_name, assigned_to_email=owner.email,
                created_by_name="Starter list", created_by_email=settings.ADMIN_EMAIL,
            ))
            added += 1

    await db.commit()
    return {"logins": created, "clients": added}


async def main() -> None:
    await init_db()
    async with AsyncSessionLocal() as db:
        result = await seed(db)
    await close_db()

    print(f"Clients added: {result['clients']}" if result["clients"] else "Clients: already loaded, nothing changed")
    print(f"Logins created: {', '.join(result['logins'])}" if result["logins"] else "Logins: all exist already, nothing changed")


if __name__ == "__main__":
    asyncio.run(main())
