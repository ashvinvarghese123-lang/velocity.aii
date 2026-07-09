"""
Central configuration for the AI Object Speed Analyzer backend.

All paths, model defaults, and tunables live here so the rest of the
codebase never hardcodes a path or magic number.
"""
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/


class Settings(BaseSettings):
    # --- General ---
    app_name: str = "AI Object Speed Analyzer"
    api_prefix: str = "/api"

    # --- CORS ---
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # --- Storage paths ---
    storage_dir: Path = BASE_DIR / "storage"
    upload_dir: Path = BASE_DIR / "storage" / "uploads"
    processed_dir: Path = BASE_DIR / "storage" / "processed"
    db_dir: Path = BASE_DIR / "storage" / "db"

    # --- Database ---
    database_url: str = f"sqlite:///{(BASE_DIR / 'storage' / 'db' / 'speed_analyzer.db').as_posix()}"

    # --- YOLO model ---
    # Any ultralytics-compatible weights file. "yolo11n.pt" is downloaded
    # automatically by ultralytics on first run if not present locally.
    yolo_model_path: str = "yolo11n.pt"
    default_confidence: float = 0.35
    tracker_config: str = "bytetrack.yaml"  # ships with ultralytics

    # --- Speed estimation ---
    # Number of recent position samples used to smooth speed readings.
    speed_smoothing_window: int = 5
    # Minimum frames a track must exist before we trust its speed.
    min_track_age_frames: int = 3

    # --- Video processing ---
    output_codec: str = "mp4v"
    max_upload_mb: int = 500

    class Config:
        env_file = ".env"
        env_prefix = "SPEEDAPP_"


settings = Settings()

# Ensure storage directories exist at import time.
for _dir in (settings.upload_dir, settings.processed_dir, settings.db_dir):
    _dir.mkdir(parents=True, exist_ok=True)
