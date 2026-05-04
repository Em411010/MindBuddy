/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFF8F0",
        "pastel-blue": "#B8D4E8",
        "soft-brown": "#C4956A",
        "warm-yellow": "#F5D77E",
        "buddy-pink": "#F5B8C4",
        "buddy-green": "#B8E4C9",
      },
      fontFamily: {
        rounded: ["Nunito_700Bold", "sans-serif"],
        body: ["Nunito_400Regular", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};
