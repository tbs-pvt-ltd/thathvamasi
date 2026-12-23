"""
SQLAlchemy model for PDF-to-Excel conversion logs and saved input/output files.
"""

import uuid
from sqlalchemy import Column, DateTime, Float, Index, Integer, LargeBinary, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.core.database import Base


class PdfConversionLog(Base):
    """Stores every PDF submitted to the PDF-to-Excel tool plus reconciliation metadata."""

    __tablename__ = "pdf_conversion_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    original_filename = Column(String(255), nullable=False)
    output_filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False, default=0)
    strategy = Column(String(32), nullable=False, default="none")
    status = Column(String(32), nullable=False, default="balanced")  # balanced | mismatch | failed
    error_message = Column(Text, nullable=True)

    num_transactions = Column(Integer, nullable=False, default=0)
    num_credits = Column(Integer, nullable=False, default=0)
    num_debits = Column(Integer, nullable=False, default=0)
    opening_balance = Column(Float, nullable=False, default=0.0)
    sum_credits = Column(Float, nullable=False, default=0.0)
    sum_debits = Column(Float, nullable=False, default=0.0)
    closing_balance = Column(Float, nullable=False, default=0.0)
    balance_variance = Column(Float, nullable=False, default=0.0)

    pdf_data = Column(LargeBinary, nullable=False)
    xlsx_data = Column(LargeBinary, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (
        Index("ix_pdf_conversion_logs_created_at", "created_at"),
        Index("ix_pdf_conversion_logs_status", "status"),
    )
