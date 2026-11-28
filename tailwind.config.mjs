import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        clinical: {
          canvas: '#F8FAFC',
          surface: '#FFFFFF',
          ink: '#0A1633',
          muted: '#475569',
          dark: '#020617',
          // Aligned to www.senalogy.com & Senalogy_logo2.png brand cyan/blue
          teal: '#0891B2',
          'teal-hover': '#0E7490',
          cyan: '#06B6D4',
          blue: '#2563EB',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [typography],
};
