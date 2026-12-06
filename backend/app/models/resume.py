from sqlalchemy import Column, Integer, String, ForeignKey, Text
from app.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"))
    file_path = Column(String, nullable=False)
    extracted_text = Column(Text, nullable=False)