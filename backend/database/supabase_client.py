import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Load the secret keys from the .env file
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Create the database connection
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
def get_document_report(document_id: str):
    """Fetches all extracted PII for a specific document to generate a report."""
    # Query Supabase for all PII linked to this document
    response = supabase.table("detected_pii").select("*").eq("document_id", document_id).execute()
    return response.data
def update_forensic_data(doc_id: str, final_results: list):
    """Replaces the AI's initial guess with the Human-Approved data."""
    
    # 1. Delete the old AI guesses for this document
    supabase.table("detected_pii").delete().eq("document_id", doc_id).execute()
    
    # 2. Save the Human-Approved data
    for item in final_results:
        # Mask the data for the UI
        if item['type'] in ['SSN', 'Credit Card']:
            redacted = item['value'][-4:] if len(item['value']) > 4 else item['value']
            redacted_value = f"***-**-{redacted}"
        else:
            redacted_value = item['value']
            
        supabase.table("detected_pii").insert({
            "document_id": doc_id,
            "category": item['type'],
            "redacted_value": redacted_value,
            "raw_value": item['value'],
            "associated_person": item.get("associated_person", "Unknown"),
            "confidence_score": 1.000 # 1.0 means Human Verified!
        }).execute()
        
    # 3. Update the document status
    status = "Contains PI" if len(final_results) > 0 else "No Exposed Data"
    supabase.table("documents").update({"review_status": status}).eq("id", doc_id).execute()

def save_forensic_data(filename: str, file_url: str, pii_results: list, uploader_id: str):
    """Saves the document and extracted PII into the database."""
    
    # 1. We must have a dummy Tenant ID for our prototype
    dummy_tenant_id = "00000000-0000-0000-0000-000000000000"
    
    # 2. Save the Document Record
    doc_response = supabase.table("documents").insert({
        "filename": filename,
        "storage_path": file_url,
        "tenant_id": dummy_tenant_id,
        "review_status": "Contains PI" if len(pii_results) > 0 else "No Exposed Data",
        "uploader_id": uploader_id
        # We temporarily leave out tenant_id to bypass the strict RLS rules for the prototype
    }).execute()
    
    doc_id = doc_response.data[0]['id']

    # 3. Save the PII records linked to this document
    # 3. Save the PII records linked to this document
    for item in pii_results:
        # Only apply ***-**-1234 masking to Numbers, leave Names alone!
        if item['type'] in ['SSN', 'Credit Card']:
            redacted = item['value'][-4:] if len(item['value']) > 4 else item['value']
            redacted_value = f"***-**-{redacted}"
        else:
            redacted_value = item['value'] # Keep the name readable
        
        supabase.table("detected_pii").insert({
            "document_id": doc_id,
            "category": item['type'],
            "redacted_value": redacted_value,
            "raw_value": item['value'],
            "associated_person": item.get("associated_person", "Unknown"),
            "confidence_score": 0.99
        }).execute()

    return doc_id