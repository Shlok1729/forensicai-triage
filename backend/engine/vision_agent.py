import os
import base64
import json
from io import BytesIO
from pdf2image import convert_from_bytes
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_with_gpt4o(file_bytes: bytes):
    """The ULTRA Tier: Converts document to images and uses GPT-4o Vision to extract PII perfectly."""
    print("🚀 Engaging GPT-4o Vision Agent (ULTRA Accuracy)...")
    
    # 1. Convert PDF or Image to Base64 (GPT-4o Vision reads images natively)
    try:
        images = convert_from_bytes(file_bytes)
        first_page = images[0] # For the prototype, we scan the first page
        buffered = BytesIO()
        first_page.save(buffered, format="JPEG")
        base64_image = base64.b64encode(buffered.getvalue()).decode('utf-8')
    except Exception as e:
        from PIL import Image
        try:
            img = Image.open(BytesIO(file_bytes))
            buffered = BytesIO()
            img.convert("RGB").save(buffered, format="JPEG")
            base64_image = base64.b64encode(buffered.getvalue()).decode('utf-8')
        except Exception as img_err:
            print(f"Failed to decode file as PDF or Image: {e}, {img_err}")
            return []
    
    # 3. The Forensic System Prompt (This is the secret sauce!)
    system_prompt = """
    You are an expert Cyber Forensic AI. Read this document carefully, including extremely messy cursive handwriting.
    Extract all Personally Identifiable Information (PII) and Protected Health Information (PHI).
    
    You MUST return ONLY a raw JSON array of objects. Do not include markdown formatting like ```json.
    
    Each object must strictly have these 3 keys:
    1. "type": Must be one of ["Person Name", "SSN", "Credit Card", "Email Address", "Phone Number", "Medical Details"]
    2. "value": The extracted text.
    3. "associated_person": The name of the person this data belongs to. If the type is "Person Name", set this to "N/A".
    
    Example output:
    [
      {"type": "Person Name", "value": "Mr. Sachin Sansare", "associated_person": "N/A"},
      {"type": "Medical Details", "value": "Tab. Augmentin 625mg", "associated_person": "Mr. Sachin Sansare"}
    ]
    """

    # 4. Call the OpenAI API
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Extract the PII and PHI from this document."},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
                    ]
                }
            ],
            max_tokens=1000,
            temperature=0.0 # Keep it highly factual, no hallucinating!
        )
        
        # 5. Parse the returned JSON text directly into a Python list
        raw_json_string = response.choices[0].message.content.strip()
        
        # Clean up any accidental markdown OpenAI might sneak in
        if raw_json_string.startswith("```json"):
            raw_json_string = raw_json_string[7:-3]
            
        extracted_data = json.loads(raw_json_string)
        return extracted_data
        
    except Exception as e:
        print(f"GPT-4o Extraction Failed: {e}")
        return []