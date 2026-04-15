# NutriVision AI – Production Dockerfile
# Builds both backend (FastAPI) and frontend (static) into a single image

FROM python:3.13-slim

WORKDIR /app

# Install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./backend/

# Copy frontend
COPY public/ ./public/

# Cloud Run injects PORT as env variable (default 8080)
ENV PORT=8080

# Start uvicorn from the backend directory
WORKDIR /app/backend
CMD uvicorn main:app --host 0.0.0.0 --port $PORT
