import re

# These Regex rules match your PRD requirements for Standalone Exceptions
def find_ssns(text: str):
    # Matches standard SSN format: XXX-XX-XXXX (ignoring invalid starting numbers like 666 or 000 later)
    ssn_pattern = r"\b(?![000|666|900])(\d{3}-\d{2}-\d{4})\b"
    matches = re.finditer(ssn_pattern, text)
    return [{"type": "SSN", "value": match.group(), "start": match.start(), "end": match.end()} for match in matches]

def find_credit_cards(text: str):
    # Matches 13-19 digit numbers (Basic prototype rule)
    cc_pattern = r"\b(?:\d[ -]*?){13,19}\b"
    matches = re.finditer(cc_pattern, text)
    # Basic cleanup to see if it's actually a CC
    results = []
    for match in matches:
        clean_val = re.sub(r'\D', '', match.group())
        if 13 <= len(clean_val) <= 19:
            results.append({"type": "Credit Card", "value": match.group(), "start": match.start(), "end": match.end()})
    return results