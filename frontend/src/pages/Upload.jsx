import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Hero from "../components/Hero.jsx";
import Explainer from "../components/Explainer.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import FeatureGrid from "../components/FeatureGrid.jsx";
import Footer from "../components/Footer.jsx";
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
    <div>
      <Hero />
      <Explainer />
      <HowItWorks />
      <FeatureGrid />

      {/* Functional tool */}
      <section id="analyze" className="bg-paper py-28">
        <div className="mx-auto max-w-3xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="mb-10 text-center"
          >
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">Try it</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Analyze your own video
            </h2>
            <p className="mt-3 text-ink-400">
              Takes about a minute to set up. Processing time depends on video length.
            </p>
          </motion.div>

          <div className="flex flex-col gap-6">
            {!file && <UploadZone onFileSelected={setFile} />}

            {file && (
              <>
                <div className="glass-solid flex items-center justify-between rounded-2xl px-5 py-3 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-signal-soft px-2 py-1 font-mono text-xs text-signal">
                      {(file.size / (1024 * 1024)).toFixed(1)} MB
                    </span>
                    <span className="font-body text-sm text-ink">{file.name}</span>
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

                <div className="glass-solid rounded-2xl p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <label htmlFor="confidence" className="font-display text-base text-ink">
                      Detection confidence
                    </label>
                    <span className="font-mono text-sm text-signal">{Math.round(confidence * 100)}%</span>
                  </div>
                  <input
                    id="confidence"
                    type="range"
                    min="0.1"
                    max="0.9"
                    step="0.05"
                    value={confidence}
                    onChange={(e) => setConfidence(parseFloat(e.target.value))}
                    className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-fog accent-signal"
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
                  className="relative flex items-center justify-center gap-2 rounded-2xl bg-ink py-4 font-display text-base font-semibold text-white shadow-lift transition-transform enabled:hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? `Uploading ${uploadPct}%` : "Analyze video"}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
