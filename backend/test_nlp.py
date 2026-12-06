import fitz

pdf_path = r"C:\Users\uditv\Downloads\gate scorecard.pdf"

doc = fitz.open(pdf_path)

print("Number of pages:", len(doc))

for i, page in enumerate(doc):
    print(f"Page {i + 1}:")
    print("  Text length:", len(page.get_text("text")))
    print("  Images:", len(page.get_images(full=True)))

doc.close()