import type { Config } from "tailwindcss";

/**
 * Design tokens for the AI Birthday Website.
 * Dark, premium, Apple-inspired palette: black / charcoal base with
 * purple + blue accents and soft glowing gradients.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#06060A",
        charcoal: "#0E0E14",
        surface: "rgba(255,255,255,0.04)",
        accent: {
          purple: "#8B5CF6",
          blue: "#3B82F6",
          violet: "#A78BFA",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        glow: "0 0 60px -15px rgba(139,92,246,0.45)",
        "glow-blue": "0 0 60px -15px rgba(59,130,246,0.45)",
        card: "0 8px 40px -12px rgba(0,0,0,0.6)",
        "card-hover": "0 20px 60px -16px rgba(139,92,246,0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-18px)" },
        },
        "blob-drift": {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(40px, -30px) scale(1.08)" },
          "66%": { transform: "translate(-30px, 20px) scale(0.95)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "gradient-shift": "gradient-shift 14s ease infinite",
        float: "float 6s ease-in-out infinite",
        "blob-drift": "blob-drift 22s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
