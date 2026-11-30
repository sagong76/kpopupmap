import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://kpopupmap.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/cards/') && !page.includes('/course/'),
      i18n: { defaultLocale: 'ko', locales: { ko: 'ko-KR', ja: 'ja-JP', en: 'en-US' } },
    }),
  ],
});
