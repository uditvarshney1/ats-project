from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class ContactInfo:
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


@dataclass
class ResumeSections:
    skills: str = ""
    education: str = ""
    experience: str = ""
    projects: str = ""
    certifications: str = ""
    raw_text: str = ""


@dataclass
class ParsedResume:
    contact: ContactInfo
    sections: ResumeSections
    skills: List[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "name": self.contact.name,
            "email": self.contact.email,
            "phone": self.contact.phone,
            "skills": self.skills,
            "education": self.sections.education,
            "experience": self.sections.experience,
            "projects": self.sections.projects,
            "certifications": self.sections.certifications,
        }