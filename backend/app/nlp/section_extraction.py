"""
Resume section extraction.

Detects common sections:
- Skills
- Education
- Experience
- Projects
- Certifications
"""

import re

from .models import ResumeSections


SECTION_HEADERS = {
    "skills": [
        "skills",
        "technical skills",
        "core competencies",
        "key skills",
    ],

    "education": [
        "education",
        "academic background",
        "academic qualifications",
    ],

    "experience": [
        "experience",
        "work experience",
        "professional experience",
        "employment history",
    ],

    "projects": [
        "projects",
        "academic projects",
        "personal projects",
    ],

    "certifications": [
        "certifications",
        "certificates",
        "licenses & certifications",
    ],
}


def _build_header_pattern():

    headers = [
        header
        for values in SECTION_HEADERS.values()
        for header in values
    ]

    headers.sort(key=len, reverse=True)

    escaped = [re.escape(header) for header in headers]

    pattern = (
        r"^\s*(?:"
        + "|".join(escaped)
        + r")\s*:?\s*$"
    )

    return re.compile(
        pattern,
        re.IGNORECASE | re.MULTILINE,
    )


HEADER_PATTERN = _build_header_pattern()


def _canonical_section(header: str) -> str:

    header = header.strip()
    header = header.rstrip(":")
    header = header.strip().lower()

    for canonical, variants in SECTION_HEADERS.items():

        if header in variants:
            return canonical

    return "other"


def extract_sections(text: str) -> ResumeSections:

    sections = ResumeSections(
        raw_text=text
    )

    if not text:
        return sections

    matches = list(
        HEADER_PATTERN.finditer(text)
    )

    if not matches:
        return sections

    for index, match in enumerate(matches):

        section = _canonical_section(
            match.group(0)
        )

        start = match.end()

        if index + 1 < len(matches):
            end = matches[index + 1].start()
        else:
            end = len(text)

        content = text[start:end].strip()

        if section == "skills":
            sections.skills = content

        elif section == "education":
            sections.education = content

        elif section == "experience":
            sections.experience = content

        elif section == "projects":
            sections.projects = content

        elif section == "certifications":
            sections.certifications = content

    return sections