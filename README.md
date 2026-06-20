# 🛡️ ForensicAI Triage SaaS

An enterprise-grade, AI-powered document triage platform built specifically for Cyber Forensic Firms and Data Breach Incident Response. 

## 🚀 The Problem & Solution
When a corporate data breach occurs, forensic firms spend thousands of hours manually reviewing compromised PDFs, emails, and images to identify exposed Personally Identifiable Information (PII) for compliance reporting. 

**ForensicAI Triage** automates this process. It ingests compromised files, uses Optical Character Recognition (OCR) to read flat images, and utilizes Natural Language Processing (NLP) to extract context-aware PII. It turns a 3-month manual review process into a 3-hour automated triage.

## ✨ Core Features
* **Context-Aware AI:** Doesn't just find numbers; it reads sentences. It maps extracted SSNs and Credit Cards directly to the Human Entity they belong to (Proximity Linking).
* **Smart OCR Fallback:** Uses Google Tesseract Vision to automatically read text from screenshots, scanned passports, and flattened PDFs.
* **Mathematical Validation:** Eliminates false positives by mathematically validating Credit Cards and checking SSNs against IRS issuance rules (e.g., ignoring '000' or '666' prefixes).
* **Compliance-Ready Exports:** Generates one-click CSV reports featuring safely *redacted* data for reviewers, and strictly isolated *unredacted* data for senior partners managing Breach Notification workflows.
* **Enterprise Multi-Tenancy:** Backed by PostgreSQL with strict Row-Level Security (RLS) to ensure zero data bleeding between law firm clients.

## 🛠️ Tech Stack
* **Frontend:** React, Next.js, Tailwind CSS (Dark Mode UI)
* **Backend:** Python, FastAPI
* **AI & OCR Engine:** SpaCy (NLP Context), PyTesseract (Vision), Regex (Rules Engine)
* **Database & Auth:** Supabase (PostgreSQL)

---

## 💻 How to Run Locally

### Prerequisites
You must have the following installed on your machine:
* Python 3.9+
* Node.js 18+
* Tesseract OCR (`brew install tesseract`)
* Poppler (`brew install poppler`)

### 1. Setup the Backend (AI Engine)
Open a terminal and navigate to the backend folder:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 -m spacy download en_core_web_sm