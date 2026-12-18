import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-primary": "var(--bg-primary)",
        "bg-secondary": "var(--bg-secondary)",
        accent: "var(--accent)",
        "accent-text": "var(--accent-text)",
        "accent-orange": "var(--accent-orange)",
        "accent-red": "var(--accent-red)",
        "text-primary": "var(--text-primary)",
        "text-muted": "var(--text-muted)",
        "grid-lines": "var(--grid-lines)",
        metal: "var(--metal)",
        primary: "var(--accent)",
        card: "rgba(var(--card-rgb), 0.85)",
        foreground: "var(--text-primary)",
        "muted-foreground": "var(--text-muted)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-archivo)", "Archivo", "Arial Black", "sans-serif"],
      },
      letterSpacing: {
        wider2: "0.12em",
      },
    },
  },
  plugins: [],
};

export default config;
