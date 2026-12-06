from app.nlp.text_extraction import extract_text_from_pdf


pdf_path = r"C:\Users\uditv\Downloads\result of all semester aktu.pdf"

text = extract_text_from_pdf(pdf_path)

print("\n========== EXTRACTED TEXT ==========\n")
print(text)