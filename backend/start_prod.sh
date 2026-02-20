#!/bin/bash
# Production startup script for Finance Quiz Bot

echo "Starting Finance Quiz Bot in production mode..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies (in case this is a fresh deployment)
echo "Installing dependencies..."
pip install -r requirements.txt

# Start the production server
echo "Starting production server..."
uvicorn app.main_prod:app --host 0.0.0.0 --port 8000 --workers 4