from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.job import JobDescription
from app.models.resume import Resume
from app.models.candidate import Candidate
from app.models.screening import ScreeningResult
from app.services.scoring_service import calculate_score

router = APIRouter(
    prefix="/screening",
    tags=["Screening"]
)


@router.post("/{job_id}")
def run_screening(
    job_id: int,
    db: Session = Depends(get_db)
):
    job = (
        db.query(JobDescription)
        .filter(JobDescription.id == job_id)
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    if not job.required_skills:
        raise HTTPException(
            status_code=400,
            detail="Job must have required skills"
        )

    resumes = db.query(Resume).all()

    if not resumes:
        raise HTTPException(
            status_code=404,
            detail="No resumes available"
        )

    # Remove previous screening results for this job
    db.query(ScreeningResult).filter(
        ScreeningResult.job_id == job_id
    ).delete()

    results = []

    for resume in resumes:

        scoring_result = calculate_score(
            resume.extracted_text,
            job.description,
            job.required_skills
        )

        candidate = (
            db.query(Candidate)
            .filter(
                Candidate.id == resume.candidate_id
            )
            .first()
        )

        result = ScreeningResult(
            job_id=job_id,
            candidate_id=resume.candidate_id,
            score=scoring_result["score"],
            matched_skills=", ".join(
                scoring_result["matched_skills"]
            ),
            missing_skills=", ".join(
                scoring_result["missing_skills"]
            )
        )

        db.add(result)

        results.append({
            "candidate_id": resume.candidate_id,
            "candidate_name": (
                candidate.name
                if candidate
                else None
            ),
            "candidate_email": (
                candidate.email
                if candidate
                else None
            ),
            "score": scoring_result["score"],
            "matched_skills": scoring_result[
                "matched_skills"
            ],
            "missing_skills": scoring_result[
                "missing_skills"
            ],
            "skill_score": scoring_result[
                "skill_score"
            ],
            "similarity_score": scoring_result[
                "similarity_score"
            ]
        })

    db.commit()

    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return {
        "message": "Screening completed",
        "job_id": job_id,
        "job_title": job.title,
        "total_candidates": len(results),
        "results": results
    }


@router.get("/{job_id}")
def get_screening_results(
    job_id: int,
    db: Session = Depends(get_db)
):
    job = (
        db.query(JobDescription)
        .filter(JobDescription.id == job_id)
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    screening_results = (
        db.query(ScreeningResult)
        .filter(
            ScreeningResult.job_id == job_id
        )
        .order_by(
            ScreeningResult.score.desc()
        )
        .all()
    )

    results = []

    for result in screening_results:

        candidate = (
            db.query(Candidate)
            .filter(
                Candidate.id == result.candidate_id
            )
            .first()
        )

        results.append({
            "candidate_id": result.candidate_id,
            "candidate_name": (
                candidate.name
                if candidate
                else None
            ),
            "candidate_email": (
                candidate.email
                if candidate
                else None
            ),
            "score": result.score,
            "matched_skills": (
                result.matched_skills
            ),
            "missing_skills": (
                result.missing_skills
            )
        })

    return {
        "job_id": job.id,
        "job_title": job.title,
        "total_candidates": len(results),
        "results": results
    }