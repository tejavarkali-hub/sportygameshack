import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./store/**/*.{ts,tsx}",
    "./engine/**/*.{ts,tsx}",
    "./games/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        bg: "#060a17",
        panel: "#0f162c",
        accent: "#22d3ee",
        hot: "#f97316",
        lime: "#a3e635"
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: "0.7" },
          "50%": { opacity: "1" }
        },
        heartbeat: {
          "0%, 100%": { transform: "scale(1)" },
          "30%": { transform: "scale(1.03)" },
          "45%": { transform: "scale(0.99)" },
          "60%": { transform: "scale(1.02)" }
        }
      },
      animation: {
        pulseSoft: "pulseSoft 1.2s ease-in-out infinite",
        heartbeat: "heartbeat 1.4s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
