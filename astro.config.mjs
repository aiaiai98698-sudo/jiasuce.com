import { defineConfig } from 'astro/config';

const isIndexable = process.env.INDEXABLE !== 'false';
const promoEnabled = process.env.PROMO_ENABLED !== 'false';

export default defineConfig({
  site: 'https://jiasuce.com',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  vite: {
    define: {
      __SITE_INDEXABLE__: JSON.stringify(isIndexable),
      __PROMO_ENABLED__: JSON.stringify(promoEnabled),
    },
  },
});
