import forms from '@tailwindcss/forms';

// Jetons du design system AILES (export Stitch), noms simplifiés.
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette Stitch AILES : vert forêt (confiance) et vert citron (encouragement).
        primary: '#022C1E',
        'on-primary': '#FFFFFF',
        'primary-container': '#1C4233',
        'on-primary-container': '#86AE9B',
        secondary: '#58641E',
        'secondary-container': '#DBEA95',
        'on-secondary-container': '#5E6A24',
        tertiary: '#0B2419', // encre des titres : vert très foncé (Stitch met ses titres en vert ou en noir)
        error: '#BA1A1A',
        'error-container': '#FFDAD6',
        'on-error-container': '#93000A',
        surface: '#F9F9F7',
        'surface-lowest': '#FFFFFF',
        'surface-low': '#F4F4F1',
        'surface-container': '#EEEEEB',
        'surface-high': '#E8E8E5',
        'on-surface': '#1A1C1B',
        'on-surface-variant': '#414844',
        outline: '#717974',
        'outline-variant': '#C1C8C2',
        'tint-sage': '#E8EDE4',
        'tint-sand': '#EFE2D1',
        'tint-lavender': '#E6E8F4',
        success: '#1C4233',
        // Les classes amber-* et indigo-* déjà utilisées prennent les tons citron et vert de Stitch.
        amber: { 100: '#F1F6D8', 200: '#E7F0B8', 300: '#DBEA95', 400: '#C5D66E' },
        indigo: { 100: '#E3EDE6', 400: '#4E7A66', 500: '#2E5A47', 800: '#022C1E' },
      },

      borderRadius: { sm: '6px', DEFAULT: '10px', md: '12px', lg: '18px', xl: '26px', full: '9999px' },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        body: ['"Lexend Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Lexend Variable"', 'system-ui', 'sans-serif'],
        mono: ['"Source Code Pro"', 'monospace'],
      },
      fontSize: {
        'display-lg': ['48px', { lineHeight: '54px', letterSpacing: '-1px', fontWeight: '600' }],
        'display-sm': ['30px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-lg': ['32px', { lineHeight: '38px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-md': ['24px', { lineHeight: '30px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-sm': ['19px', { lineHeight: '26px', fontWeight: '600' }],
        'title-lg': ['17px', { lineHeight: '24px', fontWeight: '600' }],
        'title-md': ['15px', { lineHeight: '22px', fontWeight: '600' }],
        'title-sm': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '26px', fontWeight: '300' }],
        'body-md': ['14px', { lineHeight: '22px' }],
        'body-sm': ['12.5px', { lineHeight: '18px' }],
        'label-lg': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'label-md': ['12.5px', { lineHeight: '16px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.6px', fontWeight: '600' }],
      },
      maxWidth: { site: '1152px', task: '896px' },
    },
  },
  plugins: [forms],
};
