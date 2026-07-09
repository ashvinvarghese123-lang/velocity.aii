import { motion } from "framer-motion";

export default function StatCard({ label, value, unit, accent = "signal" }) {
  const accentColor = accent === "amber" ? "text-amber-alert" : "text-signal";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-solid rounded-2xl p-5 shadow-card"
    >
      <p className="font-body text-xs uppercase tracking-wider text-ink-400">{label}</p>
      <p className={`mt-2 font-mono text-3xl font-semibold ${accentColor}`}>
        {value}
        {unit && <span className="ml-1 text-base text-ink-400">{unit}</span>}
      </p>
    </motion.div>
  );
}
