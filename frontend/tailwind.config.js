/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Official MANDIQ.MA palette (from the client's information pack)
        ink: '#0A0A0A',
        cream: '#F4EFE4',
        gold: {
          DEFAULT: '#C9A44C',
          dark: '#A8842F', // use for gold on cream backgrounds
        },
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      maxWidth: {
        content: '72rem',
      },
    },
  },
  plugins: [],
}