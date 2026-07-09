import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const features = [
  {
    title: "Detects almost anything that moves",
    body: "Cars, motorcycles, buses, trucks, bicycles, pedestrians, even animals — recognized automatically, no setup required.",
    icon: CarIcon,
  },
  {
    title: "Real-world speed, not guesses",
    body: "Every reading is calibrated against a distance you measured yourself, and shown in km/h, mph, and m/s.",
    icon: GaugeIcon,
  },
  {
    title: "An annotated video you can keep",
    body: "Download the processed clip with boxes, IDs, and speeds burned in — ready to share or review frame by frame.",
    icon: PlayIcon,
  },
  {
    title: "A dashboard, not just numbers",
    body: "See speed trends over time, an object-type breakdown, and every individual tracked object in one view.",
    icon: ChartIcon,
  },
];

function TiltCard({ feature }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 });

  function onMove(e) {
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  }
  function onLeave() {
    mx.set(0.5);
    my.set(0.5);
  }

  const Icon = feature.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5 }}
      style={{ perspective: 800 }}
    >
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="glass-solid h-full rounded-2xl p-6 shadow-card transition-shadow hover:shadow-lift"
      >
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-signal-soft text-signal"
          style={{ transform: "translateZ(30px)" }}
        >
          <Icon />
        </div>
        <h3 className="mt-5 font-display text-base font-semibold text-ink" style={{ transform: "translateZ(20px)" }}>
          {feature.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-400" style={{ transform: "translateZ(20px)" }}>
          {feature.body}
        </p>
      </motion.div>
    </motion.div>
  );
}

export default function FeatureGrid() {
  return (
    <section className="bg-mist py-28">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="max-w-xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">Capabilities</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Built for anyone who needs to know how fast.
          </h2>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <TiltCard key={f.title} feature={f} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13l1.5-4.5A2 2 0 016.4 7h11.2a2 2 0 011.9 1.5L21 13m-18 0v4a1 1 0 001 1h1a1 1 0 001-1v-1h12v1a1 1 0 001 1h1a1 1 0 001-1v-4m-18 0h18M7 16.5h.01M17 16.5h.01" />
    </svg>
  );
}
function GaugeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12l4-4M12 12v.01" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5l-4.5-3v6l4.5-3z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V9m6 10V5m6 14v-7" />
    </svg>
  );
}
