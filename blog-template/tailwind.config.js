/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html"],
  theme: {
    extend: {
      colors: {
        ink: "#18211b",
        paper: "#f6f5ef",
        moss: "#315c45",
        sage: "#dce6dc",
        clay: "#c96845",
        sand: "#e9dfcd"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"]
      },
      boxShadow: {
        soft: "0 20px 60px -30px rgba(24, 33, 27, 0.30)"
      }
    }
  },
  plugins: []
};
