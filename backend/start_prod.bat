@echo off
REM Production startup script for Finance Quiz Bot

echo Starting Finance Quiz Bot in production mode...

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate

REM Install dependencies (in case this is a fresh deployment)
echo Installing dependencies...
pip install -r requirements.txt

REM Start the production server
echo Starting production server...
python -m uvicorn app.main_prod:app --host 0.0.0.0 --port 8000 --workers 4