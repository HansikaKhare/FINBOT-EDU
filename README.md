# Finance Quiz Tutor Bot

An AI-driven educational bot for the Finance domain that engages users in targeted assessments based on investment reports, evaluating their responses using Google's Gemini AI. The application provides deep contextual explanations for incorrect answers, creating a personalized learning loop that bridges knowledge gaps and reinforces industry-specific concepts.

## Table of Contents
- [Features](#features)
- [Architecture](#architecture)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Testing](#testing)

## Features

### Backend (Python/FastAPI)
- Document upload and processing (PDF and text)
- AI-powered question generation based on document content
- Intelligent answer evaluation with detailed feedback
- Vector database for efficient document retrieval
- Personalized learning analytics and progress tracking
- RESTful API with comprehensive endpoints

### Frontend (React/Material UI)
- Document upload interface (PDF and text)
- Interactive quiz interface with multiple question types
- Detailed results and feedback display
- Learning analytics and progress tracking
- Responsive design for all devices
- Modern UI with Material Design components

## Architecture

The application follows a microservice-like architecture with:
- **Backend**: FastAPI server handling business logic, LLM integration, and vector database operations
- **Frontend**: React SPA with Material UI components
- **Vector Database**: ChromaDB for document storage and retrieval
- LLM: Google Gemini for question generation and answer evaluation

## Technologies Used

### Backend
- Python 3.9+
- FastAPI for web framework
- ChromaDB for vector database
- Anthropic Claude for LLM
- PyPDF2 for PDF processing
- Pydantic for data validation

### Frontend
- React 18
- Vite for build tooling
- Material UI for components
- React Router DOM for navigation
- Axios for HTTP requests
- Recharts for data visualization

## Project Structure

```
FINBOT EDU/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── api/             # API routers
│   │   │   ├── documents.py
│   │   │   ├── quiz.py
│   │   │   └── analytics.py
│   │   ├── core/            # Core components
│   │   │   ├── config.py
│   │   │   ├── llm_client.py
│   │   │   └── vector_db.py
│   │   ├── models/          # Data models
│   │   │   └── models.py
│   │   ├── schemas/         # Pydantic schemas
│   │   │   └── schemas.py
│   │   ├── utils/           # Utility functions
│   │   │   └── document_processor.py
│   │   └── main.py          # FastAPI application
│   ├── tests/               # Test files
│   ├── requirements.txt     # Dependencies
│   ├── .env.example        # Environment example
│   ├── README.md           # Backend documentation
│   ├── start.sh            # Linux startup script
│   └── start.bat           # Windows startup script
├── frontend/               # React frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx        # Main application component
│   │   └── main.jsx       # Entry point
│   ├── package.json        # Dependencies and scripts
│   ├── vite.config.js      # Vite configuration
│   ├── README.md          # Frontend documentation
│   └── vitest.setup.js    # Test setup
└── README.md              # Overall project documentation
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:
```bash
python -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create environment file:
```bash
cp .env.example .env
```

5. Configure your Anthropic API key in `.env`:
```
ANTHROPIC_API_KEY=your_api_key_here
```

6. Start the development server:
```bash
uvicorn app.main:app --reload
```

The backend API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. Access the frontend at `http://localhost:5173`
2. Upload a financial document (PDF or text)
3. The system will generate a personalized quiz based on the document
4. Take the quiz and receive immediate feedback
5. View detailed results and explanations
6. Track your progress in the analytics section

## API Documentation

The backend provides comprehensive API documentation:
- Interactive docs: `http://localhost:8000/docs`
- ReDoc documentation: `http://localhost:8000/redoc`

### Key Endpoints

#### Documents
- `POST /api/v1/documents/upload` - Upload PDF document
- `POST /api/v1/documents/upload-text` - Upload text document
- `GET /api/v1/documents/` - List all documents
- `GET /api/v1/documents/{document_id}` - Get specific document
- `DELETE /api/v1/documents/{document_id}` - Delete document

#### Quiz
- `POST /api/v1/quiz/generate` - Generate quiz from document
- `POST /api/v1/quiz/submit/{quiz_id}` - Submit quiz answers
- `GET /api/v1/quiz/{quiz_id}` - Get quiz details
- `GET /api/v1/quiz/history/{user_id}` - Get quiz history

#### Analytics
- `GET /api/v1/analytics/overview` - Get analytics overview
- `GET /api/v1/analytics/performance/{user_id}` - Get user performance
- `GET /api/v1/analytics/document-stats/{document_id}` - Get document statistics

## Development

### Backend Development
- Use the provided start scripts (`start.sh` or `start.bat`) for easier setup
- Add new API endpoints in the `app/api/` directory
- Add tests in the `tests/` directory
- Update the `requirements-dev.txt` file for development dependencies

### Frontend Development
- Add new components in the `src/components/` directory
- Add new pages in the `src/pages/` directory
- Add API service functions in `src/services/api.js`
- Add utility functions in `src/utils/helpers.js`

## Testing

### Backend Tests
Run backend tests with pytest:
```bash
cd backend
pip install -r requirements-dev.txt
pytest
```

### Frontend Tests
Run frontend tests with Vitest:
```bash
cd frontend
npm run test
```

## Deployment

For production deployment:
1. Set `APP_ENV=production` in backend environment
2. Use a production WSGI server like Gunicorn for the backend
3. Build the frontend for production with `npm run build`
4. Serve the frontend build with a web server like Nginx
5. Configure proper logging and monitoring
6. Set up a production-grade database instead of in-memory storage

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Update documentation as needed
6. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details."# FINBOT-EDU" 
