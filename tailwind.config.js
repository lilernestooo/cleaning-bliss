/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#38bdf8', // sky-400
          DEFAULT: '#0ea5e9', // sky-500
          dark: '#0369a1', // sky-700
        },
        secondary: '#6366f1', // indigo-500
        success: '#22c55e', // green-500
        warning: '#f59e0b', // amber-500
        danger: '#ef4444',  // red-500
        surface: '#f8fafc', // slate-50
      },
    },
  },
  plugins: [],
}