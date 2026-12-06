import os

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.resume import Resume
from app.models.candidate import Candidate
from app.services.pdf_service import extract_text_from_pdf
from app.utils.file_handler import save_file
from app.nlp.pipeline import parse_resume_text


router = APIRouter(
    prefix="/resumes",
    tags=["Resumes"]
)


@router.post("/upload")
def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # ---------------------------------------------------------
    # 1. Validate file
    # ---------------------------------------------------------

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is missing"
        )

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    # ---------------------------------------------------------
    # 2. Save PDF
    # ---------------------------------------------------------

    file_path = save_file(file)

    # ---------------------------------------------------------
    # 3. Extract text from PDF
    # ---------------------------------------------------------

    text = extract_text_from_pdf(file_path)

    if not text:
        os.remove(file_path)

        raise HTTPException(
            status_code=400,
            detail="Could not extract text from PDF"
        )

    # ---------------------------------------------------------
    # 4. Run NLP resume parser
    # ---------------------------------------------------------

    parsed_resume = parse_resume_text(text)

    candidate_name = parsed_resume.contact.name
    candidate_email = parsed_resume.contact.email

    # ---------------------------------------------------------
    # 5. Create candidate
    # ---------------------------------------------------------

    candidate = Candidate(
        name=candidate_name,
        email=candidate_email
    )

    db.add(candidate)
    db.commit()
    db.refresh(candidate)

    # ---------------------------------------------------------
    # 6. Create resume record
    # ---------------------------------------------------------

    resume = Resume(
        candidate_id=candidate.id,
        file_path=file_path,
        extracted_text=text
    )

    db.add(resume)
    db.commit()
    db.refresh(resume)

    # ---------------------------------------------------------
    # 7. Return result
    # ---------------------------------------------------------

    return {
        "message": "Resume uploaded successfully",
        "resume_id": resume.id,
        "candidate_id": candidate.id,
        "candidate_name": candidate_name,
        "candidate_email": candidate_email,
        "extracted_skills": parsed_resume.skills
    }
    
@router.get("/")
def get_resumes(db: Session = Depends(get_db)):
    resumes = db.query(Resume).all()

    results = []

    for resume in resumes:
        candidate = (
            db.query(Candidate)
            .filter(Candidate.id == resume.candidate_id)
            .first()
        )

        results.append({
            "id": resume.id,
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
            "file_path": resume.file_path
        })

    return results