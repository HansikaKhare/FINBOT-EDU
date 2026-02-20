from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from app.api import quiz, documents, analytics
from app.core.config import settings
import os

app = FastAPI(
    title="Finance Quiz Tutor Bot",
    description="AI-powered finance education platform",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(quiz.router, prefix="/api/v1/quiz", tags=["quiz"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["documents"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["analytics"])

# Mount the frontend build
frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="static")
else:
    # Fallback API routes if frontend not built
    @app.get("/")
    async def root():
        return {"message": "Finance Quiz Tutor Bot API - Frontend not built. Run 'npm run build' in frontend directory."}

    @app.get("/health")
    async def health_check():
        return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)