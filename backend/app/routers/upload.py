"""Video upload + job-status endpoints."""
import shutil
import uuid

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Job, JobStatus
from app.schemas import JobOut
from app.video_processor import process_video_job

router = APIRouter(tags=["upload"])

ALLOWED_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv"}


@router.post("/upload-video", response_model=JobOut)
async def upload_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    p1_x: float = Form(...),
    p1_y: float = Form(...),
    p2_x: float = Form(...),
    p2_y: float = Form(...),
    known_distance_m: float = Form(..., gt=0),
    confidence: float = Form(default=settings.default_confidence, ge=0.05, le=0.95),
    db: Session = Depends(get_db),
):
    """
    Upload a video plus two-point calibration data. A Job is created
    immediately (status=pending) and processing runs in the background;
    poll GET /api/jobs/{id}/status for progress.
    """
    ext = "." + file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported file type '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS)}")

    job_id = str(uuid.uuid4())
    dest_path = settings.upload_dir / f"{job_id}{ext}"
    with dest_path.open("wb") as out_file:
        shutil.copyfileobj(file.file, out_file)

    job = Job(
        id=job_id,
        original_filename=file.filename,
        source_path=str(dest_path),
        status=JobStatus.PENDING,
        confidence_threshold=confidence,
        calibration={
            "p1": [p1_x, p1_y],
            "p2": [p2_x, p2_y],
            "known_distance_m": known_distance_m,
        },
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    background_tasks.add_task(process_video_job, job.id)

    return job


@router.get("/jobs/{job_id}/status", response_model=JobOut)
def get_job_status(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    return job
