import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        canvas: "#F5F6F8",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#111827",
          secondary: "#64748B",
          muted: "#94A3B8",
        },
        line: "#E2E8F0",
        hustle: {
          red: "#F04438",
          "red-dark": "#D92D20",
          "red-light": "#FEE4E2",
          orange: "#FF8A24",
          gold: "#F59E0B",
          blue: "#0284C7",
          green: "#159B68",
          dark: "#111827",
        },
        charcoal: {
          950: "#0B0D11",
          900: "#111827",
          850: "#151A24",
          800: "#1E2430",
          750: "#1F2937",
          700: "#20242C",
          600: "#374151",
          500: "#475569",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        heading: ["var(--font-roboto-condensed)", "var(--font-roboto)", "sans-serif"],
        sans: ["var(--font-roboto)", "sans-serif"],
      },
      animation: {
        ticker: "ticker 42s linear infinite",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
