import io
import numpy as np
import cv2
from pypdf import PdfReader
from pdf2image import convert_from_bytes
import easyocr

# Load the Deep Learning AI (Local & Air-Gapped)
reader_ai = easyocr.Reader(['en'], gpu=False)

def preprocess_image_for_ocr(img_array):
    """Computer Vision Agent: Cleans and sharpens the image before AI reads it."""
    
    # 1. Resize the image to be 2x larger (Crucial for cursive/tiny handwriting)
    img_resized = cv2.resize(img_array, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
    
    # 2. Convert to Grayscale (Removes background colors)
    gray = cv2.cvtColor(img_resized, cv2.COLOR_RGB2GRAY)
    
    # 3. Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
    # This acts like a "Scanner Filter" - it removes shadows and makes pen ink super dark
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
    enhanced_img = clahe.apply(gray)
    
    return enhanced_img

def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    
    # 1. Standard text extraction (Super Fast for digital PDFs)
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + " \n"
    except Exception as e:
        print(f"Standard extraction failed: {e}")
            
    # 2. The Deep Learning + Computer Vision Pipeline
    if len(text.strip()) < 50:
        print("Detected image/handwriting! Engaging Computer Vision & EasyOCR...")
        text = "" 
        
        images = convert_from_bytes(file_bytes)
        
        for i, image in enumerate(images):
            print(f"Enhancing and Scanning page {i+1}...")
            
            # Convert raw PDF image to NumPy array
            raw_img_array = np.array(image)
            
            # RUN THE COMPUTER VISION AGENT!
            clean_img = preprocess_image_for_ocr(raw_img_array)
            
            # Feed the perfectly cleaned image to the Deep Learning AI
            results = reader_ai.readtext(clean_img, detail=0, paragraph=True)
            
            for paragraph in results:
                text += paragraph + " \n"
            
    return text