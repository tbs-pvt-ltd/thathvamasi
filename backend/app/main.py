"""
Thathvamasi Business Solutions - FastAPI Backend
Main application file
"""

import os
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routes
from app.api import blogs, auth, contact, tabledine, tools
from app.core.config import settings
from app.core.database import init_db, close_db
from app.core.security import setup_security
from app.middleware.error_handler import ErrorHandlerMiddleware, RequestValidationMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for startup and shutdown events
    """
    # Setup logging
    from app.core.logging_config import setup_logging
    setup_logging()
    
    import logging
    logger = logging.getLogger(__name__)
    
    # Startup
    logger.info("[START] Starting Thathvamasi Business Solutions Backend...")
    logger.info(f"[ENV] Environment: {settings.ENVIRONMENT}")
    logger.info(f"[DB] Database: {settings.POSTGRES_DB}@{settings.POSTGRES_HOST}:{settings.POSTGRES_PORT}")
    
    # Initialize database connection and create tables
    try:
        await init_db()
        logger.info("[OK] Database initialized successfully")
    except Exception as e:
        logger.warning(f"[WARN] Database initialization deferred: {e}. FastAPI starting in resilient mode.", exc_info=False)
    
    # Create upload directories if they don't exist
    yield
    
    # Shutdown
    logger.info("[STOP] Shutting down Thathvamasi Business Solutions Backend...")
    try:
        await close_db()
    except Exception:
        pass

# Create FastAPI application
app = FastAPI(
    title="Thathvamasi Business Solutions API",
    description="Backend API for Thathvamasi Business Solutions website",
    version="1.0.0",
    contact={
        "name": "Thathvamasi Business Solutions",
        "url": "https://thathvamasi.com",
        "email": "contact@thathvamasi.com",
    },
    lifespan=lifespan
)

# Setup security middleware
setup_security(app)

# Add custom middleware
app.add_middleware(ErrorHandlerMiddleware, debug=settings.ENVIRONMENT != "production")
app.add_middleware(RequestValidationMiddleware)

# Configure CORS last (outermost in Starlette LIFO) so error/rate-limit responses also include CORS headers.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https?://([a-z0-9-]+\.)*(tbspltd\.com|thathvamasi\.com)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Only article images are public. Older uploads (resumes and the like) must not be downloadable.
os.makedirs("app/static/uploads/blog_images", exist_ok=True)
app.mount("/static/uploads/blog_images", StaticFiles(directory="app/static/uploads/blog_images"), name="blog_images")

# Mount frontend production dist assets if built
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../frontend/dist"))
if os.path.exists(os.path.join(frontend_dist, "assets")):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="dist_assets")

# Include API routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(blogs.router, prefix="/api/blogs", tags=["Blogs"])
app.include_router(contact.router, prefix="/api/contact", tags=["Contact"])
app.include_router(tabledine.router, prefix="/api/tabledine", tags=["TableDine"])
app.include_router(tools.router, prefix="/api/tools", tags=["Tools"])

@app.get("/admin", include_in_schema=False)
@app.get("/admin/", include_in_schema=False)
async def serve_admin_portal():
    """Serve the Admin Command Center at domain.com/admin"""
    from fastapi.responses import FileResponse
    admin_dist_file = os.path.join(frontend_dist, "admin/index.html")
    if os.path.exists(admin_dist_file):
        return FileResponse(admin_dist_file)
    admin_html_file = os.path.join(frontend_dist, "admin.html")
    if os.path.exists(admin_html_file):
        return FileResponse(admin_html_file)
    admin_src_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../frontend/admin/index.html"))
    if os.path.exists(admin_src_file):
        return FileResponse(admin_src_file)
    return {
        "status": "admin_portal",
        "message": "Admin portal entry point at domain.com/admin",
        "login_api": "/api/auth/login"
    }

@app.get("/")
async def root():
    """
    Root endpoint - API status
    """
    return {
        "message": "Welcome to Thathvamasi Business Solutions API",
        "version": "1.0.0",
        "status": "operational",
        "environment": settings.ENVIRONMENT,
        "database": "PostgreSQL",
        "docs": "/docs",
        "redoc": "/redoc"
    }

@app.get("/health")
@app.get("/api/health")
async def health_check():
    """
    Health check endpoint - verifies FastAPI server is alive and operational
    """
    from datetime import datetime
    from app.core.database import engine
    
    db_status = "connected"
    try:
        async with engine.begin() as conn:
            from sqlalchemy import text
            await conn.execute(text("SELECT 1"))
    except Exception:
        logging.getLogger(__name__).warning("Health check could not reach the database", exc_info=True)
        db_status = "unavailable"
    
    return {
        "status": "healthy",
        "api": "operational",
        "timestamp": datetime.utcnow().isoformat(),
        "database": db_status,
        "environment": settings.ENVIRONMENT
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )