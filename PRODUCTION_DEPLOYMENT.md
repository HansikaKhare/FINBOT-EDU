# Finance Quiz Tutor Bot - Production Deployment

## Overview
This document describes how to deploy the Finance Quiz Tutor Bot in a production environment.

## Build Process Completed

The following build steps have been completed:

1. **Frontend Build**: The React frontend has been compiled and optimized for production
   - Source: `/frontend/src/`
   - Output: `/frontend/dist/`
   - Optimized with code splitting and minification

2. **Backend Configuration**: The backend is configured to serve both API and static frontend files
   - API endpoints available at `/api/v1/*`
   - Frontend assets served from `/static/`
   - Production-ready configuration

3. **Static Assets Copied**: Frontend build has been copied to the backend for unified serving
   - Frontend build located at `/backend/static/`
   - Ready to be served by the FastAPI application

## Production Deployment

### Option 1: Standalone Production Server
Run the production server using the provided script:

**On Windows:**
```
backend\start_prod.bat
```

**On Linux/macOS:**
```
chmod +x backend/start_prod.sh
backend/start_prod.sh
```

The application will be available at `http://your-server-ip:8000`

### Option 2: Manual Deployment
1. Ensure your environment has Python 3.9+
2. Install dependencies: `pip install -r backend/requirements.txt`
3. Set environment variables:
   - `GOOGLE_API_KEY=your_api_key_here`
   - `CHROMA_DB_PATH=/path/to/persistent/storage` (for production)
4. Run the production server: `python -m uvicorn backend.app.main_prod:app --host 0.0.0.0 --port 8000`

### Option 3: Docker Deployment (Conceptual)
For containerized deployment, you would typically:
1. Create a Dockerfile combining both frontend and backend
2. Use nginx to serve static files and proxy API requests
3. Set up persistent storage for the ChromaDB database

## Production Configuration

### Environment Variables
Ensure the following environment variables are set in production:
- `GOOGLE_API_KEY`: Your Google Gemini API key
- `APP_ENV`: Set to `production`
- `CHROMA_DB_PATH`: Path to persistent storage for vector database
- `DEBUG`: Set to `False` in production

### Security Considerations
- Restrict the `allow_origins` in CORS middleware to your specific domain
- Use HTTPS in production
- Secure your API keys and environment variables
- Implement proper authentication for production use
- Regularly update dependencies

### Performance
- The production build includes optimized assets with code splitting
- The server is configured with multiple workers for better concurrency
- Vector database provides efficient similarity search
- API responses are optimized for performance

## Directory Structure (Production)
```
FINBOT EDU/
├── backend/
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── core/            # Core components
│   │   ├── models/          # Data models
│   │   ├── schemas/         # Pydantic schemas
│   │   └── main_prod.py     # Production entry point
│   ├── static/              # Built frontend assets
│   ├── requirements.txt     # Python dependencies
│   └── start_prod.bat/sh   # Production startup scripts
└── frontend/
    └── dist/                # Frontend build (source)
```

## Scaling Considerations
- For high traffic, consider load balancing across multiple instances
- Use a dedicated database instead of ChromaDB's local storage for production
- Implement caching for frequently accessed data
- Monitor API usage for the Google Gemini service

## Monitoring
- Monitor server logs for errors
- Track API usage and performance metrics
- Set up alerts for service availability
- Monitor database performance and storage

## Rollback Procedure
- Keep backups of the previous working version
- To rollback, restore the previous backend files and restart the service
- Ensure database compatibility when rolling back versions