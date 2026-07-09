import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import UploadZone from "../components/UploadZone.jsx";
import CalibrationCanvas from "../components/CalibrationCanvas.jsx";
import { uploadVideo } from "../api/client.js";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [calibration, setCalibration] = useState(null);
  const [confidence, setConfidence] = useState(0.35);
  const [uploadPct, setUploadPct] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleSubmit() {
    if (!file || !calibration) return;
    setSubmitting(true);
    setError(null);
    try {
      const job = await uploadVideo({
        file,
        calibration,
        confidence,
        onProgress: setUploadPct,
      });
      navigate(`/results/${job.id}`);
    } catch (e) {
      setError(e?.response?.data?.detail || "Upload failed. Is the backend running?");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-glow">Real-world speed, from any video</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink-100 sm:text-5xl">
          Measure how fast <span className="text-gradient">anything</span> moves.
        </h1>
        <p className="mt-3 max-w-xl font-body text-ink-400">
          Upload footage, mark a known real-world distance, and let YOLOv11 detect, track, and
          clock every car, bike, bus, or pedestrian in the frame.
        </p>
      </motion.div>

      <div className="mt-10 flex flex-col gap-6">
        {!file && <UploadZone onFileSelected={setFile} />}

        {file && (
          <>
            <div className="glass flex items-center justify-between rounded-2xl px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-cyan-glow/10 px-2 py-1 font-mono text-xs text-cyan-glow">
                  {(file.size / (1024 * 1024)).toFixed(1)} MB
                </span>
                <span className="font-body text-sm text-ink-100">{file.name}</span>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  setCalibration(null);
                }}
                className="font-body text-sm text-ink-400 underline hover:text-amber-alert"
              >
                Change file
              </button>
            </div>

            <CalibrationCanvas file={file} onCalibrationChange={setCalibration} />

            <div className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <label htmlFor="confidence" className="font-display text-base text-ink-100">
                  Detection confidence
                </label>
                <span className="font-mono text-sm text-cyan-glow">{Math.round(confidence * 100)}%</span>
              </div>
              <input
                id="confidence"
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={confidence}
                onChange={(e) => setConfidence(parseFloat(e.target.value))}
                className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-glow"
              />
              <p className="mt-2 font-body text-xs text-ink-400">
                Higher = fewer false positives but may miss distant or partially occluded objects.
              </p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-body text-sm text-amber-alert"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              disabled={!calibration || submitting}
              onClick={handleSubmit}
              className="glow relative flex items-center justify-center gap-2 rounded-2xl bg-cyan-glow py-4 font-display text-base font-semibold text-base-950 shadow-glow transition-transform enabled:hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? `Uploading ${uploadPct}%` : "Analyze video"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
