/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./js/**/*.js"],
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        console: {
          primary: "#ff998c",
          "primary-content": "#fff3f1",
          secondary: "#79e3ad",
          "secondary-content": "#0c1512",
          accent: "#ff995a",
          neutral: "#232629",
          "neutral-content": "#f5f5f4",
          "base-100": "#232629",
          "base-200": "#1f2225",
          "base-300": "#17191c",
          "base-content": "#f5f5f4",
          error: "#ff998c",
          success: "#79e3ad",
          warning: "#ff995a",
          info: "#5aa9e6",
        },
      },
    ],
  },
}
