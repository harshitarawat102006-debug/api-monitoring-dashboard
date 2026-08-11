/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0C0A09",
        surface: "#171412",
        surfaceHover: "#211D1A",
        border: "#2B2521",
        brand: {
          DEFAULT: "#E11D2E",
          hover: "#F5384A",
          soft: "#E11D2E",
        },
        signal: {
          up: "#4ADE80",
          warn: "#FBBF24",
          down: "#F87171",
          idle: "#78716C",
        },
        ink: {
          primary: "#F5F0EA",
          muted: "#A39A8F",
          faint: "#5C544C",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        barGrow: {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
        },
        flashRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(225,29,46,0.5)" },
          "70%": { boxShadow: "0 0 0 8px rgba(225,29,46,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(225,29,46,0)" },
        },
      },
      animation: {
        fadeInUp: "fadeInUp 0.4s ease-out",
        barGrow: "barGrow 0.5s ease-out",
        flashRing: "flashRing 1s ease-out",
      },
    },
  },
  plugins: [],
};

