from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.candidate import Candidate
from app.models.resume import Resume
from app.models.job import JobDescription
from app.models.screening import ScreeningResult

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    return {
        "candidates": db.query(Candidate).count(),
        "resumes": db.query(Resume).count(),
        "jobs": db.query(JobDescription).count(),
        "screening": db.query(ScreeningResult).count()
    }