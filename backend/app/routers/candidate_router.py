from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.candidate import Candidate
from app.models.resume import Resume

router = APIRouter(
    prefix="/candidates",
    tags=["Candidates"]
)


@router.get("/")
def get_candidates(db: Session = Depends(get_db)):
    candidates = db.query(Candidate).all()

    results = []

    for candidate in candidates:
        resume = (
            db.query(Resume)
            .filter(Resume.candidate_id == candidate.id)
            .first()
        )

        results.append({
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "resume_id": resume.id if resume else None
        })

    return results