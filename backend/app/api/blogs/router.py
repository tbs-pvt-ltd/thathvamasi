"""
Blogs API endpoints for Thathvamasi Business Solutions
"""

import logging
import uuid
from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.core.database import get_db
from app.core.security import check_admin_permissions
from app.models.blog_model import Blog

router = APIRouter(tags=["blogs"])
logger = logging.getLogger(__name__)

DEFAULT_IMAGE = "/images/web/studio.webp"


class BlogCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    category: Optional[str] = Field("Transformation", max_length=100)
    author: Optional[str] = Field("Thathvamasi", max_length=100)
    read_time: Optional[str] = Field("4 min read", max_length=50)
    excerpt: str = Field(..., min_length=10)
    content: str = Field(..., min_length=10)
    image: Optional[str] = Field(DEFAULT_IMAGE, max_length=500)


@router.get("/")
async def list_blogs(
    db: AsyncSession = Depends(get_db)
):
    """
    List business insights and thought leadership articles
    """
    try:
        stmt = select(Blog).where(Blog.is_published.is_(True)).order_by(desc(Blog.created_at)).limit(50)
        res = await db.execute(stmt)
        blogs = res.scalars().all()

        output = []
        for b in blogs:
            output.append({
                "id": str(b.id),
                "title": b.title,
                "slug": b.slug,
                "excerpt": b.excerpt,
                "content": b.content,
                "author": b.author_name,
                "categories": b.categories,
                "readTime": f"{b.read_time_minutes or 4} min read",
                "date": b.created_at.strftime("%b %d, %Y") if b.created_at else "",
                "image": b.og_image_url or DEFAULT_IMAGE
            })

        return {
            "success": True,
            "count": len(output),
            "data": output
        }
    except Exception:
        logger.exception("Failed to fetch blog posts")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch blog posts"
        )


@router.post("/")
async def create_blog(
    data: BlogCreate,
    db: AsyncSession = Depends(get_db),
    admin=Depends(check_admin_permissions)
):
    """
    Create a new article from the admin console
    """
    try:
        slug = data.title.lower().replace(" ", "-").replace("/", "-")
        slug = "".join(c for c in slug if c.isalnum() or c == "-")[:240] + f"-{str(uuid.uuid4())[:6]}"

        blog = Blog(
            title=data.title.strip(),
            slug=slug,
            excerpt=data.excerpt.strip(),
            content=data.content.strip(),
            author_name=data.author.strip() if data.author else "Thathvamasi",
            categories=[data.category] if data.category else ["Transformation"],
            is_published=True,
            published_at=datetime.now(timezone.utc),
            read_time_minutes=4,
            og_image_url=data.image
        )
        db.add(blog)
        await db.commit()
        await db.refresh(blog)

        return {
            "success": True,
            "message": "Article published successfully",
            "data": {
                "id": str(blog.id),
                "title": blog.title,
                "slug": blog.slug,
                "author": blog.author_name,
                "date": blog.created_at.strftime("%b %d, %Y") if blog.created_at else ""
            }
        }
    except Exception:
        logger.exception("Failed to publish article")
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to publish article"
        )