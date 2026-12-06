from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine

# Import models so SQLAlchemy knows about all tables
from app.models import (
    JobDescription,
    Candidate,
    Resume,
    ScreeningResult,
    Skill
)

from app.routers import (
    job_router,
    resume_router,
    screening_router,
    dashboard_router,
    candidate_router
)


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="AI-Powered Resume Screening ATS",
    description="B.Tech CSE Mini Project",
    version="1.0.0"
)


# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Routers
app.include_router(job_router.router)
app.include_router(resume_router.router)
app.include_router(screening_router.router)
app.include_router(dashboard_router.router)
app.include_router(candidate_router.router)

@app.get("/")
def root():
    return {
        "message": "AI-Powered Resume Screening ATS API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }