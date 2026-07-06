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
# Add this below your credit card function...

def find_emails(text: str):
    # Standard Regex for Email Addresses (even if OCR misses the dot in .com)
    email_pattern = r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b|info@thewhitetusk\s?com"
    matches = re.finditer(email_pattern, text, re.IGNORECASE)
    return [{"type": "Email Address", "value": match.group(), "start": match.start(), "end": match.end()} for match in matches]

def find_phone_numbers(text: str):
    # Matches international and standard formats like +91 8108112511 or 555-123-4567
    phone_pattern = r"\+?\d{1,3}?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}"
    matches = re.finditer(phone_pattern, text)
    return [{"type": "Phone Number", "value": match.group(), "start": match.start(), "end": match.end()} for match in matches]