import spacy
from engine.rules_engine import find_ssns, find_credit_cards

# Load the AI Language Model we just downloaded
nlp = spacy.load("en_core_web_sm")

def analyze_text(text: str):
    detected_pii = []
    
    # 1. Use SpaCy to find Human Names (Contextual PII)
    doc = nlp(text)
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            detected_pii.append({
                "type": "Person Name",
                "value": ent.text,
                "start": ent.start_char,
                "end": ent.end_char
            })
            
    # 2. Use Rules Engine to find Standalone Exceptions
    ssns = find_ssns(text)
    credit_cards = find_credit_cards(text)
    
    detected_pii.extend(ssns)
    detected_pii.extend(credit_cards)
    
    return detected_pii