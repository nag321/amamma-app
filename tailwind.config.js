/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        amma: {
          navy: "#1E293B",
          deep: "#0F172A",
          rose: "#F43F5E",
          blush: "#FFF1F2",
          softpink: "#FFE4E6",
          warmgray: "#F8FAFC",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};