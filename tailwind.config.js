/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17151F",
        // The theme of the Tracker App, set in TrackerApp.tsx.
        tracker: Object.fromEntries(
          [50, 100, 200, 300, 400, 500, 600, 900].map((step) => [
            step,
            `var(--tracker-${step})`,
          ])
        ),
      },
      fontFamily: {
        sans: ['"Bricolage Grotesque"', '"Arial Narrow"', "sans-serif"],
      },
      screens: {
        // src/lib/layout.ts measures with the same sizes.
        short: { raw: "(max-height: 719px) and (max-width: 899px)" },
        // A phone on its side is wide too, but not high enough.
        wide: { raw: "(min-width: 900px) and (min-height: 520px)" },
        roomy: { raw: "(min-width: 1100px) and (min-height: 520px)" },
      },
    },
  },
  plugins: [],
};
