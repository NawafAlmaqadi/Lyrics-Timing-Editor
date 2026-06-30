/** @type {import("tailwindcss").Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          300:"#9db0ff",400:"#7a8eff",500:"#5c6aff",
          600:"#4048f5",700:"#3236d8"
        }
      },
      animation: { "pulse-fast": "pulse 0.8s cubic-bezier(0.4,0,0.6,1) infinite" }
    }
  },
  plugins: []
};
