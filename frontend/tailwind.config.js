/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          900: '#0f3d3e',
          800: '#155d5e',
          700: '#1b7d7e',
        },
        gray: {
          900: '#111827',
          800: '#1f2937',
          100: '#f3f4f6',
          50: '#f9fafb',
        }
      }
    },
  },
  plugins: [],
}
