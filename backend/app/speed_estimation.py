"""
Speed estimation.

Calibration (simplest supported mode): the user marks two points on the
video frame, p1 and p2, and tells us the real-world distance between them
in meters (e.g. they measured 10m of road, or used known lane-marking
spacing). We compute:

    pixels_per_meter = pixel_distance(p1, p2) / known_distance_m

This assumes the ground plane is roughly fronto-parallel to the camera in
the calibrated region (a reasonable approximation for a fixed camera
looking down a road/lane at a moderate angle). Full perspective-transform
calibration (a 4-point homography) is a natural next step -- see README.

For each tracked object we keep a short rolling history of (frame, time,
center_x, center_y). Instantaneous speed is computed from the last two
samples and then smoothed with a moving average to reduce jitter from
noisy bounding boxes.
"""
import math
from collections import deque
from dataclasses import dataclass, field

from app.config import settings

MS_TO_KMH = 3.6
MS_TO_MPH = 2.23694


@dataclass
class Calibrator:
    p1: tuple[float, float]
    p2: tuple[float, float]
    known_distance_m: float

    def __post_init__(self):
        pixel_dist = math.dist(self.p1, self.p2)
        if pixel_dist <= 0:
            raise ValueError("Calibration points must not be identical")
        self.pixels_per_meter = pixel_dist / self.known_distance_m

    def pixels_to_meters(self, pixel_distance: float) -> float:
        return pixel_distance / self.pixels_per_meter


@dataclass
class _TrackState:
    history: deque = field(default_factory=lambda: deque(maxlen=settings.speed_smoothing_window))
    speeds_kmh: deque = field(default_factory=lambda: deque(maxlen=settings.speed_smoothing_window))
    max_speed_kmh: float = 0.0
    frame_count: int = 0


class SpeedTracker:
    """Stateful per-video-job speed calculator, one instance per processing run."""

    def __init__(self, calibrator: Calibrator, fps: float):
        self.calibrator = calibrator
        self.fps = fps
        self._tracks: dict[int, _TrackState] = {}

    def update(self, tracking_id: int, frame_number: int, center: tuple[float, float]):
        """
        Record a new observation for a track and return a smoothed speed
        reading (or None if we don't have enough history yet).

        Returns: (speed_ms, speed_kmh, speed_mph, direction_deg) or all-None.
        """
        state = self._tracks.setdefault(tracking_id, _TrackState())
        state.frame_count += 1
        timestamp = frame_number / self.fps
        state.history.append((timestamp, center[0], center[1]))

        if len(state.history) < 2 or state.frame_count < settings.min_track_age_frames:
            return None, None, None, None

        t0, x0, y0 = state.history[-2]
        t1, x1, y1 = state.history[-1]
        dt = t1 - t0
        if dt <= 0:
            return None, None, None, None

        pixel_dist = math.dist((x0, y0), (x1, y1))
        meters = self.calibrator.pixels_to_meters(pixel_dist)
        speed_ms = meters / dt
        speed_kmh = speed_ms * MS_TO_KMH
        speed_mph = speed_ms * MS_TO_MPH

        direction_deg = math.degrees(math.atan2(y1 - y0, x1 - x0))

        # Smooth with a moving average over the recent window.
        state.speeds_kmh.append(speed_kmh)
        smoothed_kmh = sum(state.speeds_kmh) / len(state.speeds_kmh)
        smoothed_ms = smoothed_kmh / MS_TO_KMH
        smoothed_mph = smoothed_kmh * (MS_TO_MPH / MS_TO_KMH)

        state.max_speed_kmh = max(state.max_speed_kmh, smoothed_kmh)

        return smoothed_ms, smoothed_kmh, smoothed_mph, direction_deg

    def max_speed_for(self, tracking_id: int) -> float:
        state = self._tracks.get(tracking_id)
        return state.max_speed_kmh if state else 0.0
