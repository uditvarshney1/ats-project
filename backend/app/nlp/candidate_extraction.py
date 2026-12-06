"""
Candidate information extraction.

Extracts:
- Name
- Email
- Phone
- Resume sections
- Skills
"""

import re
from typing import Optional

from .models import ContactInfo, ParsedResume
from .text_cleaning import clean_text
from .section_extraction import extract_sections
from .skill_extraction import extract_skills



EMAIL_RE = re.compile(
    r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
)

PHONE_RE = re.compile(
    r"\+?\d[\d\s\-\(\)]{8,14}\d"
)


def extract_email(text: str) -> Optional[str]:
    """Extract the first email address."""

    if not text:
        return None

    match = EMAIL_RE.search(text)

    if match:
        return match.group(0)

    return None


def extract_phone(text: str) -> Optional[str]:
    """Extract a phone number from resume text."""

    if not text:
        return None

    for match in PHONE_RE.finditer(text):

        candidate = match.group(0)

        digits = re.sub(r"\D", "", candidate)

        # Phone numbers should normally contain 10-13 digits.
        if not 10 <= len(digits) <= 13:
            continue

        # Avoid treating roll numbers, enrollment numbers,
        # registration numbers, etc. as phone numbers.
        nearby_text = text[max(0, match.start() - 40):match.start()].lower()

        blocked_labels = [
            "rollno",
            "roll no",
            "enrollmentno",
            "enrollment no",
            "registrationno",
            "registration no",
            "roll number",
            "enrollment number",
        ]

        if any(label in nearby_text for label in blocked_labels):
            continue

        return candidate.strip()

    return None


def extract_name(text: str) -> Optional[str]:
    """
    Extract candidate name from resume text.

    Supports formats such as:

    Name:
    UDIT VARSHNEY

    or:

    Name
    :
    UDIT VARSHNEY

    or:

    Name: UDIT VARSHNEY
    """

    if not text:
        return None

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    name_labels = {
        "name",
        "candidate name",
        "full name",
        "candidate",
    }

    # ---------------------------------------------------------
    # 1. Explicit name label
    # ---------------------------------------------------------
    for index, line in enumerate(lines):

        normalized = line.rstrip(":").strip().lower()

        if normalized not in name_labels:
            continue

        # Format:
        # Name: UDIT VARSHNEY
        if ":" in line:
            value = line.split(":", 1)[1].strip()

            if _looks_like_name(value):
                return value

        # Format:
        # Name
        # :
        # UDIT VARSHNEY
        next_index = index + 1

        if next_index < len(lines) and lines[next_index] == ":":
            next_index += 1

        if next_index < len(lines):
            candidate_name = lines[next_index].strip()

            if _looks_like_name(candidate_name):
                return candidate_name

    # ---------------------------------------------------------
    # 2. Fallback heuristic
    # ---------------------------------------------------------
    excluded = {
        "resume",
        "curriculum vitae",
        "cv",
        "profile",
        "skills",
        "education",
        "experience",
        "projects",
        "aktu-one-view",
        "student result",
        "type",
        "name",
        "code",
        "semester",
        "theory",
        "practical",
    }

    for line in lines[:30]:

        if line.lower() in excluded:
            continue

        if "@" in line:
            continue

        if "http" in line.lower():
            continue

        if re.search(r"\d{3,}", line):
            continue

        if _looks_like_name(line):
            return line

    return None


def _looks_like_name(value: str) -> bool:
    """
    Check whether a string looks like a person's name.
    """

    if not value:
        return False

    words = value.split()

    # Most names have 2-4 words.
    if not 2 <= len(words) <= 4:
        return False

    if any(char.isdigit() for char in value):
        return False

    if "@" in value or "http" in value.lower():
        return False

    # Reject very short words that are unlikely to be names.
    if any(len(word) < 2 for word in words):
        return False

    if not all(
        word and word[0].isalpha()
        for word in words
    ):
        return False

    return True


def extract_contact_info(text: str) -> ContactInfo:
    """Extract name, email and phone."""

    return ContactInfo(
        name=extract_name(text),
        email=extract_email(text),
        phone=extract_phone(text),
    )


def parse_resume_text(raw_text: str) -> ParsedResume:
    """
    Convert raw resume text into structured information.

    Pipeline:

    raw text
        ↓
    clean text
        ↓
    contact extraction
        ↓
    section extraction
        ↓
    skill extraction
        ↓
    ParsedResume
    """

    cleaned = clean_text(raw_text)

    contact = extract_contact_info(cleaned)

    sections = extract_sections(cleaned)

    # Prefer the dedicated Skills section.
    if sections.skills:
        skill_source = sections.skills
    else:
        skill_source = cleaned

    skills = extract_skills(skill_source)

    return ParsedResume(
        contact=contact,
        sections=sections,
        skills=skills,
    )