import shutil
import os

# Copy the built frontend to the backend for production serving
frontend_dist = "../frontend/dist"
backend_static = "static"

# Remove existing static folder if it exists
if os.path.exists(backend_static):
    shutil.rmtree(backend_static)

# Copy the frontend build to backend
shutil.copytree(frontend_dist, backend_static)

print("Frontend build copied to backend static directory.")
print("You can now run the production server with: python -m uvicorn app.main_prod:app --host 0.0.0.0 --port 8000")