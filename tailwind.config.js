/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{html,ts}',
    './node_modules/flowbite/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          200: "#FDEDC3",
          300: "#FBDB86",
          400: "#F8CA4A",
          500: "#F6B80D",
          DEFAULT: "#F6B80D"
        },
        accent: {
          200: "#BFEBF1",
          300: "#80D7E3",
          400: "#40C2D6",
          500: "#00AEC8",
          DEFAULT: "#00AEC8",
        },
        background: {
          200: "#C8C7C7",
          300: "#918F8F",
          400: "#5A5758",
          500: "#231F20",
          DEFAULT: "#231F20",
        },
        success: {
          200: "#BFE6CC",
          300: "#80CC99",
          400: "#40B366",
          500: "#009A33",
          DEFAULT: "#009A33",
        },
        danger: {
          200: "#FFCBCB",
          300: "#FF9898",
          400: "#FF6464",
          500: "#FF3131",
          DEFAULT: "#FF3131",
        }
      },
      fontFamily: {
        'open-sans': ['Open Sans', 'sans-serif'],
        nexa: ['Nexa', 'sans-serif']
      },
      backgroundImage: {
        'platform-pattern': 'url(\'/assets/img/background/platform.png\')',
        'auth-signup': 'url(\'/assets/img/background/auth-signup.png\')'
      },
      spacing: {
        23: '5.625rem'
      },
      boxShadow: {
        confirmButton: '0px 0px 6px 0px rgba(255, 255, 255, 0.20)',
        cancelButton: '0px 0px 14px 0px rgba(246, 184, 13, 0.25)',
        input: "0px 4px 10px 0px rgba(0, 0, 0, 0.20) inset"
      },
    }
  },
  plugins: [
    require('flowbite/plugin'),
    require('tailwind-scrollbar-hide')
  ],
}
