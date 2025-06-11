import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#1D1D1D',
        'primary-blue': '#00527A',
        'text-gray': '#BFBFBF'
      }
    },
  },
  plugins: [],
};

export default config;