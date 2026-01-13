import pdfplumber

pdf_path = "Mini-projet-Spring-Boot-iit-s1-25-26 (2).pdf"

with pdfplumber.open(pdf_path) as pdf:
    full_text = ""
    for page in pdf.pages:
        text = page.extract_text()
        if text:
            text = text.encode("utf-8", errors="ignore").decode("utf-8")
            full_text += text + "\n"

print(full_text)
