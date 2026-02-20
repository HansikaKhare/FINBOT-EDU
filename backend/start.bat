@echo off
REM Startup script for Finance Quiz Bot Backend (Windows)

echo Starting Finance Quiz Bot Backend...

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate

REM Install dependencies
echo Installing dependencies...
pip install -r requirements.txt

REM Check if .env file exists
if not exist ".env" (
    echo Creating .env file from example...
    copy .env.example .env
    echo Please configure your ANTHROPIC_API_KEY in .env file
    exit /b 1
)

REM Start the application
echo Starting FastAPI server...
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000