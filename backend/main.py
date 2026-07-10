import io
import csv
from fastapi.responses import Response
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import uuid # <-- NEW IMPORT AT THE TOP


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

@app.post("/api/analyze-document")
async def analyze_document(file: UploadFile = File(...), uploader_id: str = Form(...)):
    from database.supabase_client import supabase, save_forensic_data
    
    file_bytes = await file.read()
    
    # 1. AI EXTRACTION
    results = extract_with_gpt4o(file_bytes)
    
    # 2. UPLOAD PHYSICAL FILE TO CLOUD STORAGE
    # We add a random UUID to the filename so if 2 users upload "evidence.pdf", they don't overwrite each other!
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    
    # Send the file bytes to our 'evidence' bucket
    supabase.storage.from_("evidence").upload(unique_filename, file_bytes, {"content-type": file.content_type})
    
    # Get the public URL for the React dashboard to display
    file_url = supabase.storage.from_("evidence").get_public_url(unique_filename)
    
    # 3. SAVE TO DATABASE
    doc_id = save_forensic_data(file.filename, file_url, results, uploader_id) # <-- Pass the URL
    
    return {
        "filename": file.filename,
        "database_id": doc_id,
        "status": "Saved to Database",
        "pii_found_count": len(results),
        "data": results
    }

# 2. Update the Dashboard endpoint to FILTER by the uploader_id
@app.get("/api/documents")
def get_all_documents(uploader_id: str): # <-- REQUIRE ID TO FETCH FILES
    from database.supabase_client import supabase
    
    # ONLY fetch files where the uploader_id matches the logged-in user
    response = supabase.table("documents").select("*").eq("uploader_id", uploader_id).order("uploaded_at", desc=True).execute()
    
    docs = response.data
    for doc in docs:
        pii_resp = supabase.table("detected_pii").select("id", count="exact").eq("document_id", doc['id']).execute()
        doc['pii_count'] = pii_resp.count if pii_resp.count else 0
        
    return {"status": "success", "data": docs}
@app.get("/api/document/{doc_id}")
def get_single_document(doc_id: str):
    from database.supabase_client import supabase
    
    # 1. Fetch the document details
    doc_resp = supabase.table("documents").select("*").eq("id", doc_id).execute()
    if not doc_resp.data:
        return {"status": "error", "message": "Document not found"}
        
    # 2. Fetch all PII associated with this document
    pii_resp = supabase.table("detected_pii").select("*").eq("document_id", doc_id).execute()
    
    # 3. TRANSLATE DB COLUMNS TO REACT FORMAT!
    formatted_data = []
    for row in pii_resp.data:
        formatted_data.append({
            "type": row["category"],          # DB 'category' -> React 'type'
            "value": row["raw_value"],        # DB 'raw_value' -> React 'value'
            "associated_person": row["associated_person"]
        })
    
    return {
        "status": "success",
        "document": doc_resp.data[0],
        "data": formatted_data
    }