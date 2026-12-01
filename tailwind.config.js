/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060a17',
          900: '#0b132b',
          800: '#1c2541',
          700: '#273459',
          600: '#3a4a75',
        },
        skybrand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        purplebrand: {
          50: '#faf5ff',
          100: '#f3e8ff',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
        },
        orangebrand: {
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
        },
        cyanbrand: {
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(135deg, #0b132b 0%, #1c2541 40%, #4338ca 75%, #06b6d4 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 249, 255, 0.7) 100%)',
        'accent-gradient': 'linear-gradient(135deg, #f97316 0%, #ec4899 50%, #8b5cf6 100%)',
      },
      boxShadow: {
        'glow-cyan': '0 0 25px -5px rgba(6, 182, 212, 0.3)',
        'glow-orange': '0 0 25px -5px rgba(249, 115, 22, 0.3)',
        'premium': '0 10px 30px -5px rgba(11, 19, 43, 0.08), 0 4px 6px -2px rgba(11, 19, 43, 0.03)',
        'premium-lg': '0 20px 40px -10px rgba(11, 19, 43, 0.15)',
      }
    },
  },
  plugins: [],
}

