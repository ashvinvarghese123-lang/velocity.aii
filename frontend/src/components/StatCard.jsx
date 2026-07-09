import { motion } from "framer-motion";

export default function StatCard({ label, value, unit, accent = "cyan" }) {
  const accentColor = accent === "amber" ? "text-amber-alert" : "text-cyan-glow";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="radar-ring glass rounded-2xl p-5"
    >
      <p className="font-body text-xs uppercase tracking-wider text-ink-400">{label}</p>
      <p className={`mt-2 font-mono text-3xl font-semibold ${accentColor}`}>
        {value}
        {unit && <span className="ml-1 text-base text-ink-400">{unit}</span>}
      </p>
    </motion.div>
  );
}
