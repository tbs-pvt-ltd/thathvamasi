"""
Contact API endpoints for Thathvamasi Business Solutions
"""

import logging
import os
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, TypeAdapter, ValidationError as PydanticValidationError
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from fastapi.responses import FileResponse, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.core.database import get_db
from app.models.contact_model import ContactEnquiry, CareerResumeFile
from app.core.security import check_admin_permissions, limiter
from app.services.file_upload_service import file_upload_service

_EMAIL_ADAPTER = TypeAdapter(EmailStr)
_RESUMES_DIR = os.path.realpath("app/static/uploads/resumes")

router = APIRouter(tags=["contact"])
logger = logging.getLogger(__name__)


class EnquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    email: EmailStr
    mobile: Optional[str] = Field(None, max_length=50)
    subject: Optional[str] = Field("General Enquiry", max_length=255)
    message: str = Field(..., min_length=5, max_length=5000)


class EnquiryResponse(BaseModel):
    id: UUID
    name: str
    email: str
    mobile: Optional[str]
    subject: str
    message: str
    status: str
    created_at: str

    class Config:
        from_attributes = True


@router.get("/")
async def contact_info():
    """Get corporate contact details"""
    return {
        "company": "Thathvamasi Business Solutions",
        "headquarters": "D.No. 145, 2nd Floor, 5th Street, Gandipuram, Coimbatore - 641012, Tamil Nadu, India",
        "phone": "+91 70101 43762",
        "working_hours": "Monday - Saturday: 9:00 AM - 6:30 PM IST"
    }


@router.post("/enquiry")
@limiter.limit("10/minute")
async def submit_enquiry(
    request: Request,
    enquiry: EnquiryCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Submit an enquiry from the website contact form
    """
    try:
        new_enquiry = ContactEnquiry(
            name=enquiry.name.strip(),
            email=enquiry.email.strip().lower(),
            mobile=enquiry.mobile.strip() if enquiry.mobile else None,
            subject=enquiry.subject.strip() if enquiry.subject else "General Enquiry",
            message=enquiry.message.strip(),
            status="new"
        )
        db.add(new_enquiry)
        if upload_res.get("storage_type") != "cloudinary" and upload_res.get("file_path") and os.path.isfile(upload_res["file_path"]):
            with open(upload_res["file_path"], "rb") as rf:
                db.add(CareerResumeFile(
                    filename=upload_res["saved_filename"],
                    content_type=upload_res.get("file_type") or resume.content_type or "application/pdf",
                    data=rf.read(),
                ))
        await db.commit()
        await db.refresh(new_enquiry)

        return {
            "success": True,
            "message": "Enquiry registered successfully. Our team will connect with you shortly.",
            "data": {
                "id": str(new_enquiry.id),
                "name": new_enquiry.name,
                "email": new_enquiry.email,
                "subject": new_enquiry.subject,
                "status": new_enquiry.status,
                "created_at": new_enquiry.created_at.isoformat()
            }
        }
    except Exception:
        logger.exception("Failed to save enquiry")
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit enquiry"
        )


@router.get("/enquiries")
async def list_enquiries(
    db: AsyncSession = Depends(get_db),
    admin=Depends(check_admin_permissions)
):
    """
    List all enquiries for the admin console
    """
    try:
        stmt = select(ContactEnquiry).order_by(desc(ContactEnquiry.created_at)).limit(100)
        result = await db.execute(stmt)
        enquiries = result.scalars().all()

        data = []
        for e in enquiries:
            data.append({
                "id": str(e.id),
                "name": e.name,
                "email": e.email,
                "mobile": e.mobile or "Not Provided",
                "subject": e.subject,
                "message": e.message,
                "status": e.status,
                "date": e.created_at.strftime("%b %d, %Y") if e.created_at else ""
            })

        return {
            "success": True,
            "count": len(data),
            "data": data
        }
    except Exception:
        logger.exception("Failed to list enquiries")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve enquiries"
        )


@router.post("/career-apply")
@limiter.limit("10/minute")
async def submit_career_application(
    request: Request,
    name: str = Form(..., min_length=2, max_length=255),
    email: str = Form(..., max_length=255),
    mobile: str = Form(..., min_length=8, max_length=50),
    college: Optional[str] = Form(None, max_length=255),
    stream: Optional[str] = Form(None, max_length=150),
    year: Optional[str] = Form(None, max_length=80),
    github: Optional[str] = Form(None, max_length=500),
    current_location: Optional[str] = Form(None, max_length=180),
    experience: Optional[str] = Form(None, max_length=120),
    notice_period: Optional[str] = Form(None, max_length=120),
    current_company: Optional[str] = Form(None, max_length=255),
    portfolio: Optional[str] = Form(None, max_length=500),
    projects: Optional[str] = Form(None, max_length=4000),
    skills: Optional[str] = Form(None, max_length=500),
    onsite_confirmed: Optional[str] = Form("Yes", max_length=50),
    role_ref: str = Form("TBS-ENG-JFS-2026", max_length=80),
    role_title: str = Form("Software Development Engineer (Junior Full-Stack Developer)", max_length=180),
    resume: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """
    Accept a campus/career job application with resume upload and store it for admin review.
    """
    try:
        clean_email = str(_EMAIL_ADAPTER.validate_python(email.strip())).lower()
    except PydanticValidationError:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please enter a valid email address."
        )

    if not resume or not resume.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please attach your resume (PDF, DOC, or DOCX)."
        )

    try:
        upload_res = await file_upload_service.upload_resume(
            file=resume,
            candidate_name=name.strip(),
            metadata={"role_ref": role_ref.strip(), "email": clean_email},
        )
        resume_ref = (
            upload_res.get("url")
            if upload_res.get("storage_type") == "cloudinary"
            else f"/api/contact/resumes/{upload_res['saved_filename']}"
        )

        lines = [
            f"Role: {role_title.strip()} ({role_ref.strip()})",
        ]
        if college and college.strip():
            lines.append(f"College / Placement Cell: {college.strip()}")
        if stream and stream.strip():
            year_part = f" — {year.strip()}" if year and year.strip() else ""
            lines.append(f"Stream & Year: {stream.strip()}{year_part}")
        if github and github.strip():
            lines.append(f"GitHub Profile: {github.strip()}")
        if current_location and current_location.strip():
            lines.append(f"Current Location: {current_location.strip()}")
        if experience and experience.strip():
            lines.append(f"Total Experience: {experience.strip()}")
        if notice_period and notice_period.strip():
            lines.append(f"Notice Period / Availability: {notice_period.strip()}")
        if current_company and current_company.strip():
            lines.append(f"Current / Previous Company: {current_company.strip()}")
        if portfolio and portfolio.strip():
            lines.append(f"LinkedIn / Portfolio: {portfolio.strip()}")
        if skills and skills.strip():
            lines.append(f"Key Skills: {skills.strip()}")
        lines.extend([
            f"Coimbatore On-Site (Mon–Sat): {onsite_confirmed or 'Yes'}",
            f"Resume File: {upload_res.get('original_filename') or resume.filename}",
            f"Resume Download: {resume_ref}",
        ])
        if projects and projects.strip():
            lines.extend(["", "Live Project Links & Summary:", projects.strip()])

        subject = f"Careers: {role_title.strip()} ({role_ref.strip()})"[:255]
        new_enquiry = ContactEnquiry(
            name=name.strip(),
            email=clean_email,
            mobile=mobile.strip(),
            subject=subject,
            message="\n".join(lines),
            status="new",
        )
        db.add(new_enquiry)
        if upload_res.get("storage_type") != "cloudinary" and upload_res.get("file_path") and os.path.isfile(upload_res["file_path"]):
            with open(upload_res["file_path"], "rb") as rf:
                db.add(CareerResumeFile(
                    filename=upload_res["saved_filename"],
                    content_type=upload_res.get("file_type") or resume.content_type or "application/pdf",
                    data=rf.read(),
                ))
        await db.commit()
        await db.refresh(new_enquiry)

        return {
            "success": True,
            "message": "Application received successfully. Our team will review your application.",
            "data": {
                "id": str(new_enquiry.id),
                "name": new_enquiry.name,
                "email": new_enquiry.email,
                "subject": new_enquiry.subject,
                "resume_url": resume_ref,
                "created_at": new_enquiry.created_at.isoformat(),
            },
        }
    except HTTPException:
        raise
    except Exception:
        logger.exception("Failed to submit career application")
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit application"
        )


@router.get("/resumes/{filename}")
async def download_career_resume(
    filename: str,
    db: AsyncSession = Depends(get_db),
    admin=Depends(check_admin_permissions),
):
    """
    Download an uploaded applicant resume (admin-authenticated only).
    Checks local disk first and falls back to PostgreSQL backup storage.
    """
    safe_name = os.path.basename(filename)
    target = os.path.realpath(os.path.join(_RESUMES_DIR, safe_name))
    if safe_name and os.path.commonpath([_RESUMES_DIR, target]) == _RESUMES_DIR and os.path.isfile(target):
        return FileResponse(target, filename=safe_name)

    if safe_name:
        res = await db.execute(select(CareerResumeFile).where(CareerResumeFile.filename == safe_name))
        stored = res.scalar_one_or_none()
        if stored:
            return Response(
                content=stored.data,
                media_type=stored.content_type or "application/pdf",
                headers={"Content-Disposition": f'inline; filename="{safe_name}"'},
            )

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Resume file not found"
    )