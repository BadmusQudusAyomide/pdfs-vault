/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        // Dark theme colors
        background: {
          DEFAULT: "#0f0f0f",
          secondary: "#1c1c1c",
          tertiary: "#141414",
        },
        foreground: {
          DEFAULT: "#eaeaea",
          secondary: "#9ca3af",
          muted: "#6b7280",
        },
        primary: {
          DEFAULT: "#06b6d4", // Cyan
          foreground: "#ffffff",
          hover: "#0891b2",
        },
        secondary: {
          DEFAULT: "#a855f7", // Violet
          foreground: "#ffffff",
          hover: "#9333ea",
        },
        accent: {
          DEFAULT: "#84cc16", // Lime
          foreground: "#000000",
          hover: "#65a30d",
        },
        neon: {
          cyan: "#06b6d4",
          violet: "#a855f7",
          lime: "#84cc16",
          pink: "#ec4899",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        glow: "glow 2s ease-in-out infinite alternate",
        float: "float 3s ease-in-out infinite",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(6, 182, 212, 0.5)" },
          "100%": {
            boxShadow:
              "0 0 20px rgba(6, 182, 212, 0.8), 0 0 30px rgba(6, 182, 212, 0.6)",
          },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
    },
  },
  plugins: [],
};
