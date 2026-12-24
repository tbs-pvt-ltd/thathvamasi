"""
Tools API endpoints (PDF Bank Statement -> Single-Worksheet Excel converter).
Saves every uploaded input PDF, generated Excel output, and reconciliation metadata
to PostgreSQL so admins can review and download them inside the Admin Console.
"""

import base64
import logging
import os
import re
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from fastapi.responses import Response
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import check_admin_permissions, limiter
from app.models.tools_model import PdfConversionLog
from app.services.bank_statement_parser import convert_pdf_bytes_to_excel

router = APIRouter(tags=["tools"])
logger = logging.getLogger(__name__)

MAX_PDF_BYTES = 15 * 1024 * 1024  # 15 MB


def _safe_output_filename(original_name: str) -> str:
    stem = os.path.splitext(os.path.basename(original_name or "statement.pdf"))[0]
    clean = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("_") or "statement"
    return f"Output_{clean}.xlsx"


def _safe_pdf_filename(original_name: str) -> str:
    base = os.path.basename(original_name or "statement.pdf")
    clean = re.sub(r"[^A-Za-z0-9._-]+", "_", base).strip("_") or "statement.pdf"
    return clean if clean.lower().endswith(".pdf") else f"{clean}.pdf"


async def _read_and_validate_pdf(file: UploadFile) -> bytes:
    if not file or not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please upload a PDF file.")
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only PDF files (.pdf) are supported.")
    data = await file.read(MAX_PDF_BYTES + 1)
    if not data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The uploaded PDF file is empty.")
    if len(data) > MAX_PDF_BYTES:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="PDF file exceeds the 15 MB limit.")
    if not data.startswith(b"%PDF-"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file contents — please upload a genuine PDF file.")
    return data


async def _save_conversion_log(
    db: AsyncSession,
    original_filename: str,
    output_filename: str,
    pdf_bytes: bytes,
    strategy: str,
    conv_status: str,
    reconciliation: Optional[dict] = None,
    xlsx_bytes: Optional[bytes] = None,
    error_message: Optional[str] = None,
) -> Optional[str]:
    rec = reconciliation or {}
    try:
        log = PdfConversionLog(
            original_filename=_safe_pdf_filename(original_filename)[:255],
            output_filename=output_filename[:255],
            file_size=len(pdf_bytes),
            strategy=strategy[:32],
            status=conv_status[:32],
            error_message=error_message,
            num_transactions=int(rec.get("num_transactions", 0) or 0),
            num_credits=int(rec.get("num_credits", 0) or 0),
            num_debits=int(rec.get("num_debits", 0) or 0),
            opening_balance=float(rec.get("opening_balance", 0.0) or 0.0),
            sum_credits=float(rec.get("sum_credits", 0.0) or 0.0),
            sum_debits=float(rec.get("sum_debits", 0.0) or 0.0),
            closing_balance=float(rec.get("closing_balance", 0.0) or 0.0),
            balance_variance=float(rec.get("balance_variance", 0.0) or 0.0),
            pdf_data=pdf_bytes,
            xlsx_data=xlsx_bytes,
        )
        db.add(log)
        await db.commit()
        await db.refresh(log)
        return str(log.id)
    except Exception:
        logger.exception("Failed to save PDF conversion log to DB")
        try:
            await db.rollback()
        except Exception:
            pass
        return None


@router.post("/pdf-to-excel")
@limiter.limit("15/minute")
async def pdf_to_excel_preview(
    request: Request,
    file: UploadFile = File(...),
    password: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """
    Convert a PDF bank statement to a single-worksheet Excel workbook ("Bank Details").
    Saves the input PDF, output Excel, and reconciliation summary to PostgreSQL.
    """
    pdf_bytes = await _read_and_validate_pdf(file)
    out_name = _safe_output_filename(file.filename)
    try:
        result = convert_pdf_bytes_to_excel(pdf_bytes, password=(password or "").strip() or None)
    except ValueError as e:
        await _save_conversion_log(
            db, file.filename, out_name, pdf_bytes,
            strategy="none", conv_status="failed", error_message=str(e),
        )
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception:
        logger.exception("PDF to Excel conversion failed")
        await _save_conversion_log(
            db, file.filename, out_name, pdf_bytes,
            strategy="none", conv_status="failed", error_message="Unexpected processing error",
        )
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not process this PDF file.")

    rec = result["reconciliation"]
    verified = bool(result.get("verified", rec.get("is_balanced")))
    problems = result.get("verification_problems") or []
    conv_status = "balanced" if verified else ("mismatch" if not rec.get("is_balanced") else "unverified")
    if not verified and out_name.startswith("Output_"):
        out_name = f"Output_UNVERIFIED_{out_name[len('Output_'):]}"
    log_id = await _save_conversion_log(
        db, file.filename, out_name, pdf_bytes,
        strategy=result["strategy"], conv_status=conv_status,
        reconciliation=rec, xlsx_bytes=result["xlsx_bytes"],
        error_message="; ".join(problems) if problems else None,
    )

    return {
        "success": True,
        "id": log_id,
        "filename": out_name,
        "sheet_name": "Bank Details",
        "strategy": result["strategy"],
        "verified": verified,
        "verification_problems": problems,
        "reconciliation": rec,
        "transactions": result["transactions"],
        "xlsx_base64": base64.b64encode(result["xlsx_bytes"]).decode("ascii"),
    }


@router.post("/pdf-to-excel/download")
@limiter.limit("15/minute")
async def pdf_to_excel_download(
    request: Request,
    file: UploadFile = File(...),
    password: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """Direct binary download endpoint returning the single-sheet Output_*.xlsx file."""
    pdf_bytes = await _read_and_validate_pdf(file)
    out_name = _safe_output_filename(file.filename)
    try:
        result = convert_pdf_bytes_to_excel(pdf_bytes, password=(password or "").strip() or None)
    except ValueError as e:
        await _save_conversion_log(
            db, file.filename, out_name, pdf_bytes,
            strategy="none", conv_status="failed", error_message=str(e),
        )
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception:
        logger.exception("PDF to Excel download failed")
        await _save_conversion_log(
            db, file.filename, out_name, pdf_bytes,
            strategy="none", conv_status="failed", error_message="Unexpected processing error",
        )
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not process this PDF file.")

    rec = result["reconciliation"]
    verified = bool(result.get("verified", rec.get("is_balanced")))
    problems = result.get("verification_problems") or []
    conv_status = "balanced" if verified else ("mismatch" if not rec.get("is_balanced") else "unverified")
    if not verified and out_name.startswith("Output_"):
        out_name = f"Output_UNVERIFIED_{out_name[len('Output_'):]}"
    await _save_conversion_log(
        db, file.filename, out_name, pdf_bytes,
        strategy=result["strategy"], conv_status=conv_status,
        reconciliation=rec, xlsx_bytes=result["xlsx_bytes"],
        error_message="; ".join(problems) if problems else None,
    )

    return Response(
        content=result["xlsx_bytes"],
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{out_name}"'},
    )


@router.get("/pdf-conversions")
async def list_pdf_conversions(
    db: AsyncSession = Depends(get_db),
    admin=Depends(check_admin_permissions),
):
    """List latest 100 PDF-to-Excel conversions for the admin console."""
    stmt = (
        select(
            PdfConversionLog.id,
            PdfConversionLog.original_filename,
            PdfConversionLog.output_filename,
            PdfConversionLog.file_size,
            PdfConversionLog.strategy,
            PdfConversionLog.status,
            PdfConversionLog.error_message,
            PdfConversionLog.num_transactions,
            PdfConversionLog.num_credits,
            PdfConversionLog.num_debits,
            PdfConversionLog.opening_balance,
            PdfConversionLog.sum_credits,
            PdfConversionLog.sum_debits,
            PdfConversionLog.closing_balance,
            PdfConversionLog.balance_variance,
            PdfConversionLog.created_at,
        )
        .order_by(desc(PdfConversionLog.created_at))
        .limit(100)
    )
    rows = (await db.execute(stmt)).all()
    data = [
        {
            "id": str(r.id),
            "original_filename": r.original_filename,
            "output_filename": r.output_filename,
            "file_size": r.file_size,
            "strategy": r.strategy,
            "status": r.status,
            "error_message": r.error_message,
            "num_transactions": r.num_transactions,
            "num_credits": r.num_credits,
            "num_debits": r.num_debits,
            "opening_balance": r.opening_balance,
            "sum_credits": r.sum_credits,
            "sum_debits": r.sum_debits,
            "closing_balance": r.closing_balance,
            "balance_variance": r.balance_variance,
            "has_xlsx": r.status != "failed",
            "date": r.created_at.strftime("%b %d, %Y %H:%M") if r.created_at else "",
        }
        for r in rows
    ]
    return {"success": True, "count": len(data), "data": data}


@router.get("/pdf-conversions/{conversion_id}/pdf")
async def download_saved_input_pdf(
    conversion_id: UUID,
    db: AsyncSession = Depends(get_db),
    admin=Depends(check_admin_permissions),
):
    """Stream the original uploaded input PDF (admin-authenticated only)."""
    row = (await db.execute(select(PdfConversionLog).where(PdfConversionLog.id == conversion_id))).scalar_one_or_none()
    if not row or not row.pdf_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PDF file not found.")
    fname = _safe_pdf_filename(row.original_filename)
    return Response(
        content=row.pdf_data,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{fname}"'},
    )


@router.get("/pdf-conversions/{conversion_id}/xlsx")
async def download_saved_output_xlsx(
    conversion_id: UUID,
    db: AsyncSession = Depends(get_db),
    admin=Depends(check_admin_permissions),
):
    """Stream the generated single-worksheet Excel file (admin-authenticated only)."""
    row = (await db.execute(select(PdfConversionLog).where(PdfConversionLog.id == conversion_id))).scalar_one_or_none()
    if not row or not row.xlsx_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Excel file not found.")
    fname = _safe_output_filename(row.original_filename)
    return Response(
        content=row.xlsx_data,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{fname}"'},
    )
