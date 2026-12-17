"""
Follow-up log model for the TableDine field-sales notepad (served at /qr).
"""

import uuid
from sqlalchemy import Column, String, Text, Date, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.core.database import Base


class FollowUpLog(Base):
    """One client visit/call, who logged it, and who acts on it next."""
    __tablename__ = "followup_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    client_name = Column(String(255), nullable=False)
    client_type = Column(String(30), nullable=True)  # theatre, pub_bar, canteen, food_court, restaurant
    address = Column(String(500), nullable=True)
    phone = Column(String(50), nullable=True)
    contact_role = Column(String(20), nullable=True)  # owner, manager, staff, other
    notes = Column(Text, nullable=False)  # what the client said; later updates are appended

    log_date = Column(Date, nullable=False)
    next_followup_date = Column(Date, nullable=True)
    setup_date = Column(Date, nullable=True)  # agreed with the client when they convert
    next_action = Column(String(30), nullable=False, default="follow_up")  # follow_up, schedule_meeting, technical_team
    status = Column(String(20), nullable=False, default="open")  # open, converted

    created_by_name = Column(String(255), nullable=False)
    created_by_email = Column(String(255), nullable=False)
    assigned_to_name = Column(String(255), nullable=True)
    assigned_to_email = Column(String(255), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ix_followup_logs_next_followup_date", "next_followup_date"),
        Index("ix_followup_logs_assigned_to_email", "assigned_to_email"),
        Index("ix_followup_logs_status", "status"),
    )
