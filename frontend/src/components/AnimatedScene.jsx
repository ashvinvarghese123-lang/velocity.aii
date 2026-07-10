import { motion } from "framer-motion";

/**
 * A looping, hand-drawn-style line animation that explains the product at a
 * glance: a road scene where a car, a cyclist, and a pedestrian each move
 * past, tracked by a dashed AI bounding box with a live speed readout, plus
 * a periodic "scan" sweep. Pure black stroke on white/transparent, no fill
 * photography or video asset — drawn and animated live so it stays crisp
 * at any size and costs nothing to load.
 */
export default function AnimatedScene({ className = "" }) {
  return (
    <svg
      viewBox="0 0 1400 560"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="sceneClip">
          <rect x="0" y="0" width="1400" height="560" />
        </clipPath>
      </defs>

      <g clipPath="url(#sceneClip)">
        {/* Horizon / road line */}
        <line x1="0" y1="430" x2="1400" y2="430" stroke="#1D1D1F" strokeWidth="2" />

        {/* Scrolling lane dashes */}
        <motion.g
          animate={{ x: [-80, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <rect key={i} x={i * 80} y="470" width="40" height="6" rx="3" fill="#C7C7CC" />
          ))}
        </motion.g>

        {/* AI scan sweep */}
        <motion.rect
          x="0"
          y="0"
          width="1400"
          height="90"
          fill="url(#scanGradient)"
          animate={{ y: [-90, 560] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }}
        />
        <defs>
          <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0066FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#0066FF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#0066FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* --- Car, tracked --- */}
        <motion.g
          animate={{ x: [-260, 1500] }}
          transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
        >
          {/* dashed tracking box */}
          <rect x="0" y="330" width="190" height="105" rx="10" fill="none" stroke="#1D1D1F" strokeWidth="2" strokeDasharray="7 6" />
          <g transform="translate(0,-26)">
            <rect x="0" y="292" width="128" height="26" rx="13" fill="#1D1D1F" />
            <text x="12" y="309" fontFamily="JetBrains Mono, monospace" fontSize="13" fill="#FFFFFF">
              Car &middot; 42 km/h
            </text>
          </g>
          {/* car silhouette (simple line-art) */}
          <path
            d="M20 430
               L20 405
               Q20 392 34 388
               L60 378
               Q76 358 104 358
               L138 358
               Q160 358 172 378
               L182 388
               Q196 392 196 405
               L196 430"
            fill="#FFFFFF"
            stroke="#1D1D1F"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="55" cy="430" r="16" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="4" />
          <circle cx="160" cy="430" r="16" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="4" />
          <line x1="88" y1="378" x2="150" y2="378" stroke="#1D1D1F" strokeWidth="3" />
          {/* speed lines */}
          <line x1="-40" y1="395" x2="-10" y2="395" stroke="#1D1D1F" strokeWidth="3" strokeLinecap="round" />
          <line x1="-52" y1="410" x2="-14" y2="410" stroke="#1D1D1F" strokeWidth="3" strokeLinecap="round" />
        </motion.g>

        {/* --- Cyclist, tracked, slower + smaller, further back --- */}
        <motion.g
          animate={{ x: [-140, 1500] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear", delay: 1 }}
        >
          <rect x="500" y="352" width="96" height="82" rx="8" fill="none" stroke="#1D1D1F" strokeWidth="2" strokeDasharray="6 5" />
          <g transform="translate(500,-22)">
            <rect x="0" y="330" width="96" height="24" rx="12" fill="#1D1D1F" />
            <text x="10" y="347" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#FFFFFF">
              Bike &middot; 18 km/h
            </text>
          </g>
          <circle cx="524" cy="428" r="13" fill="none" stroke="#1D1D1F" strokeWidth="3" />
          <circle cx="572" cy="428" r="13" fill="none" stroke="#1D1D1F" strokeWidth="3" />
          <path d="M524 428 L548 400 L572 428 M548 400 L544 384 M536 384 L556 384" fill="none" stroke="#1D1D1F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="546" cy="374" r="7" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="3" />
        </motion.g>

        {/* --- Pedestrian, tracked, slowest --- */}
        <motion.g
          animate={{ x: [-60, 1500] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear", delay: 3 }}
        >
          <rect x="900" y="358" width="54" height="76" rx="8" fill="none" stroke="#1D1D1F" strokeWidth="2" strokeDasharray="5 4" />
          <g transform="translate(900,-22)">
            <rect x="0" y="336" width="112" height="24" rx="12" fill="#1D1D1F" />
            <text x="10" y="353" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#FFFFFF">
              Person &middot; 5 km/h
            </text>
          </g>
          <circle cx="927" cy="374" r="9" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="3" />
          <path d="M927 383 L927 412 M927 392 L910 402 M927 392 L944 402 M927 412 L913 430 M927 412 L941 430" fill="none" stroke="#1D1D1F" strokeWidth="3" strokeLinecap="round" />
        </motion.g>
      </g>
    </svg>
  );
}
