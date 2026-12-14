import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        px: {
          navy: "#142280",
          "navy-dark": "#0c1659",
          blue: "#4258a6",
          sky: "#c3ecf6",
          ice: "#e1ecff",
          red: "#e50012",
          paper: "#f0f0f0",
          ink: "#1e1e1e",
          yellow: "#ffe7a5",
          gold: "#f9ab00",
          mint: "#ccf6c5",
          periwinkle: "#d3e3fd",
          blush: "#fbe4e2",
        },
      },
      fontFamily: {
        sans: ['"Noto Sans TC"', "system-ui", "sans-serif"],
        mono: ['"Courier New"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        brutal: "3px 4px 0 #1e1e1e",
        "brutal-sm": "2px 3px 0 #1e1e1e",
        "brutal-navy": "4px 4px 0 #142280",
      },
    },
  },
  plugins: [],
};

export default config;
