import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getHistory } from "../api/client.js";
import StatCard from "../components/StatCard.jsx";

const STATUS_COLOR = {
  completed: "text-cyan-glow",
  processing: "text-amber-alert",
  pending: "text-ink-400",
  failed: "text-red-400",
};

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory()
      .then(setJobs)
      .finally(() => setLoading(false));
  }, []);

  const completed = jobs.filter((j) => j.status === "completed");
  const totalObjects = completed.reduce((s, j) => s + (j.total_objects || 0), 0);
  const avgSpeed = completed.length
    ? Math.round((completed.reduce((s, j) => s + (j.avg_speed_kmh || 0), 0) / completed.length) * 10) / 10
    : "–";
  const maxSpeed = completed.length ? Math.max(...completed.map((j) => j.max_speed_kmh || 0)) : "–";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl font-semibold text-ink-100">
        Traffic <span className="text-gradient">dashboard</span>
      </h1>
      <p className="mt-1 font-body text-ink-400">Overview across every video you've analyzed.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Videos analyzed" value={jobs.length} />
        <StatCard label="Objects tracked" value={totalObjects} />
        <StatCard label="Avg speed" value={avgSpeed} unit="km/h" />
        <StatCard label="Fastest object" value={maxSpeed} unit="km/h" accent="amber" />
      </div>

      <div className="mt-8 glass rounded-2xl p-2">
        {loading && <p className="p-6 font-body text-sm text-ink-400">Loading history&hellip;</p>}
        {!loading && jobs.length === 0 && (
          <div className="p-10 text-center">
            <p className="font-body text-ink-400">No videos analyzed yet.</p>
            <Link to="/" className="mt-3 inline-block font-body text-sm text-cyan-glow underline">
              Analyze your first video
            </Link>
          </div>
        )}
        {jobs.map((job, i) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.03 }}
          >
            <Link
              to={`/results/${job.id}`}
              className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 transition-colors hover:bg-white/[0.04]"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-sm text-ink-100">{job.original_filename}</p>
                <p className="font-mono text-xs text-ink-400">{new Date(job.created_at).toLocaleString()}</p>
              </div>
              <span className={`font-mono text-xs uppercase ${STATUS_COLOR[job.status] || "text-ink-400"}`}>
                {job.status}
              </span>
              <span className="w-20 text-right font-mono text-sm text-ink-100">
                {job.avg_speed_kmh ? `${job.avg_speed_kmh} km/h` : "–"}
              </span>
              <span className="w-16 text-right font-mono text-sm text-ink-400">{job.total_objects ?? "–"} obj</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
