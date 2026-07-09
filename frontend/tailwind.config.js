/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFFFFF",
        mist: "#F5F5F7",
        fog: "#E8E8ED",
        ink: {
          DEFAULT: "#1D1D1F",
          100: "#1D1D1F",
          400: "#6E6E73",
          600: "#8A8A8F",
        },
        signal: {
          DEFAULT: "#0066FF",
          glow: "#0066FF",
          soft: "#EAF1FF",
        },
        amber: {
          alert: "#FF6B00",
        },
        // legacy dark-theme tokens kept for any lingering references
        base: {
          950: "#05070B",
          900: "#0A0E14",
          800: "#12161F",
          700: "#1B212C",
        },
        cyan: {
          glow: "#0066FF",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glow: "0 0 60px rgba(0, 102, 255, 0.15)",
        card: "0 20px 60px rgba(29, 29, 31, 0.08)",
        lift: "0 30px 80px rgba(29, 29, 31, 0.16)",
      },
      keyframes: {
        sweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.5 },
        },
        blobFloat: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(3%, -4%) scale(1.05)" },
          "66%": { transform: "translate(-2%, 3%) scale(0.97)" },
        },
      },
      animation: {
        sweep: "sweep 2.4s linear infinite",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
        "blob-float": "blobFloat 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
