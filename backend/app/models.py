"""
Database schema.

Job              - one row per uploaded video / processing run.
DetectionRecord  - one row per (tracked object, frame) speed sample.
"""
import enum
import uuid

from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Enum, JSON, func
from sqlalchemy.orm import relationship

from app.database import Base


def gen_uuid() -> str:
    return str(uuid.uuid4())


class JobStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, default=gen_uuid)
    original_filename = Column(String, nullable=False)
    source_path = Column(String, nullable=False)
    processed_filename = Column(String, nullable=True)  # e.g. <job_id>.mp4

    status = Column(Enum(JobStatus), default=JobStatus.PENDING, nullable=False)
    progress_pct = Column(Float, default=0.0)
    error_message = Column(String, nullable=True)

    # Calibration used for this run: {"p1": [x,y], "p2": [x,y], "known_distance_m": float}
    calibration = Column(JSON, nullable=True)
    confidence_threshold = Column(Float, default=0.35)

    fps = Column(Float, nullable=True)
    total_frames = Column(Integer, nullable=True)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)

    # Aggregate results, filled in once processing completes.
    total_objects = Column(Integer, default=0)
    avg_speed_kmh = Column(Float, nullable=True)
    max_speed_kmh = Column(Float, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    detections = relationship("DetectionRecord", back_populates="job", cascade="all, delete-orphan")


class DetectionRecord(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, autoincrement=True)
    job_id = Column(String, ForeignKey("jobs.id"), nullable=False, index=True)

    tracking_id = Column(Integer, nullable=False, index=True)
    object_type = Column(String, nullable=False)  # car, bus, truck, motorcycle, bicycle, person, animal...
    confidence = Column(Float, nullable=False)

    frame_number = Column(Integer, nullable=False)
    timestamp_sec = Column(Float, nullable=False)  # seconds into the video

    bbox_x1 = Column(Float, nullable=False)
    bbox_y1 = Column(Float, nullable=False)
    bbox_x2 = Column(Float, nullable=False)
    bbox_y2 = Column(Float, nullable=False)
    center_x = Column(Float, nullable=False)
    center_y = Column(Float, nullable=False)

    speed_kmh = Column(Float, nullable=True)
    speed_mph = Column(Float, nullable=True)
    speed_ms = Column(Float, nullable=True)
    direction_deg = Column(Float, nullable=True)  # heading angle at this sample

    job = relationship("Job", back_populates="detections")
