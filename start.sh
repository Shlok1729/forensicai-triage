#!/bin/bash
set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Waking up the Forensic AI Brain..."

# 1. Start the Python Backend
cd "$PROJECT_ROOT/backend"

# Smart check: activate virtual environment that actually has uvicorn
if [ -f "$PROJECT_ROOT/.venv/bin/uvicorn" ]; then
    source "$PROJECT_ROOT/.venv/bin/activate"
elif [ -f "$PROJECT_ROOT/backend/venv/bin/uvicorn" ]; then
    source "$PROJECT_ROOT/backend/venv/bin/activate"
elif [ -f "$PROJECT_ROOT/venv/bin/uvicorn" ]; then
    source "$PROJECT_ROOT/venv/bin/activate"
elif [ -f "$PROJECT_ROOT/.venv/bin/activate" ]; then
    source "$PROJECT_ROOT/.venv/bin/activate"
fi

if ! command -v uvicorn &> /dev/null; then
    echo "❌ Error: uvicorn not found! Please ensure your virtualenv has dependencies installed."
    exit 1
fi

uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

echo "💻 Waking up the React Dashboard..."

# 2. Start the Frontend 
cd "$PROJECT_ROOT/frontend"

# Cleanup function when pressing CTRL+C or on exit
cleanup() {
    echo "Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null || true
}
trap cleanup EXIT INT TERM

npm run dev