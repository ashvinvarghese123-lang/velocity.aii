# Velocity — AI Object Speed Analyzer

Upload a video, mark a known real-world distance in the frame, and get back
an annotated video plus a dashboard showing the tracked speed of every car,
bike, bus, truck, or person in it. Built with YOLOv11 (Ultralytics) for
detection, ByteTrack for multi-object tracking, and a two-point pixel-to-meter
calibration for speed estimation.

**Scope of this build:** this is a fully working *core* pipeline —
upload → detect/track → speed calculation → annotated video → dashboard —
not the entire wishlist from the original brief. Live camera/RTSP ingestion,
JWT auth, license-plate OCR, and alerting were intentionally left out of v1
so that what's here is real, tested-by-construction code rather than
unverifiable stubs. See "Extending this" at the bottom for how to add them.

---

## Architecture

```
speed-analyzer/
├── backend/                 FastAPI + YOLOv11 + OpenCV
│   ├── app/
│   │   ├── main.py          App entrypoint, CORS, routes, static file serving
│   │   ├── config.py        All settings/paths (env-configurable)
│   │   ├── database.py      SQLAlchemy engine/session (SQLite by default)
│   │   ├── models.py        Job + DetectionRecord tables
│   │   ├── schemas.py       Pydantic request/response models
│   │   ├── detection.py     YOLOv11 + ByteTrack wrapper
│   │   ├── speed_estimation.py   Calibration + per-track speed smoothing
│   │   ├── video_processor.py    Frame loop: detect → track → speed → draw → persist
│   │   └── routers/         upload.py, results.py, statistics.py, export.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                 React + Vite + Tailwind + Framer Motion + Recharts
│   └── src/
│       ├── pages/            Upload.jsx, Results.jsx, Dashboard.jsx
│       └── components/       Navbar, UploadZone, CalibrationCanvas, VideoPlayer, charts
├── docker-compose.yml
└── README.md   (you are here)
```

### How speed estimation works

1. **Calibration (two-point):** on the upload screen you click two points in
   the video frame that correspond to a real-world distance you know (a lane
   marking, a measured stretch of curb, sign spacing, etc.) and enter that
   distance in meters. The backend computes `pixels_per_meter = pixel_distance(p1,p2) / known_distance_m`.
   This assumes the calibrated region is roughly fronto-parallel to the
   camera — good enough for a fixed camera looking down a road at a normal
   angle, but not a full perspective correction. See "Extending this" for
   upgrading to a 4-point homography.
2. **Detection + tracking:** each frame is run through YOLOv11 with
   Ultralytics' built-in ByteTrack, which assigns a stable tracking ID to
   every object across frames.
3. **Speed:** for each tracked object, the pixel displacement of its center
   point between consecutive frames is converted to meters via the
   calibration ratio, divided by the frame time delta, and smoothed with a
   short moving average to reduce jitter.

---

## Running it

### Option A — Docker Compose (recommended)

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API docs (Swagger): http://localhost:8000/docs

First run will download YOLOv11 nano weights (`yolo11n.pt`, ~6MB) automatically
via Ultralytics — this requires internet access from the backend container.

### Option B — Run locally without Docker

**Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:5173.

---

## Notes on realistic expectations

- **CPU vs GPU:** `yolo11n.pt` (nano) runs on CPU but processing is not
  real-time — a 1-minute clip may take a few minutes to process on a laptop
  CPU. For faster processing, install a CUDA-enabled PyTorch build and pass
  `device="cuda"` when constructing `ObjectDetector`, or use a larger/smaller
  model via `SPEEDAPP_YOLO_MODEL_PATH` (e.g. `yolo11s.pt`, `yolo11m.pt`).
- **Calibration accuracy:** the two-point method is intentionally the
  simplest calibration mode. It's most accurate when both points sit on the
  same ground plane as the objects you're measuring and the camera angle
  isn't too oblique. For accurate readings across a whole scene (not just
  near the calibration line), implement the perspective-transform mode
  described below.
- **Video codecs:** output is written as MP4 (`mp4v` fourcc). If your
  browser doesn't play the annotated video, an FFmpeg re-encode pass
  (`ffmpeg -i in.mp4 -vcodec libx264 out.mp4`) is a good addition — see
  Extending this.

---

## Extending this

The original brief listed many features beyond this core build. Rough
guidance on where each would plug in:

| Feature | Where to add it |
|---|---|
| Live webcam / RTSP / CCTV | New WebSocket endpoint that reads frames from `cv2.VideoCapture(rtsp_url)` in a loop and streams annotated JPEGs to the frontend via `<img>` + MJPEG or a WebRTC bridge; reuse `detection.py`/`speed_estimation.py` as-is. |
| Perspective-transform calibration | Extend `Calibrator` in `speed_estimation.py` to accept 4 points + `cv2.getPerspectiveTransform`, then `cv2.perspectiveTransform` each center point before distance math. |
| License plate OCR | Add a cropped-plate detector (or a second small YOLO model trained on plates) + `pytesseract`/`easyocr` inside `video_processor.py`'s per-detection loop. |
| Overspeed / wrong-direction alerts | In `video_processor.py`, compare `speed_kmh`/`direction_deg` against configurable thresholds and push to an `alerts` table + webhook/email/Telegram from there. |
| JWT auth / roles | Add `fastapi-users` or a lightweight custom JWT dependency in `app/auth.py`, protect routers with `Depends(get_current_user)`. |
| Excel / PDF export | Extend `routers/export.py`: `df.to_excel()` (needs `openpyxl`) and a PDF via `reportlab` or the repo's own PDF tooling. |
| Multi-camera | Make `Job` reference a `camera_id`; run one background task per active camera. |

---

## API reference

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/upload-video` | Upload video + calibration + confidence, creates a Job, starts background processing |
| GET | `/api/jobs/{id}/status` | Poll processing progress |
| GET | `/api/results/{id}` | Job summary (once completed) |
| GET | `/api/detections/{id}` | Raw per-frame detection/speed records |
| GET | `/api/statistics/{id}` | Aggregated stats + chart-ready timeline |
| GET | `/api/history` | All past jobs, for the dashboard |
| GET | `/api/export-report/{id}?format=csv\|json` | Download detection records |
| GET | `/api/processed-video/{id}` | Download the annotated video directly |
| GET | `/media/processed/{filename}.mp4` | Static file serving used by the video player |

Full interactive docs at `/docs` (Swagger UI) once the backend is running.
