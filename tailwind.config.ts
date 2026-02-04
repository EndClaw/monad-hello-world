import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        magenta: '#FF00FF',
        cyan: '#00FFFF',
        purple: '#9932CC',
        dark: '#0A0A1A',
        darker: '#050510',
        gray: '#1A1A2E',
        light: '#E8E8F0',
        success: '#00FF94',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        code: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
