"""Aggregated statistics for a single job, plus cross-job history for the dashboard."""
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Job, DetectionRecord
from app.schemas import JobOut, StatisticsOut, TrackSummary

router = APIRouter(tags=["statistics"])


@router.get("/statistics/{job_id}", response_model=StatisticsOut)
def get_statistics(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")

    records = db.query(DetectionRecord).filter(DetectionRecord.job_id == job_id).all()

    counts_by_type: dict[str, set] = defaultdict(set)
    by_track: dict[int, list[DetectionRecord]] = defaultdict(list)
    for r in records:
        counts_by_type[r.object_type].add(r.tracking_id)
        by_track[r.tracking_id].append(r)

    tracks = []
    for tid, recs in by_track.items():
        speeds = [r.speed_kmh for r in recs if r.speed_kmh is not None]
        if not speeds:
            continue
        recs_sorted = sorted(recs, key=lambda r: r.frame_number)
        tracks.append(
            TrackSummary(
                tracking_id=tid,
                object_type=recs_sorted[0].object_type,
                sample_count=len(recs),
                avg_speed_kmh=round(sum(speeds) / len(speeds), 1),
                max_speed_kmh=round(max(speeds), 1),
                first_seen_sec=recs_sorted[0].timestamp_sec,
                last_seen_sec=recs_sorted[-1].timestamp_sec,
            )
        )

    # Downsample the timeline so charts stay light even for long videos.
    timeline_records = sorted(
        (r for r in records if r.speed_kmh is not None), key=lambda r: r.frame_number
    )
    step = max(1, len(timeline_records) // 300)
    speed_timeline = [
        {
            "t": round(r.timestamp_sec, 2),
            "speed_kmh": round(r.speed_kmh, 1),
            "object_type": r.object_type,
            "tracking_id": r.tracking_id,
        }
        for r in timeline_records[::step]
    ]

    return StatisticsOut(
        job_id=job_id,
        total_objects=job.total_objects,
        avg_speed_kmh=job.avg_speed_kmh,
        max_speed_kmh=job.max_speed_kmh,
        counts_by_type={k: len(v) for k, v in counts_by_type.items()},
        speed_timeline=speed_timeline,
        tracks=sorted(tracks, key=lambda t: -t.max_speed_kmh),
    )


@router.get("/history", response_model=list[JobOut])
def get_history(limit: int = 50, db: Session = Depends(get_db)):
    return (
        db.query(Job)
        .order_by(Job.created_at.desc())
        .limit(limit)
        .all()
    )
