import io
from pypdf import PdfReader

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Reads a PDF file from memory and extracts all text."""
    # Load the PDF file from the bytes the user uploaded
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    
    # Loop through every page and pull the text
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + " \n"
            
    return text