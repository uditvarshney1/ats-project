import fitz


def extract_text_from_pdf(file_path: str) -> str:
    try:
        document = fitz.open(file_path)

        text = ""

        for page in document:
            text += page.get_text()

        document.close()

        return text.strip()

    except Exception as e:
        print(f"PDF extraction error: {e}")
        return ""