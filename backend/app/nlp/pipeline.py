from pathlib import Path
from typing import Union

from .models import ParsedResume
from .text_extraction import extract_text_from_pdf
from .candidate_extraction import parse_resume_text


def parse_resume_pdf(source: Union[str, Path, bytes]) -> ParsedResume:
    """
    Complete resume processing pipeline.

    PDF
      ↓
    Text extraction
      ↓
    Text cleaning
      ↓
    Section extraction
      ↓
    Skill extraction
      ↓
    Structured resume
    """

    raw_text = extract_text_from_pdf(source)

    return parse_resume_text(raw_text)