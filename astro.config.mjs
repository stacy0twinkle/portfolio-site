import { defineConfig } from 'astro/config';
import { siteConfig } from './src/data/siteConfig.js';

export default defineConfig({
  site: siteConfig.siteUrl,
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
});
