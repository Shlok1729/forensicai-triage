from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from engine.pii_detector import analyze_text

app = FastAPI(title="Forensic AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create a data model for testing text
class TextPayload(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"status": "online"}

# New Endpoint to Test the AI Engine!
@app.post("/api/analyze-text")
def analyze_sample_text(payload: TextPayload):
    # Send the text to our AI engine
    results = analyze_text(payload.text)
    
    return {
        "status": "Success",
        "pii_found_count": len(results),
        "data": results
    }