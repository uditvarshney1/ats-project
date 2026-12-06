"""
Skill extraction using a controlled dictionary.

The matching is:
- case-insensitive
- deterministic
- boundary-aware
"""

import re
from typing import Dict, List, Pattern

from .skill_dictionary import SKILL_DICTIONARY


def _build_skill_patterns() -> Dict[str, Pattern]:
    patterns = {}

    for skill in SKILL_DICTIONARY:

        escaped = re.escape(skill)

        pattern = re.compile(
            r"(?<![a-zA-Z0-9])"
            + escaped
            + r"(?![a-zA-Z0-9])",
            re.IGNORECASE,
        )

        patterns[skill] = pattern

    return patterns


SKILL_PATTERNS = _build_skill_patterns()


def extract_skills(text: str) -> List[str]:
    """Extract skills from text."""

    if not text:
        return []

    found = set()

    for skill, pattern in SKILL_PATTERNS.items():

        if pattern.search(text):
            found.add(skill)

    return sorted(found)