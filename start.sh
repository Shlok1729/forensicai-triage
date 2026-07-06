#!/bin/bash
echo "🚀 Waking up the Forensic AI Brain..."

# 1. Start the Python Backend
cd backend

# Smart check: turn on whichever virtual environment exists
if [ -f "venv/bin/activate" ]; then
    source venv/bin/activate
elif [ -f ".venv/bin/activate" ]; then
    source .venv/bin/activate
fi

uvicorn main:app --reload &
BACKEND_PID=$!

echo "💻 Waking up the React Dashboard..."

# 2. Start the Frontend 
cd ../frontend
npm run dev

# 3. Safely quit both when pressing CTRL+C
trap "kill $BACKEND_PID" EXIT