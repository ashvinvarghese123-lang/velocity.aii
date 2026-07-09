import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getJobStatus, getStatistics, processedVideoUrl, exportReportUrl } from "../api/client.js";
import StatCard from "../components/StatCard.jsx";
import VideoPlayer from "../components/VideoPlayer.jsx";
import SpeedChart from "../components/SpeedChart.jsx";
import ObjectTypeChart from "../components/ObjectTypeChart.jsx";

export default function Results() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let timer;
    let cancelled = false;

    async function poll() {
      try {
        const data = await getJobStatus(jobId);
        if (cancelled) return;
        setJob(data);
        if (data.status === "completed") {
          const s = await getStatistics(jobId);
          if (!cancelled) setStats(s);
        } else if (data.status === "failed") {
          setError(data.error_message || "Processing failed.");
        } else {
          timer = setTimeout(poll, 1500);
        }
      } catch (e) {
        if (!cancelled) setError("Could not reach the backend.");
      }
    }
    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [jobId]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-display text-xl text-amber-alert">{error}</p>
      </div>
    );
  }

  if (!job || job.status !== "completed") {
    return <ProcessingState job={job} />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-3xl font-semibold text-ink-100"
      >
        Results &mdash; <span className="text-gradient">{job.original_filename}</span>
      </motion.h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total objects" value={job.total_objects ?? 0} />
        <StatCard label="Avg speed" value={job.avg_speed_kmh ?? "–"} unit="km/h" />
        <StatCard label="Max speed" value={job.max_speed_kmh ?? "–"} unit="km/h" accent="amber" />
        <StatCard label="Duration" value={job.total_frames && job.fps ? Math.round(job.total_frames / job.fps) : "–"} unit="s" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <VideoPlayer
          src={processedVideoUrl(job.processed_filename)}
          downloadUrl={processedVideoUrl(job.processed_filename)}
        />
        <div className="glass flex flex-col rounded-2xl p-5">
          <h3 className="font-display text-base text-ink-100">Export report</h3>
          <p className="mt-1 font-body text-sm text-ink-400">Per-object speed samples, tracking IDs, timestamps.</p>
          <div className="mt-4 flex gap-3">
            <a href={exportReportUrl(jobId, "csv")} className="flex-1 rounded-xl border border-white/10 py-2 text-center font-body text-sm text-ink-100 hover:border-cyan-glow">
              CSV
            </a>
            <a href={exportReportUrl(jobId, "json")} className="flex-1 rounded-xl border border-white/10 py-2 text-center font-body text-sm text-ink-100 hover:border-cyan-glow">
              JSON
            </a>
          </div>

          {stats?.tracks?.length > 0 && (
            <div className="mt-5 max-h-64 overflow-y-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="text-ink-400">
                  <tr>
                    <th className="pb-2">ID</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Avg</th>
                    <th className="pb-2">Max</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.tracks.map((t) => (
                    <tr key={t.tracking_id} className="border-t border-white/5 text-ink-100">
                      <td className="py-1.5">#{t.tracking_id}</td>
                      <td className="py-1.5 capitalize">{t.object_type}</td>
                      <td className="py-1.5">{t.avg_speed_kmh}</td>
                      <td className="py-1.5 text-amber-alert">{t.max_speed_kmh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {stats && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <SpeedChart data={stats.speed_timeline} />
          <ObjectTypeChart countsByType={stats.counts_by_type} />
        </div>
      )}
    </div>
  );
}

function ProcessingState({ job }) {
  const pct = job?.progress_pct ?? 0;
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <div className="radar-ring glass flex h-28 w-28 items-center justify-center rounded-full">
        <span className="font-mono text-xl text-cyan-glow">{pct}%</span>
      </div>
      <h2 className="mt-6 font-display text-2xl text-ink-100">Detecting, tracking, and clocking objects&hellip;</h2>
      <p className="mt-2 font-body text-sm text-ink-400">
        {job?.status === "pending" ? "Queued for processing" : "Running YOLOv11 + ByteTrack over every frame"}
      </p>
      <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-cyan-glow transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
