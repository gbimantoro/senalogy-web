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
          ink: '#0F172A',
          muted: '#475569',
          dark: '#0B1120',
          teal: '#0D9488',
          'teal-hover': '#0F766E',
          cyan: '#06B6D4',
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
