import type { Config } from "tailwindcss";

// Design tokens ported verbatim from the design handoff README.
// Do not change these hex values without checking with product/design; they are final in the handoff.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-nunito)", "sans-serif"],
      },
      colors: {
        page: "#eef1f6",
        ink: "#10182b",
        sidebar: "#10182b",
        muted1: "#8b93a7",
        muted2: "#5b6478",
        muted3: "#b0b6c4",
        text2: "#2b3346",
        border1: "#e3e7f0",
        border2: "#eef0f5",
        border3: "#d7dce6",
        blue: "#1cb0f6",
        blueDark: "#0d8fd6",
        green: "#58cc02",
        green2: "#22c55e",
        green3: "#16a34a",
        greenBg: "#eafbe8",
        greenBg2: "#e7f9e5",
        red: "#ef4444",
        redBg: "#ffeef0",
        redBg2: "#ffd8dc",
        amber: "#f5c542",
        amberDark: "#b5760a",
        amberBg: "#fff7e0",
        purple: "#8b5cf6",
        purpleBg: "#f1e9ff",
        indigo: "#4759f5",
        topicArchaeology: "#8b5cf6",
        topicGeology: "#f59e0b",
        topicEcology: "#22c55e",
        topicPsychology: "#3b82f6",
        examInk: "#1a1a1a",
        examGray1: "#f2f2f0",
        examGray2: "#ddd",
        examGray3: "#fbfbfa",
      },
      spacing: {
        "4.5": "1.125rem",
        "5.5": "1.375rem",
        "6.5": "1.625rem",
      },
      borderRadius: {
        "4xl": "26px",
      },
      boxShadow: {
        card: "0 3px 12px rgba(16,24,43,0.06)",
        elevated: "0 6px 16px rgba(16,24,43,0.2)",
        popCard: "0 12px 30px rgba(16,24,43,0.14)",
      },
      keyframes: {
        popIn: {
          "0%": { transform: "scale(.5)", opacity: "0" },
          "65%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        confettiFall: {
          "0%": { transform: "translateY(-40px) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(640px) rotate(400deg)", opacity: "0" },
        },
      },
      animation: {
        popIn: "popIn 0.5s ease",
        confettiFall: "confettiFall 2s ease-in 1",
      },
    },
  },
  plugins: [],
};

export default config;
