import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export default function Hero() {
  const stageRef = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 120, damping: 15 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 120, damping: 15 });

  function handleMouseMove(e) {
    const rect = stageRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  }

  function handleMouseLeave() {
    mx.set(0.5);
    my.set(0.5);
  }

  function scrollToAnalyze() {
    document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section className="relative overflow-hidden pt-10">
      {/* Ambient depth blobs */}
      <div className="blob h-[420px] w-[420px] bg-signal/30 animate-blob-float -left-32 top-10" />
      <div className="blob h-[380px] w-[380px] bg-amber-alert/20 animate-blob-float right-[-140px] top-64" style={{ animationDelay: "-6s" }} />

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pb-24 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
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

        {/* Signature: 3D parallax tracking card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="tilt-stage mx-auto w-full max-w-md"
          ref={stageRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative rounded-[28px] bg-ink p-3 shadow-lift"
          >
            {/* mock video frame */}
            <div
              className="relative aspect-[4/3] overflow-hidden rounded-[20px]"
              style={{
                background:
                  "linear-gradient(160deg, #1b2534 0%, #0f1620 55%, #060a10 100%)",
              }}
            >
              {/* faux road horizon lines for depth */}
              <div className="absolute inset-x-0 bottom-0 h-2/3 opacity-30" style={{
                background: "repeating-linear-gradient(transparent 0 22px, rgba(255,255,255,0.08) 22px 23px)",
              }} />

              {/* tracked object 1 */}
              <div className="absolute left-[18%] top-[38%]" style={{ transform: "translateZ(40px)" }}>
                <motion.div
                  animate={{ x: [0, 26, 0], y: [0, -6, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="h-16 w-24 rounded-md border-2 border-signal"
                >
                  <span className="absolute -top-7 left-0 whitespace-nowrap rounded-md bg-signal px-2 py-1 font-mono text-[10px] font-semibold text-white">
                    Car #12 &middot; 42 km/h
                  </span>
                </motion.div>
              </div>

              {/* tracked object 2 */}
              <div className="absolute right-[16%] top-[58%]" style={{ transform: "translateZ(30px)" }}>
                <motion.div
                  animate={{ x: [0, -18, 0], y: [0, 5, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                  className="h-10 w-10 rounded-md border-2 border-amber-alert"
                >
                  <span className="absolute -top-7 right-0 whitespace-nowrap rounded-md bg-amber-alert px-2 py-1 font-mono text-[10px] font-semibold text-white">
                    Person &middot; 5 km/h
                  </span>
                </motion.div>
              </div>
            </div>

            {/* card footer, like a device label */}
            <div className="flex items-center justify-between px-2 pb-1 pt-3">
              <span className="font-mono text-[11px] text-white/50">live_feed_01.mp4</span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-white/50">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                tracking
              </span>
            </div>
          </motion.div>

          {/* depth shadow card behind, offset */}
          <div
            className="absolute inset-0 -z-10 translate-x-4 translate-y-6 rounded-[28px] bg-ink/10 blur-xl"
            aria-hidden
          />
        </motion.div>
      </div>
    </section>
  );
}
