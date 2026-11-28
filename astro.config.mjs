import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';

export default defineConfig({
  site: 'https://www.senalogy.com',
  output: 'static',
  trailingSlash: 'always',
  adapter: cloudflare({
    imageService: 'compile',
  }),
  i18n: {
    defaultLocale: 'id',
    locales: ['id', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
    sitemap({
      filter: (page) =>
        !page.includes('/terima-kasih/') && !page.includes('/keystatic'),
      i18n: {
        defaultLocale: 'id',
        locales: {
          id: 'id-ID',
          en: 'en',
        },
      },
    }),
    keystatic(),
  ],
});
