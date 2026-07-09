import { useRef, useState } from "react";

const SPEEDS = [0.5, 1, 1.5, 2];

export default function VideoPlayer({ src, downloadUrl }) {
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);

  const togglePlay = () => {
    const v = videoRef.current;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const onTimeUpdate = () => {
    const v = videoRef.current;
    setProgress(v.currentTime);
    setDuration(v.duration || 0);
  };

  const seek = (e) => {
    const v = videoRef.current;
    v.currentTime = parseFloat(e.target.value);
    setProgress(v.currentTime);
  };

  const cyclePlaybackRate = () => {
    const idx = SPEEDS.indexOf(rate);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setRate(next);
    videoRef.current.playbackRate = next;
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      wrapperRef.current.requestFullscreen?.();
    }
  };

  const fmt = (t) => {
    if (!isFinite(t)) return "00:00";
    const m = Math.floor(t / 60).toString().padStart(2, "0");
    const s = Math.floor(t % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div ref={wrapperRef} className="glass overflow-hidden rounded-2xl">
      <video
        ref={videoRef}
        src={src}
        className="w-full bg-black"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onTimeUpdate}
        onClick={togglePlay}
      />
      <div className="flex flex-col gap-2 p-3">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.01}
          value={progress}
          onChange={seek}
          className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-glow"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-glow text-base-950 transition-transform hover:scale-105"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? "❚❚" : "▶"}
            </button>
            <span className="font-mono text-xs text-ink-400">
              {fmt(progress)} / {fmt(duration)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={cyclePlaybackRate}
              className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-xs text-ink-100 hover:border-cyan-glow"
            >
              {rate}x
            </button>
            {downloadUrl && (
              <a
                href={downloadUrl}
                className="rounded-lg border border-white/10 px-2.5 py-1 font-body text-xs text-ink-100 hover:border-cyan-glow"
              >
                Download
              </a>
            )}
            <button
              onClick={toggleFullscreen}
              className="rounded-lg border border-white/10 px-2.5 py-1 font-body text-xs text-ink-100 hover:border-cyan-glow"
            >
              Fullscreen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
