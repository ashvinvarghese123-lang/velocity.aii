import { useEffect, useRef, useState } from "react";

/**
 * Lets the user click two reference points on the first frame of the
 * uploaded video, then enter the real-world distance between them.
 * Emits { p1: [x,y], p2: [x,y], knownDistanceM } in the *native* video
 * pixel coordinate space (not the scaled-down display size), since that's
 * what the backend needs to compute pixels-per-meter correctly.
 */
export default function CalibrationCanvas({ file, onCalibrationChange }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [points, setPoints] = useState([]);
  const [distance, setDistance] = useState("10");
  const [videoSize, setVideoSize] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const video = videoRef.current;
    video.src = url;
    video.currentTime = 0.5;
    const onSeeked = () => {
      setVideoSize({ w: video.videoWidth, h: video.videoHeight });
      drawFrame();
      setReady(true);
    };
    video.addEventListener("seeked", onSeeked);
    return () => {
      video.removeEventListener("seeked", onSeeked);
      URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  function drawFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    drawOverlay(ctx, points);
  }

  function drawOverlay(ctx, pts) {
    ctx.strokeStyle = "#00D9FF";
    ctx.fillStyle = "#00D9FF";
    ctx.lineWidth = 3;
    pts.forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "bold 20px monospace";
      ctx.fillText(`P${i + 1}`, x + 12, y - 12);
    });
    if (pts.length === 2) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.stroke();
    }
  }

  function handleClick(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const next = points.length >= 2 ? [[x, y]] : [...points, [x, y]];
    setPoints(next);

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    drawOverlay(ctx, next);

    emitIfComplete(next, distance);
  }

  function emitIfComplete(pts, dist) {
    const d = parseFloat(dist);
    if (pts.length === 2 && d > 0) {
      onCalibrationChange({ p1: pts[0], p2: pts[1], knownDistanceM: d });
    } else {
      onCalibrationChange(null);
    }
  }

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-base text-ink-100">Calibrate real-world scale</h3>
        <span className="font-body text-xs text-ink-400">
          {points.length}/2 points placed
        </span>
      </div>
      <p className="mb-4 font-body text-sm text-ink-400">
        Click two points that mark a known real-world distance in the frame &mdash; e.g. a lane
        marking, a measured span of curb, or a road sign spacing. Then enter that distance below.
      </p>

      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black">
        <video ref={videoRef} className="hidden" muted playsInline />
        <canvas
          ref={canvasRef}
          onClick={handleClick}
          className="w-full cursor-crosshair"
          style={{ aspectRatio: videoSize.w && videoSize.h ? `${videoSize.w}/${videoSize.h}` : "16/9" }}
        />
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center font-body text-sm text-ink-400">
            Loading frame preview&hellip;
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <label className="font-body text-sm text-ink-400" htmlFor="known-distance">
          Known distance
        </label>
        <input
          id="known-distance"
          type="number"
          min="0.1"
          step="0.1"
          value={distance}
          onChange={(e) => {
            setDistance(e.target.value);
            emitIfComplete(points, e.target.value);
          }}
          className="w-24 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-sm text-ink-100 focus:border-cyan-glow focus:outline-none"
        />
        <span className="font-body text-sm text-ink-400">meters</span>
        {points.length === 2 && (
          <button
            type="button"
            onClick={() => {
              setPoints([]);
              onCalibrationChange(null);
              drawFrame();
            }}
            className="ml-auto font-body text-sm text-ink-400 underline hover:text-cyan-glow"
          >
            Reset points
          </button>
        )}
      </div>
    </div>
  );
}
