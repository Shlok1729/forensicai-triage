import spacy
import re
from engine.rules_engine import find_ssns, find_credit_cards, find_emails, find_phone_numbers

nlp = spacy.load("en_core_web_sm")

def analyze_text(text: str):
    print("----- RAW OCR TEXT -----")
    print(text)
    print("------------------------")

    doc = nlp(text)
    people = []
    
    bad_names = [
        "mastercard", "visa", "amex", "corporate", "vendor", "record", 
        "employee", "status", "smile", "designing", "teeth", "whitening",
        "dental", "implants", "dentistry", "tab", "hexigel", "gum", "paint",
        "clinic", "white", "tusk", "slys", "owj", "mefet", "herigel", "tum", "paun"
    ]
    
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            clean_name = ent.text.strip().replace('\n', ' ')
            clean_name = re.sub(r'(?i)(Date of Birth|Date|Email|Name|:|-)', '', clean_name).strip()
            
            # THE ULTIMATE FILTER: Reject if it has numbers OR math/weird symbols!
            is_bad = any(bad_word in clean_name.lower() for bad_word in bad_names)
            has_numbers = any(char.isdigit() for char in clean_name)
            has_symbols = any(char in "+=;{}[]~_|" for char in clean_name)
            
            if not is_bad and not has_numbers and not has_symbols and len(clean_name) > 2:
                people.append({
                    "type": "Person Name",
                    "value": clean_name,
                    "start": ent.start_char,
                    "end": ent.end_char,
                    "associated_person": "N/A"
                })

    # Find ALL Structured PII
    ssns = find_ssns(text)
    credit_cards = find_credit_cards(text)
    emails = find_emails(text)
    phones = find_phone_numbers(text)
    
    sensitive_data = ssns + credit_cards + emails + phones
    
    # Proximity Linking
    PROXIMITY_LIMIT = 250 
    for data in sensitive_data:
        closest_person = "Unknown Entity"
        min_distance = float('inf')
        for person in people:
            dist = data['start'] - person['end'] if person['end'] <= data['start'] else person['start'] - data['end']
            if dist < min_distance and dist <= PROXIMITY_LIMIT:
                min_distance = dist
                closest_person = person['value']
        data['associated_person'] = closest_person

    return people + sensitive_data