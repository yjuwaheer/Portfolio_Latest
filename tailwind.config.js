/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17151F",
      },
      fontFamily: {
        sans: ['"Bricolage Grotesque"', '"Arial Narrow"', "sans-serif"],
      },
      screens: {
        // src/lib/layout.ts measures with the same sizes.
        short: { raw: "(max-height: 719px) and (max-width: 899px)" },
        wide: "900px",
        roomy: "1100px",
      },
    },
  },
  plugins: [],
};
