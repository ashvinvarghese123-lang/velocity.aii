import { useCallback, useState } from "react";
import { motion } from "framer-motion";

const ACCEPTED = [".mp4", ".avi", ".mov", ".mkv"];

export default function UploadZone({ onFileSelected }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  const validateAndEmit = useCallback(
    (file) => {
      if (!file) return;
      const ext = "." + file.name.split(".").pop().toLowerCase();
      if (!ACCEPTED.includes(ext)) {
        setError(`Unsupported format ${ext}. Use ${ACCEPTED.join(", ")}`);
        return;
      }
      setError(null);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div>
      <motion.label
        htmlFor="video-input"
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          validateAndEmit(e.dataTransfer.files?.[0]);
        }}
        animate={{
          borderColor: dragOver ? "rgba(0,217,255,0.7)" : "rgba(255,255,255,0.1)",
          scale: dragOver ? 1.01 : 1,
        }}
        className="glass flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-8 py-16 text-center transition-colors"
      >
        <div className="rounded-full bg-cyan-glow/10 p-4">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-8 w-8 text-cyan-glow">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16.5V9m0 0l3 3m-3-3l-3 3M4.5 19.5h15a1.5 1.5 0 001.5-1.5v-6a1.5 1.5 0 00-1.5-1.5h-1.06a3 3 0 01-2.12-.88l-1.24-1.24a3 3 0 00-2.12-.88H8.38a3 3 0 00-2.12.88L5.02 9.62a3 3 0 01-2.12.88H4.5" />
          </svg>
        </div>
        <p className="font-display text-lg text-ink-100">Drop a video, or click to browse</p>
        <p className="font-body text-sm text-ink-400">MP4, AVI, MOV or MKV &middot; up to 500MB</p>
        <input
          id="video-input"
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          onChange={(e) => validateAndEmit(e.target.files?.[0])}
        />
      </motion.label>
      {error && <p className="mt-2 font-body text-sm text-amber-alert">{error}</p>}
    </div>
  );
}
