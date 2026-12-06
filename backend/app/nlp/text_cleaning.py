"""
Text cleaning utilities for resume processing.
"""

import re
import unicodedata


MULTI_SPACE_RE = re.compile(r"[ \t]+")

MULTI_NEWLINE_RE = re.compile(r"\n{2,}")

BULLET_RE = re.compile(
    r"^[\u2022\u25CF\u25AA\-\*\u2013]\s*",
    re.MULTILINE,
)


def clean_text(text: str) -> str:
    """
    Clean resume text while preserving line structure.
    """

    if not text:
        return ""

    text = unicodedata.normalize("NFKC", text)

    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")

    text = BULLET_RE.sub("", text)

    text = MULTI_SPACE_RE.sub(" ", text)

    lines = []

    for line in text.split("\n"):
        lines.append(line.strip())

    text = "\n".join(lines)

    text = MULTI_NEWLINE_RE.sub("\n\n", text)

    return text.strip()


def normalize_text(text: str) -> str:
    """
    Create a normalized version suitable for matching.
    """

    if not text:
        return ""

    text = text.lower()

    text = re.sub(
        r"[^a-z0-9\s\+\#\.\,\-/]",
        "",
        text,
    )

    text = MULTI_SPACE_RE.sub(" ", text)

    return text.strip()