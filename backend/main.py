import io
import csv
from fastapi.responses import Response
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from database.supabase_client import save_forensic_data
from engine.vision_agent import extract_with_gpt4o

app = FastAPI(title="Forensic AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "online"}

# THE NEW ENDPOINT: Handles PDF File Uploads!
@app.post("/api/analyze-document")
async def analyze_document(file: UploadFile = File(...)):
    # 1. Read the raw file
    file_bytes = await file.read()
    
    # 2. ULTRA ACCURACY EXTRACTION (Bypasses local OCR entirely)
    results = extract_with_gpt4o(file_bytes)
    
    # 3. SAVE TO DATABASE
    doc_id = save_forensic_data(file.filename, results)
    
    return {
        "filename": file.filename,
        "database_id": doc_id,
        "status": "Saved to Database",
        "pii_found_count": len(results),
        "data": results
    }

@app.get("/api/export/{document_id}")
def export_report(document_id: str, format: str = "csv"):
    from database.supabase_client import get_document_report
    
    # 1. Fetch data from the database
    data = get_document_report(document_id)
    
    # 2. Return JSON if requested
    if format == "json":
        return {"document_id": document_id, "total_records": len(data), "data": data}
        
    # 3. Generate CSV if requested
    output = io.StringIO()
    # Define our CSV columns
    fieldnames = ["Database ID", "Belongs To (Context)", "Data Category", "Extracted Value (Redacted)", "Actual Value", "Confidence Score"]
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    
    writer.writeheader()
    for row in data:
        writer.writerow({
            "Database ID": row["id"],
            "Belongs To (Context)": row.get("associated_person", "Unknown"), # <-- NEW LINE!
            "Data Category": row["category"],
            "Extracted Value (Redacted)": row["redacted_value"],
            "Actual Value": row.get("raw_value", "N/A"),
            "Confidence Score": row["confidence_score"]
        })
        
    # Send the CSV file to the browser as a download
    headers = {"Content-Disposition": f"attachment; filename=Forensic_Report_{document_id}.csv"}
    return Response(content=output.getvalue(), media_type="text/csv", headers=headers)

@app.post("/api/update-document/{doc_id}")
def update_document(doc_id: str, payload: dict):
    from database.supabase_client import update_forensic_data
    
    # Send the human-edited data to Supabase
    update_forensic_data(doc_id, payload.get("data", []))
    
    return {"status": "Human Review Completed and Saved"}