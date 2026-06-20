# 1. Use an official Python Linux image
FROM python:3.10-slim

# 2. Install the heavy OCR and PDF System tools
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

# 3. Set the working directory
WORKDIR /app

# 4. Copy the requirements file and install Python libraries
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 5. Download the SpaCy English AI Brain
RUN python -m spacy download en_core_web_sm

# 6. Copy the rest of the backend code into the cloud
COPY . .

# 7. Start the server (Render automatically sets a PORT variable)
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}