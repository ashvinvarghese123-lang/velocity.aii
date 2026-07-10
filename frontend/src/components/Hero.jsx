import { motion } from "framer-motion";
import AnimatedScene from "./AnimatedScene.jsx";

export default function Hero() {
  function scrollToAnalyze() {
    document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section className="relative overflow-hidden bg-paper">
      {/* Animated black-line explainer scene, full-bleed background */}
      <div className="absolute inset-0">
        <AnimatedScene className="h-full w-full" />
        {/* Fade so headline text stays legible over the line art */}
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/85 to-white/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pb-24 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">
            Computer vision &middot; Speed measurement
          </p>
          <h1 className="mt-5 font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Every moving thing
            <br />
            has a number.
            <br />
            <span className="text-gradient">We find it.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-400">
            Velocity.AI watches a video and works out exactly how fast every car, bike, bus, or
            person in it is moving &mdash; in real km/h, with no radar gun and no special
            hardware. Just footage, and a distance you already know.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              onClick={scrollToAnalyze}
              className="rounded-full bg-ink px-7 py-3.5 font-body text-sm font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              Analyze a video
            </button>
            <a
              href="#how-it-works"
              className="rounded-full px-6 py-3.5 font-body text-sm font-semibold text-ink-400 transition-colors hover:text-ink"
            >
              See how it works ↓
            </a>
          </div>
        </motion.div>
      </div>

      {/* Reserve room below the copy for the scene to read clearly */}
      <div className="relative h-40 sm:h-56" aria-hidden />
    </section>
  );
}
