import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        studio: {
          white: "#FFFFFF",
          black: "#000000",
          surface: "#EAEAEA",
          muted: "#F3F4F6",
          border: "#E5E7EB",
        },
      },
    },
  },
  plugins: [],
};

export default config;
