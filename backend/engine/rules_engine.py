import re

def find_ssns(text: str):
    # Properly formatted Negative Lookahead to ignore SSNs starting with 000, 666, or 900
    ssn_pattern = r"\b(?!(?:000|666|900))(\d{3}-\d{2}-\d{4})\b"
    matches = re.finditer(ssn_pattern, text)
    return [{"type": "SSN", "value": match.group(), "start": match.start(), "end": match.end()} for match in matches]

def find_credit_cards(text: str):
    # Better Regex to catch 13-19 digits, even if they have spaces or dashes between EVERY number
    cc_pattern = r"\b(?:\d[ -]?){13,19}\b"
    matches = re.finditer(cc_pattern, text)
    
    results = []
    for match in matches:
        raw_value = match.group().strip()
        clean_val = re.sub(r'\D', '', raw_value) # Strip out spaces/dashes to count the digits
        
        # Ensure it's a valid credit card length
        if 13 <= len(clean_val) <= 19:
            results.append({"type": "Credit Card", "value": raw_value, "start": match.start(), "end": match.end()})
    return results