"""
Tools API endpoints (PDF Bank Statement -> Single-Worksheet Excel converter).
Files are processed strictly in memory / ephemeral temp file and immediately removed.
"""

import base64
import logging
import os
import re
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile, status
from fastapi.responses import Response

from app.core.security import limiter
from app.services.bank_statement_parser import convert_pdf_bytes_to_excel

router = APIRouter(tags=["tools"])
logger = logging.getLogger(__name__)

MAX_PDF_BYTES = 15 * 1024 * 1024  # 15 MB


def _safe_output_filename(original_name: str) -> str:
    stem = os.path.splitext(os.path.basename(original_name or "statement.pdf"))[0]
    clean = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("_") or "statement"
    return f"Output_{clean}.xlsx"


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


@router.post("/pdf-to-excel")
@limiter.limit("15/minute")
async def pdf_to_excel_preview(
    request: Request,
    file: UploadFile = File(...),
    password: Optional[str] = Form(None),
):
    """
    Convert a PDF bank statement to a single-worksheet Excel workbook ("Bank Details").
    Returns parsed preview rows, balance reconciliation, and base64-encoded .xlsx data.
    """
    pdf_bytes = await _read_and_validate_pdf(file)
    out_name = _safe_output_filename(file.filename)
    try:
        result = convert_pdf_bytes_to_excel(pdf_bytes, password=(password or "").strip() or None)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception:
        logger.exception("PDF to Excel conversion failed")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not process this PDF file.")

    return {
        "success": True,
        "filename": out_name,
        "sheet_name": "Bank Details",
        "strategy": result["strategy"],
        "reconciliation": result["reconciliation"],
        "transactions": result["transactions"],
        "xlsx_base64": base64.b64encode(result["xlsx_bytes"]).decode("ascii"),
    }


@router.post("/pdf-to-excel/download")
@limiter.limit("15/minute")
async def pdf_to_excel_download(
    request: Request,
    file: UploadFile = File(...),
    password: Optional[str] = Form(None),
):
    """Direct binary download endpoint returning the single-sheet Output_*.xlsx file."""
    pdf_bytes = await _read_and_validate_pdf(file)
    out_name = _safe_output_filename(file.filename)
    try:
        result = convert_pdf_bytes_to_excel(pdf_bytes, password=(password or "").strip() or None)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception:
        logger.exception("PDF to Excel download failed")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not process this PDF file.")

    return Response(
        content=result["xlsx_bytes"],
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{out_name}"'},
    )

