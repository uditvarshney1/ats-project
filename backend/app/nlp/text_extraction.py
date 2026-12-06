from pathlib import Path
from typing import Union


def extract_text_from_pdf(source: Union[str, Path, bytes]) -> str:
    """
    Extract text from a PDF file.

    source can be:
    - PDF file path
    - PDF bytes
    """

    try:
        import fitz
    except ImportError as exc:
        raise ImportError(
            "PyMuPDF is required. Install it using: pip install pymupdf"
        ) from exc

    try:
        if isinstance(source, (str, Path)):
            document = fitz.open(str(source))
        else:
            document = fitz.open(stream=source, filetype="pdf")

    except Exception as exc:
        raise RuntimeError(f"Failed to open PDF: {exc}") from exc

    try:
        pages = []

        for page in document:
            pages.append(page.get_text("text"))

        return "\n".join(pages)

    finally:
        document.close()