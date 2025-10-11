/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          primary: "#1f2b6c", 
          accent: "#159eec",  
        },
        fontFamily: {
          display: ["Yeseva One", "serif"],
          sans: ["Work Sans", "ui-sans-serif", "system-ui"],
        },
      },
    },
    plugins: [],
  }
