"""Endpoints for retrieving processed results and the annotated video."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Job, DetectionRecord
from app.schemas import JobOut, DetectionOut

router = APIRouter(tags=["results"])


@router.get("/results/{job_id}", response_model=JobOut)
def get_results(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    return job


@router.get("/detections/{job_id}", response_model=list[DetectionOut])
def get_detections(job_id: str, limit: int = 2000, db: Session = Depends(get_db)):
    records = (
        db.query(DetectionRecord)
        .filter(DetectionRecord.job_id == job_id)
        .order_by(DetectionRecord.frame_number)
        .limit(limit)
        .all()
    )
    return records


@router.get("/processed-video/{job_id}")
def get_processed_video(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job or not job.processed_filename:
        raise HTTPException(404, "Processed video not available yet")
    path = settings.processed_dir / job.processed_filename
    if not path.exists():
        raise HTTPException(404, "Processed video file missing on disk")
    return FileResponse(path, media_type="video/mp4", filename=f"annotated_{job.original_filename}")
