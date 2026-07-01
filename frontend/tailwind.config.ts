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
        brand: {
          teal: "#12806B",
          tealHover: "#0F6B5B",
          tealDark: "#0E4F45",
          primary: "#12806B",
          hover: "#0F6B5B",
          primaryDark: "#0E4F45",
          accent: "#F45B3B",
          accentHover: "#E24A2B",
          accentDark: "#D9431F",
          coral: "#F45B3B",
          coralHover: "#E24A2B",
          coralDark: "#D9431F",
          page: "#F5F6FA",
          surface: "#FFFFFF",
          strong: "#14171F",
          muted: "#5E6573",
          border: "#E3E7EE",
          soft: "#E3F2EF",
          softTeal: "#E3F2EF",
          softCoral: "#FEEDE8",
          white: "#FFFFFF",
        },
        background: "var(--bg-page)",
        foreground: "var(--text-strong)",
      },
      borderRadius: {
        btn: "8px",
        control: "8px",
        card: "20px",
        image: "28px",
        pill: "9999px",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(18, 128, 107, 0.05)",
        hover: "0 16px 36px rgba(18, 128, 107, 0.12)",
        pill: "0 10px 24px rgba(18, 128, 107, 0.25)",
        btn: "0 10px 24px rgba(18, 128, 107, 0.25)",
        float: "0 20px 40px rgba(18, 128, 107, 0.08)",
      },
      fontFamily: {
        heading: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        display: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        body: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      maxWidth: {
        container: "1200px",
      },
    },
  },
  plugins: [],
};

export default config;
