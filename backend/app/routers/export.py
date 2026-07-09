"""Export detection records for a job as CSV or JSON."""
import io

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import DetectionRecord, Job

router = APIRouter(tags=["export"])


@router.get("/export-report/{job_id}")
def export_report(
    job_id: str,
    format: str = Query("csv", pattern="^(csv|json)$"),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")

    records = (
        db.query(DetectionRecord)
        .filter(DetectionRecord.job_id == job_id)
        .order_by(DetectionRecord.frame_number)
        .all()
    )
    rows = [
        {
            "tracking_id": r.tracking_id,
            "object_type": r.object_type,
            "confidence": r.confidence,
            "frame_number": r.frame_number,
            "timestamp_sec": r.timestamp_sec,
            "center_x": r.center_x,
            "center_y": r.center_y,
            "speed_kmh": r.speed_kmh,
            "speed_mph": r.speed_mph,
            "speed_ms": r.speed_ms,
            "direction_deg": r.direction_deg,
        }
        for r in records
    ]
    df = pd.DataFrame(rows)

    if format == "json":
        buf = io.BytesIO(df.to_json(orient="records", indent=2).encode())
        media_type = "application/json"
        filename = f"report_{job_id}.json"
    else:
        buf = io.BytesIO(df.to_csv(index=False).encode())
        media_type = "text/csv"
        filename = f"report_{job_id}.csv"

    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
