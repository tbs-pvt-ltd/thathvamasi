"""
TableDine follow-up log API (the field notepad served at /qr).

Team members sign in with a username and password, log client visits, and hand the
next step to a colleague. Accounts live in the shared users table.
"""

import re
import secrets
from datetime import date, datetime, timedelta, timezone
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import desc, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.core.security import (
    check_admin_permissions,
    create_access_token,
    get_current_user,
    get_password_hash,
    limiter,
    verify_password,
    verify_token,
)
from app.models.followup_model import FollowUpLog
from app.models.user_model import User

router = APIRouter(tags=["tabledine"])

ACTIONS = ("follow_up", "schedule_meeting", "technical_team")
CLIENT_TYPES = ("theatre", "pub_bar", "canteen", "food_court", "restaurant")
CONTACT_ROLES = ("owner", "manager", "staff", "other")
USERNAME_RE = re.compile(r"^[a-z0-9._-]{2,40}$")
PHONE_RE = re.compile(r"^[0-9+()\-\s]{5,30}$")
EMAIL_DOMAIN = "tbspltd.com"
# "Keep me signed in" lasts this long after the last visit, because /me renews it.
REMEMBER_FOR = timedelta(days=180)
SESSION_FOR = timedelta(days=1)
IST = timezone(timedelta(hours=5, minutes=30))


def today_ist() -> date:
    """The server clock is UTC; the team works on Indian dates."""
    return datetime.now(IST).date()


# --------------------------------------------------------------------------- schemas

class LoginIn(BaseModel):
    username: str = Field(..., min_length=1, max_length=255)
    password: str = Field(..., min_length=1, max_length=200)
    remember: bool = False


class UserCreate(BaseModel):
    username: str = Field(..., min_length=2, max_length=40)
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=200)

    @field_validator("username")
    @classmethod
    def clean_username(cls, v: str) -> str:
        v = v.strip().lower()
        if not USERNAME_RE.match(v):
            raise ValueError("Username may use letters, numbers, dot, dash and underscore only")
        return v


class _LogFields(BaseModel):
    @field_validator("phone", check_fields=False)
    @classmethod
    def clean_phone(cls, v):
        v = (v or "").strip()
        if v and not PHONE_RE.match(v):
            raise ValueError("Enter a valid phone number")
        return v or None

    @field_validator("client_type", check_fields=False)
    @classmethod
    def check_client_type(cls, v):
        if v and v not in CLIENT_TYPES:
            raise ValueError("Unknown outlet type")
        return v or None

    @field_validator("contact_role", check_fields=False)
    @classmethod
    def check_contact_role(cls, v):
        if v and v not in CONTACT_ROLES:
            raise ValueError("Unknown role")
        return v or None

    @field_validator("client_name", check_fields=False)
    @classmethod
    def clean_client_name(cls, v):
        v = (v or "").strip()
        if len(v) < 2:
            raise ValueError("Enter the client name")
        return v


class LogCreate(_LogFields):
    client_name: str = Field(..., min_length=2, max_length=255)
    client_type: Optional[str] = None
    address: Optional[str] = Field(None, max_length=500)
    phone: Optional[str] = Field(None, max_length=50)
    contact_role: Optional[str] = None
    notes: str = Field(..., min_length=2, max_length=5000)
    log_date: Optional[date] = None
    next_followup_date: Optional[date] = None
    next_action: str = "follow_up"
    assigned_to_email: Optional[str] = Field(None, max_length=255)

    @field_validator("next_action")
    @classmethod
    def check_action(cls, v: str) -> str:
        if v not in ACTIONS:
            raise ValueError("Unknown next step")
        return v


class LogUpdate(_LogFields):
    """Only the fields that are sent get changed; a blank detail clears it."""
    client_name: Optional[str] = Field(None, max_length=255)
    client_type: Optional[str] = None
    address: Optional[str] = Field(None, max_length=500)
    phone: Optional[str] = Field(None, max_length=50)
    contact_role: Optional[str] = None
    next_action: Optional[str] = None
    next_followup_date: Optional[date] = None
    clear_followup_date: bool = False
    setup_date: Optional[date] = None
    clear_setup_date: bool = False
    assigned_to_email: Optional[str] = Field(None, max_length=255)
    unassign: bool = False
    status: Optional[str] = None
    add_note: Optional[str] = Field(None, max_length=5000)

    @field_validator("next_action")
    @classmethod
    def check_action(cls, v):
        if v is not None and v not in ACTIONS:
            raise ValueError("Unknown next step")
        return v

    @field_validator("status")
    @classmethod
    def check_status(cls, v):
        if v is not None and v not in ("open", "converted"):
            raise ValueError("Unknown status")
        return v


def log_out(log: FollowUpLog) -> dict:
    return {
        "id": str(log.id),
        "client_name": log.client_name,
        "client_type": log.client_type,
        "address": log.address,
        "phone": log.phone,
        "contact_role": log.contact_role,
        "notes": log.notes,
        "log_date": log.log_date.isoformat() if log.log_date else None,
        "next_followup_date": log.next_followup_date.isoformat() if log.next_followup_date else None,
        "setup_date": log.setup_date.isoformat() if log.setup_date else None,
        "next_action": log.next_action,
        "status": log.status,
        "created_by_name": log.created_by_name,
        "created_by_email": log.created_by_email,
        "assigned_to_name": log.assigned_to_name,
        "assigned_to_email": log.assigned_to_email,
        "created_at": log.created_at.isoformat() if log.created_at else None,
    }


def user_out(u) -> dict:
    return {
        "email": u.email,
        "full_name": u.full_name or u.email,
        "role": u.role or "user",
    }


# --------------------------------------------------------------------------- helpers

async def team_members(db: AsyncSession) -> List[dict]:
    """People a log can be assigned to. The administrator account only manages logins."""
    rows = (await db.execute(select(User).where(User.is_active.is_(True)).order_by(User.full_name))).scalars().all()
    admin_email = settings.ADMIN_EMAIL.lower()
    return [{"email": u.email, "full_name": u.full_name or u.email} for u in rows if u.email.lower() != admin_email]


async def resolve_assignee(db: AsyncSession, email: Optional[str]) -> tuple:
    if not email:
        return None, None
    for m in await team_members(db):
        if m["email"].lower() == email.strip().lower():
            return m["full_name"], m["email"]
    raise HTTPException(status_code=422, detail="That team member does not exist")


# --------------------------------------------------------------------------- auth

@router.post("/login")
@limiter.limit("10/minute")
async def login(request: Request, data: LoginIn, db: AsyncSession = Depends(get_db)):
    """Sign in with a username (or full email) and password."""
    ident = data.username.strip().lower()
    password = data.password
    bad = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong username or password")

    admin_email = settings.ADMIN_EMAIL.lower()
    if ident in (admin_email, admin_email.split("@")[0]):
        if secrets.compare_digest(password.encode(), settings.ADMIN_PASSWORD.encode()):
            who = {"email": settings.ADMIN_EMAIL, "full_name": "Administrator", "role": "admin", "id": "00000000-0000-0000-0000-000000000001"}
            return _session(who, data.remember)

    if "@" in ident:
        cond = User.email == ident
    elif USERNAME_RE.match(ident):
        cond = or_(User.email == ident, User.email == f"{ident}@{EMAIL_DOMAIN}", User.email.like(f"{ident}@%"))
    else:
        raise bad

    user = (await db.execute(select(User).where(cond))).scalars().first()
    if not user or not verify_password(password, user.hashed_password):
        raise bad
    if not user.is_active:
        raise HTTPException(status_code=403, detail="This account is switched off. Ask the administrator.")

    user.last_login = datetime.now(timezone.utc)
    await db.commit()
    return _session({"email": user.email, "full_name": user.full_name, "role": user.role or "user", "id": str(user.id)}, data.remember)


def _token(claims: dict, remember: bool) -> str:
    return create_access_token({**claims, "remember": remember}, REMEMBER_FOR if remember else SESSION_FOR)


def _session(who: dict, remember: bool) -> dict:
    token = _token({"sub": who["email"], "role": who["role"], "user_id": who["id"]}, remember)
    return {"access_token": token, "token_type": "bearer", "user": user_out(type("U", (), who))}


@router.get("/me")
async def me(user: User = Depends(get_current_user), claims: dict = Depends(verify_token)):
    """Who is signed in. Remembered sessions get a fresh token on every visit."""
    out = user_out(user)
    if claims.get("remember"):
        out["access_token"] = _token({k: claims.get(k) for k in ("sub", "role", "user_id")}, True)
    return out


@router.get("/team")
async def team(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return {"data": await team_members(db)}


@router.post("/users", status_code=201)
async def create_user(data: UserCreate, admin: User = Depends(check_admin_permissions), db: AsyncSession = Depends(get_db)):
    """Administrator only: create a team login, e.g. username 'lennon'."""
    email = f"{data.username}@{EMAIL_DOMAIN}"
    exists = (await db.execute(select(User).where(User.email == email))).scalars().first()
    if exists:
        raise HTTPException(status_code=409, detail="That username is taken")
    user = User(
        email=email,
        hashed_password=get_password_hash(data.password),
        full_name=data.full_name.strip(),
        role="user",
        is_active=True,
        is_verified=True,
        permissions=[],
    )
    db.add(user)
    await db.commit()
    return {"username": data.username, "email": email, "full_name": user.full_name}


# --------------------------------------------------------------------------- logs

@router.get("/logs")
async def list_logs(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(
        select(FollowUpLog).order_by(
            (FollowUpLog.status == "converted"),
            FollowUpLog.next_followup_date.asc().nulls_last(),
            desc(FollowUpLog.created_at),
        ).limit(1000)
    )).scalars().all()
    return {"data": [log_out(r) for r in rows]}


@router.post("/logs", status_code=201)
@limiter.limit("60/minute")
async def create_log(request: Request, data: LogCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    name, email = await resolve_assignee(db, data.assigned_to_email)
    log = FollowUpLog(
        client_name=data.client_name.strip(),
        client_type=data.client_type,
        address=(data.address or "").strip() or None,
        phone=data.phone,
        contact_role=data.contact_role,
        notes=data.notes.strip(),
        log_date=data.log_date or today_ist(),
        next_followup_date=data.next_followup_date,
        next_action=data.next_action,
        status="open",
        created_by_name=user.full_name or user.email,
        created_by_email=user.email,
        assigned_to_name=name,
        assigned_to_email=email,
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log_out(log)


async def _get_log(db: AsyncSession, log_id: UUID) -> FollowUpLog:
    log = (await db.execute(select(FollowUpLog).where(FollowUpLog.id == log_id))).scalars().first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    return log


@router.patch("/logs/{log_id}")
@limiter.limit("60/minute")
async def update_log(request: Request, log_id: UUID, data: LogUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    log = await _get_log(db, log_id)
    if data.status == "converted" and log.status != "converted" and not (data.add_note or "").strip():
        raise HTTPException(status_code=422, detail="Add what needs to be done for the setup")

    for field in ("client_name", "client_type", "address", "phone", "contact_role"):
        if field in data.model_fields_set:
            setattr(log, field, (getattr(data, field) or "").strip() or None)
    if data.next_action:
        log.next_action = data.next_action
    if data.clear_followup_date:
        log.next_followup_date = None
    elif data.next_followup_date:
        log.next_followup_date = data.next_followup_date
    if data.clear_setup_date:
        log.setup_date = None
    elif data.setup_date:
        log.setup_date = data.setup_date
    if data.unassign:
        log.assigned_to_name = log.assigned_to_email = None
    elif data.assigned_to_email:
        log.assigned_to_name, log.assigned_to_email = await resolve_assignee(db, data.assigned_to_email)
    if data.status:
        log.status = data.status
    if data.add_note and data.add_note.strip():
        stamp = today_ist().strftime("%d %b %Y")
        log.notes = f"{log.notes}\n\n[{stamp} · {user.full_name or user.email}] {data.add_note.strip()}"

    await db.commit()
    await db.refresh(log)
    return log_out(log)
