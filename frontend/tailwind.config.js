/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#05070B",
          900: "#0A0E14",
          800: "#12161F",
          700: "#1B212C",
        },
        cyan: {
          glow: "#00D9FF",
        },
        amber: {
          alert: "#FF9F1C",
        },
        ink: {
          100: "#E8EDF2",
          400: "#8B98A8",
          600: "#5B6576",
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
        glow: "0 0 40px rgba(0, 217, 255, 0.18)",
        card: "0 8px 30px rgba(0,0,0,0.35)",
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
      },
      animation: {
        sweep: "sweep 2.4s linear infinite",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
