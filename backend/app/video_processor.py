"""
End-to-end video processing pipeline. Runs as a FastAPI BackgroundTask.

For every frame:
  1. Detect + track objects (app.detection.ObjectDetector)
  2. Update each track's speed estimate (app.speed_estimation.SpeedTracker)
  3. Draw the overlay (boxes, ID, speed, trajectory, direction arrow, HUD)
  4. Write the frame to the annotated output video
  5. Buffer a DetectionRecord row (flushed to DB in batches)

Job status/progress is updated in the DB as we go so the frontend can poll
GET /api/jobs/{id}/status and show a progress bar.
"""
import time
from collections import defaultdict, deque

import cv2

from app.config import settings
from app.database import SessionLocal
from app.detection import get_detector
from app.models import Job, JobStatus, DetectionRecord
from app.speed_estimation import Calibrator, SpeedTracker

TRAJECTORY_LEN = 30
DB_FLUSH_EVERY = 60  # frames

# BGR colors per object type for the overlay.
CATEGORY_COLORS = {
    "car": (255, 209, 0),
    "truck": (0, 159, 255),
    "bus": (60, 76, 231),
    "motorcycle": (255, 87, 187),
    "bicycle": (144, 238, 144),
    "person": (0, 217, 255),
    "animal": (180, 105, 255),
}


def _color_for(object_type: str):
    return CATEGORY_COLORS.get(object_type, (200, 200, 200))


def process_video_job(job_id: str):
    """Main entry point invoked in the background for a given Job row."""
    db = SessionLocal()
    try:
        job = db.query(Job).filter(Job.id == job_id).first()
        if job is None:
            return

        job.status = JobStatus.PROCESSING
        db.commit()

        cap = cv2.VideoCapture(job.source_path)
        if not cap.isOpened():
            job.status = JobStatus.FAILED
            job.error_message = "Could not open uploaded video file."
            db.commit()
            return

        fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 1

        job.fps, job.width, job.height, job.total_frames = fps, width, height, total_frames
        db.commit()

        calib = job.calibration
        calibrator = Calibrator(
            p1=(calib["p1"][0], calib["p1"][1]),
            p2=(calib["p2"][0], calib["p2"][1]),
            known_distance_m=calib["known_distance_m"],
        )
        speed_tracker = SpeedTracker(calibrator, fps=fps)
        detector = get_detector()

        processed_filename = f"{job.id}.mp4"
        output_path = settings.processed_dir / processed_filename
        fourcc = cv2.VideoWriter_fourcc(*settings.output_codec)
        writer = cv2.VideoWriter(str(output_path), fourcc, fps, (width, height))

        trajectories: dict[int, deque] = defaultdict(lambda: deque(maxlen=TRAJECTORY_LEN))
        counts_by_type: dict[str, set] = defaultdict(set)
        pending_records: list[DetectionRecord] = []

        frame_number = 0
        proc_start = time.time()

        while True:
            ok, frame = cap.read()
            if not ok:
                break
            frame_number += 1

            detections = detector.detect_and_track(frame)
            elapsed = time.time() - proc_start
            proc_fps = frame_number / elapsed if elapsed > 0 else 0.0

            for det in detections:
                center = det.center
                trajectories[det.tracking_id].append(center)
                counts_by_type[det.object_type].add(det.tracking_id)

                speed_ms, speed_kmh, speed_mph, direction_deg = speed_tracker.update(
                    det.tracking_id, frame_number, center
                )

                _draw_detection(frame, det, trajectories[det.tracking_id], speed_kmh, direction_deg)

                pending_records.append(
                    DetectionRecord(
                        job_id=job.id,
                        tracking_id=det.tracking_id,
                        object_type=det.object_type,
                        confidence=det.confidence,
                        frame_number=frame_number,
                        timestamp_sec=frame_number / fps,
                        bbox_x1=det.x1, bbox_y1=det.y1, bbox_x2=det.x2, bbox_y2=det.y2,
                        center_x=center[0], center_y=center[1],
                        speed_kmh=speed_kmh, speed_mph=speed_mph, speed_ms=speed_ms,
                        direction_deg=direction_deg,
                    )
                )

            _draw_hud(frame, frame_number, total_frames, fps, proc_fps, len(detections))
            writer.write(frame)

            if len(pending_records) >= DB_FLUSH_EVERY * 3:
                db.bulk_save_objects(pending_records)
                db.commit()
                pending_records = []

            if frame_number % DB_FLUSH_EVERY == 0:
                job.progress_pct = round(min(99.0, 100.0 * frame_number / total_frames), 1)
                db.commit()

        if pending_records:
            db.bulk_save_objects(pending_records)
            db.commit()

        cap.release()
        writer.release()

        _finalize_job(db, job, processed_filename, counts_by_type)

    except Exception as exc:  # noqa: BLE001 - surface any failure to the API/UI
        db.rollback()
        job = db.query(Job).filter(Job.id == job_id).first()
        if job:
            job.status = JobStatus.FAILED
            job.error_message = str(exc)
            db.commit()
    finally:
        db.close()


def _draw_detection(frame, det, trajectory, speed_kmh, direction_deg):
    color = _color_for(det.object_type)
    x1, y1, x2, y2 = map(int, (det.x1, det.y1, det.x2, det.y2))
    cx, cy = map(int, det.center)

    cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)

    label = f"#{det.tracking_id} {det.object_type} {det.confidence * 100:.0f}%"
    speed_label = f"{speed_kmh:.1f} km/h" if speed_kmh is not None else "calculating..."

    (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
    cv2.rectangle(frame, (x1, y1 - th - 22), (x1 + max(tw, 110) + 6, y1), color, -1)
    cv2.putText(frame, label, (x1 + 3, y1 - 26), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1, cv2.LINE_AA)
    cv2.putText(frame, speed_label, (x1 + 3, y1 - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 1, cv2.LINE_AA)

    # Trajectory trail
    pts = list(trajectory)
    for i in range(1, len(pts)):
        cv2.line(frame, (int(pts[i - 1][0]), int(pts[i - 1][1])), (int(pts[i][0]), int(pts[i][1])), color, 2)

    # Direction arrow
    if direction_deg is not None:
        import math
        length = 25
        ex = int(cx + length * math.cos(math.radians(direction_deg)))
        ey = int(cy + length * math.sin(math.radians(direction_deg)))
        cv2.arrowedLine(frame, (cx, cy), (ex, ey), color, 2, tipLength=0.4)

    cv2.circle(frame, (cx, cy), 3, color, -1)


def _draw_hud(frame, frame_number, total_frames, source_fps, proc_fps, object_count):
    h, w = frame.shape[:2]
    overlay = frame.copy()
    cv2.rectangle(overlay, (0, 0), (w, 34), (15, 15, 20), -1)
    cv2.addWeighted(overlay, 0.55, frame, 0.45, 0, frame)

    ts_sec = frame_number / source_fps
    mm, ss = divmod(int(ts_sec), 60)
    text = (
        f"Frame {frame_number}/{total_frames}   "
        f"t={mm:02d}:{ss:02d}   "
        f"proc {proc_fps:.1f} FPS   "
        f"objects: {object_count}"
    )
    cv2.putText(frame, text, (10, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 217, 255), 1, cv2.LINE_AA)


def _finalize_job(db, job: Job, processed_filename: str, counts_by_type: dict):
    all_speeds = [
        r.speed_kmh for r in
        db.query(DetectionRecord).filter(DetectionRecord.job_id == job.id).all()
        if r.speed_kmh is not None
    ]

    job.processed_filename = processed_filename
    job.total_objects = sum(len(v) for v in counts_by_type.values())
    job.avg_speed_kmh = round(sum(all_speeds) / len(all_speeds), 1) if all_speeds else None
    job.max_speed_kmh = round(max(all_speeds), 1) if all_speeds else None
    job.status = JobStatus.COMPLETED
    job.progress_pct = 100.0
    from datetime import datetime, timezone
    job.completed_at = datetime.now(timezone.utc)
    db.commit()
