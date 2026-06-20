import re
import spacy
from engine.rules_engine import find_ssns, find_credit_cards

nlp = spacy.load("en_core_web_sm")

def analyze_text(text: str):
    # 1. Find all the Human Names
    # 1. Find all the Human Names
    doc = nlp(text)
    people = []
    
    # Words that the AI accidentally thinks are people (Blacklist)
    bad_names = ["mastercard", "visa", "amex", "corporate", "vendor", "record", "employee", "status"]
    
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            clean_name = ent.text.strip().replace('\n', ' ')
            
            # Strip out form labels that bleed into the name
            clean_name = re.sub(r'(?i)(Date of Birth|Date|Personal Email|Email|Name|:)', '', clean_name).strip()
            
            # Check if it's a real name and not on our blacklist
            if clean_name.lower() not in bad_names and len(clean_name) > 2:
                people.append({
                    "type": "Person Name",
                    "value": clean_name,
                    "start": ent.start_char,
                    "end": ent.end_char,
                    "associated_person": "N/A" 
                })
            
    # 2. Find all the sensitive Numbers
    ssns = find_ssns(text)
    credit_cards = find_credit_cards(text)
    sensitive_data = ssns + credit_cards
    
    # 3. PROXIMITY LINKING MAGIC!
    PROXIMITY_LIMIT = 250 # How far the AI looks (in characters) to find an owner
    
    for data in sensitive_data:
        closest_person = "Unknown Entity"
        min_distance = float('inf')
        
        # Check the distance to every person found in the document
        for person in people:
            # Calculate distance between the name and the sensitive number
            if person['end'] <= data['start']:
                dist = data['start'] - person['end']
            else:
                dist = person['start'] - data['end']
                
            # If this is the closest person, and they are within the limit, link them!
            if dist < min_distance and dist <= PROXIMITY_LIMIT:
                min_distance = dist
                closest_person = person['value']
        
        # Attach the name to the SSN/Credit Card
        data['associated_person'] = closest_person

    # Return the combined lists
    return people + sensitive_data