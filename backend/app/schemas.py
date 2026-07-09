"""Pydantic schemas used for API request validation and response shaping."""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class CalibrationIn(BaseModel):
    """
    Two-point calibration: the user marks two points on the video frame
    that are `known_distance_m` meters apart in the real world (e.g. lane
    markings, a fixed road-sign spacing, a measured tape on the ground).
    This gives us a pixels-per-meter ratio to convert pixel displacement
    into real-world distance.
    """
    p1_x: float
    p1_y: float
    p2_x: float
    p2_y: float
    known_distance_m: float = Field(gt=0, description="Real-world distance between p1 and p2, in meters")


class JobOut(BaseModel):
    id: str
    original_filename: str
    status: str
    progress_pct: float
    error_message: Optional[str] = None
    fps: Optional[float] = None
    total_frames: Optional[int] = None
    width: Optional[int] = None
    height: Optional[int] = None
    total_objects: int
    avg_speed_kmh: Optional[float] = None
    max_speed_kmh: Optional[float] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    processed_filename: Optional[str] = None

    class Config:
        from_attributes = True


class DetectionOut(BaseModel):
    tracking_id: int
    object_type: str
    confidence: float
    frame_number: int
    timestamp_sec: float
    center_x: float
    center_y: float
    speed_kmh: Optional[float]
    speed_mph: Optional[float]
    speed_ms: Optional[float]
    direction_deg: Optional[float]

    class Config:
        from_attributes = True


class TrackSummary(BaseModel):
    tracking_id: int
    object_type: str
    sample_count: int
    avg_speed_kmh: float
    max_speed_kmh: float
    first_seen_sec: float
    last_seen_sec: float


class StatisticsOut(BaseModel):
    job_id: str
    total_objects: int
    avg_speed_kmh: Optional[float]
    max_speed_kmh: Optional[float]
    counts_by_type: dict
    speed_timeline: list  # [{t: sec, speed_kmh: float, object_type: str, tracking_id: int}]
    tracks: list[TrackSummary]
