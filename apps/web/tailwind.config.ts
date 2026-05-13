import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        nistula: {
          bark: "#3b1f17",
          mist: "#f3f3f3",
          ember: "#d98c2b",
          ivory: "#fff8ef",
          ink: "#130b08"
        }
      },
      fontFamily: {
        playfair: ["var(--font-playfair)"],
        oswald: ["var(--font-oswald)"],
        sans: ["var(--font-inter)"]
      },
      boxShadow: {
        glow: "0 20px 80px rgba(217, 140, 43, 0.22)"
      }
    }
  },
  plugins: []
};

export default config;
