import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: "#FFF3E0",
          100: "#FFE0B2",
          200: "#FFCC80",
          300: "#FFB74D",
          400: "#FFA726",
          500: "#F57C00",
          600: "#E65100",
          700: "#BF360C",
        },
        cream: {
          50: "#FFFDF8",
          100: "#FFF8E7",
          200: "#F5E9CE",
          300: "#E8D5B0",
        },
        leaf: {
          50: "#E8F5E9",
          100: "#C8E6C9",
          500: "#43A047",
          600: "#2E7D32",
          700: "#1B5E20",
        },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Noto Sans Devanagari",
          "Kohinoor Devanagari",
          "Nirmala UI",
          "sans-serif",
        ],
        display: ["Georgia", "Cambria", "Times New Roman", "Noto Sans Devanagari", "serif"],
      },
      boxShadow: {
        warm: "0 10px 30px -10px rgba(230, 81, 0, 0.18)",
        card: "0 4px 20px -4px rgba(45, 25, 10, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
