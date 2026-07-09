import { motion } from "framer-motion";

const chips = [
  { label: "Any video file", detail: "MP4, AVI, MOV, MKV" },
  { label: "9 object types", detail: "cars to pedestrians" },
  { label: "One video, full report", detail: "annotated clip + charts" },
];

export default function Explainer() {
  return (
    <section className="bg-mist py-24">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
        >
          What is Velocity.AI?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink-400"
        >
          It's a tool that watches a video for you. Give it any clip &mdash; a road, a driveway, a
          bike path &mdash; and it automatically spots every moving car, cyclist, or person,
          follows each one across the footage, and works out how fast they were really going. No
          radar equipment, no manual stopwatch, no guesswork.
        </motion.p>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {chips.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
              className="glass-solid rounded-2xl px-5 py-6"
            >
              <p className="font-display text-lg font-semibold text-ink">{c.label}</p>
              <p className="mt-1 font-body text-sm text-ink-400">{c.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
