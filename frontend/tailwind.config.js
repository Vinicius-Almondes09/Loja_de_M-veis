/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Brand palette ──────────────────────────────
        brand: {
          navy:    "#050B1F",   // background principal
          blue:    "#1B3A8A",   // azul escuro
          accent:  "#2D5BE3",   // azul destaque / CTA
          gold:    "#F5A623",   // laranja / amarelo marca
          orange:  "#FF6B35",   // laranja secundário
        },
        // ── Surface tones ──────────────────────────────
        surface: {
          1: "rgba(255,255,255,0.03)",
          2: "rgba(255,255,255,0.06)",
          3: "rgba(255,255,255,0.10)",
        },
        // ── Text hierarchy ─────────────────────────────
        text: {
          primary:   "#E8EDF5",
          secondary: "#8A9BC0",
          muted:     "#4A6080",
          dim:       "#3A4A60",
        },
        // ── Semantic ───────────────────────────────────
        success: "#00D48A",
        warning: "#F5C623",
        danger:  "#D0021B",
        info:    "#4A90D9",
      },
      fontFamily: {
        sans:    ["'DM Sans'", "ui-sans-serif", "system-ui"],
        display: ["'Syne'", "'DM Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "20px",
        "4xl": "28px",
      },
      boxShadow: {
        "glow-blue":   "0 8px 32px rgba(45,91,227,0.40)",
        "glow-gold":   "0 8px 28px rgba(245,166,35,0.35)",
        "glow-green":  "0 8px 24px rgba(0,212,138,0.30)",
        "card":        "0 1px 3px rgba(0,0,0,0.4), 0 4px 24px rgba(0,0,0,0.3)",
      },
      animation: {
        "fade-up":   "fadeUp 0.6s ease forwards",
        "fade-in":   "fadeIn 0.4s ease forwards",
        "pulse-slow":"pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "spin-slow": "spin 3s linear infinite",
        "bounce-y":  "bounceY 2s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        bounceY: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(8px)" },
        },
      },
      screens: {
        xs: "380px",
      },
    },
  },
  plugins: [],
}

