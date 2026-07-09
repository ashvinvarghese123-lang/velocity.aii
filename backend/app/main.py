"""
AI Object Speed Analyzer - FastAPI application entry point.

Run locally with:
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Or via Docker Compose (see repository root docker-compose.yml).
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import init_db
from app.routers import upload, results, statistics, export

app = FastAPI(
    title=settings.app_name,
    description="Detect, track, and measure the real-world speed of moving objects in video.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


app.include_router(upload.router, prefix=settings.api_prefix)
app.include_router(results.router, prefix=settings.api_prefix)
app.include_router(statistics.router, prefix=settings.api_prefix)
app.include_router(export.router, prefix=settings.api_prefix)

# Serve processed/annotated videos directly (supports HTTP range requests
# for video seeking) at /media/processed/<file>.mp4
app.mount("/media/processed", StaticFiles(directory=str(settings.processed_dir)), name="processed")


@app.get("/api/health")
def health():
    return {"status": "ok", "app": settings.app_name}
