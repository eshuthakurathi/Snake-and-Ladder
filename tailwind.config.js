/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        mono: ["DM Mono", "monospace"],
      },
      colors: {
        ink: "#101827",
        panel: "#182437",
        lime: "#c6f36b",
        coral: "#ff786f",
      },
    },
  },
  plugins: [],
};