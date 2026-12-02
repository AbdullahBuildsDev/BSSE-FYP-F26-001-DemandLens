/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { brand: "#7c5cff", brand2: "#4c2fb3", ink: "#0b0b0c", panel: "#131316", line: "#26262d", muted: "#a1a1aa" },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Helvetica", "Arial", "sans-serif"] },
    },
  },
  plugins: [],
};
