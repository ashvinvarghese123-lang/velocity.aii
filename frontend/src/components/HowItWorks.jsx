import { motion } from "framer-motion";

const steps = [
  {
    n: "01",
    title: "Upload your footage",
    body: "Drop in a video of the scene you want measured — traffic on a street, a bike lane, a driveway, anything with movement.",
  },
  {
    n: "02",
    title: "Mark a known distance",
    body: "Click two points in the frame that you know the real-world distance between, like a lane marking. That's the only manual step.",
  },
  {
    n: "03",
    title: "AI detects & tracks",
    body: "Velocity.AI scans every frame, draws a box around each moving object, and follows it from one frame to the next.",
  },
  {
    n: "04",
    title: "Get your results",
    body: "Watch the annotated video back, or open the dashboard for speed charts, top speeds, and a downloadable report.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-paper py-28">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="max-w-xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">Process</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            From video to verdict, in four steps.
          </h2>
        </motion.div>

        <div className="relative mt-16 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* connecting line, desktop only */}
          <div className="pointer-events-none absolute left-0 right-0 top-6 hidden h-px bg-fog lg:block" />

          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              className="relative"
            >
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-ink font-mono text-sm font-semibold text-white">
                {s.n}
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-400">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
