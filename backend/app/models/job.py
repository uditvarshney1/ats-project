from sqlalchemy import Column, Integer, String, Text
from app.database import Base


class JobDescription(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    required_skills = Column(Text, nullable=False)
    preferred_skills = Column(Text, nullable=True)