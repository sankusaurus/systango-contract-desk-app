/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07101e",
          900: "#0b1628",
          800: "#13233a",
        },
        teal: {
          450: "#24a69a",
        },
      },
      boxShadow: {
        card: "0 12px 35px -22px rgba(15, 23, 42, 0.35)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
