# Finance Quiz Tutor Bot - Backend

## Overview
This is the backend API for the Finance Quiz Tutor Bot, built with FastAPI. It provides AI-powered assessment capabilities for financial education using Claude LLM and ChromaDB vector database.

## Features
- Document upload and processing (PDF and text)
- AI-powered question generation based on document content
- Intelligent answer evaluation with detailed feedback
- Personalized learning analytics and progress tracking
- Vector database for efficient document retrieval
- RESTful API with comprehensive endpoints

## Setup

### Prerequisites
- Python 3.9+
- Google API key (for Gemini)
- Virtual environment (recommended)

### Installation

1. Create and activate virtual environment:
```bash
python -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your Google API key in `.env`:
```
GOOGLE_API_KEY=your_api_key_here
```

### Running the Application

Start the development server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### API Documentation
- Interactive docs: `http://localhost:8000/docs`
- ReDoc documentation: `http://localhost:8000/redoc`

## API Endpoints

### Documents
- `POST /api/v1/documents/upload` - Upload PDF document
- `POST /api/v1/documents/upload-text` - Upload text document
- `GET /api/v1/documents/` - List all documents
- `GET /api/v1/documents/{document_id}` - Get specific document
- `DELETE /api/v1/documents/{document_id}` - Delete document

### Quiz
- `POST /api/v1/quiz/generate` - Generate quiz from document
- `POST /api/v1/quiz/submit/{quiz_id}` - Submit quiz answers
- `GET /api/v1/quiz/{quiz_id}` - Get quiz details
- `GET /api/v1/quiz/history/{user_id}` - Get quiz history

### Analytics
- `GET /api/v1/analytics/overview` - Get analytics overview
- `GET /api/v1/analytics/performance/{user_id}` - Get user performance
- `GET /api/v1/analytics/document-stats/{document_id}` - Get document statistics

## Testing

Run tests with pytest:
```bash
pip install -r requirements-dev.txt
pytest
```

Run tests with coverage:
```bash
pytest --cov=app tests/
```

## Project Structure
```
backend/
├── app/
│   ├── api/           # API routers
│   │   ├── documents.py
│   │   ├── quiz.py
│   │   └── analytics.py
│   ├── core/          # Core components
│   │   ├── config.py
│   │   ├── llm_client.py
│   │   └── vector_db.py
│   ├── models/        # Data models
│   │   └── models.py
│   ├── schemas/       # Pydantic schemas
│   │   └── schemas.py
│   ├── utils/         # Utility functions
│   │   └── document_processor.py
│   └── main.py        # FastAPI application
├── tests/             # Test files
├── requirements.txt   # Dependencies
└── .env.example      # Environment example
```

## Development

### Adding New Features
1. Create new API endpoints in `app/api/`
2. Add corresponding models in `app/models/`
3. Update schemas in `app/schemas/`
4. Add tests in `tests/`
5. Update documentation

### Environment Variables
- `ANTHROPIC_API_KEY`: Your Anthropic API key
- `APP_ENV`: Application environment (development/production)
- `DEBUG`: Debug mode (True/False)
- `CHROMA_DB_PATH`: Path to ChromaDB storage

## Deployment

For production deployment:
1. Set `APP_ENV=production` in environment
2. Use a production WSGI server like Gunicorn
3. Configure proper logging
4. Set up monitoring and error tracking
5. Use a production database instead of in-memory storage

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request