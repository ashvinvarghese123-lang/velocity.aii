"""
Thin wrapper around Ultralytics YOLOv11 that gives us detection + tracking
in one call. Ultralytics ships ByteTrack (and BoT-SORT) built in, so we
don't need a separate DeepSORT dependency -- `model.track(..., persist=True)`
already returns stable tracking IDs across frames.
"""
from dataclasses import dataclass
from functools import lru_cache

from app.config import settings

# Map raw COCO class names -> the object categories the product cares about.
COCO_TO_CATEGORY = {
    "car": "car",
    "motorcycle": "motorcycle",
    "bus": "bus",
    "truck": "truck",
    "bicycle": "bicycle",
    "person": "person",
    "dog": "animal",
    "cat": "animal",
    "horse": "animal",
    "cow": "animal",
    "sheep": "animal",
    "bird": "animal",
}

TRACKED_CLASS_NAMES = set(COCO_TO_CATEGORY.keys())


@dataclass
class Detection:
    tracking_id: int
    object_type: str
    confidence: float
    x1: float
    y1: float
    x2: float
    y2: float

    @property
    def center(self) -> tuple[float, float]:
        return (self.x1 + self.x2) / 2, (self.y1 + self.y2) / 2


class ObjectDetector:
    """Loads a YOLOv11 model once and exposes a per-frame detect+track call."""

    def __init__(self, model_path: str | None = None, confidence: float | None = None):
        # Imported lazily so the rest of the app (routers, schemas, DB) can
        # be imported/tested without requiring ultralytics/torch installed.
        from ultralytics import YOLO

        self.model = YOLO(model_path or settings.yolo_model_path)
        self.confidence = confidence or settings.default_confidence
        # Class ids in this model's names dict that we actually care about.
        self.class_id_filter = [
            cid for cid, name in self.model.names.items() if name in TRACKED_CLASS_NAMES
        ]

    def detect_and_track(self, frame) -> list[Detection]:
        """Run detection + tracking on a single BGR frame, return Detections."""
        results = self.model.track(
            frame,
            persist=True,
            conf=self.confidence,
            classes=self.class_id_filter or None,
            tracker=settings.tracker_config,
            verbose=False,
        )

        detections: list[Detection] = []
        if not results:
            return detections

        result = results[0]
        boxes = result.boxes
        if boxes is None or boxes.id is None:
            return detections  # nothing tracked yet this frame

        xyxy = boxes.xyxy.cpu().numpy()
        confs = boxes.conf.cpu().numpy()
        cls_ids = boxes.cls.cpu().numpy().astype(int)
        track_ids = boxes.id.cpu().numpy().astype(int)

        for (x1, y1, x2, y2), conf, cls_id, tid in zip(xyxy, confs, cls_ids, track_ids):
            class_name = self.model.names[int(cls_id)]
            category = COCO_TO_CATEGORY.get(class_name)
            if category is None:
                continue
            detections.append(
                Detection(
                    tracking_id=int(tid),
                    object_type=category,
                    confidence=float(conf),
                    x1=float(x1), y1=float(y1), x2=float(x2), y2=float(y2),
                )
            )
        return detections


@lru_cache(maxsize=1)
def get_detector() -> "ObjectDetector":
    """Singleton so the (relatively heavy) model is loaded once per process."""
    return ObjectDetector()
