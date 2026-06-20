import io
from pypdf import PdfReader
import pytesseract
from pdf2image import convert_from_bytes

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Reads a PDF file. If it's a scanned image, it uses OCR."""
    text = ""
    
    # 1. Try standard text extraction first (Super Fast)
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + " \n"
    except Exception as e:
        print(f"Standard extraction failed: {e}")
            
    # 2. The OCR Fallback (For Scanned Documents and Images)
    # If standard extraction found less than 50 characters, it's likely a scanned image!
    if len(text.strip()) < 50:
        print("Detected scanned document! Engaging Tesseract OCR Engine...")
        text = "" # Reset text
        
        # Convert the PDF pages into actual images (JPEG/PNG) in memory
        images = convert_from_bytes(file_bytes)
        
        # Run the Google Tesseract Vision AI on every single image
        for i, image in enumerate(images):
            print(f"Scanning page {i+1} with OCR...")
            page_text = pytesseract.image_to_string(image)
            text += page_text + " \n"
            
    return text