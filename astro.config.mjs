import { defineConfig } from 'astro/config';
import { siteConfig } from './src/data/siteConfig.js';

export default defineConfig({
  site: siteConfig.siteUrl,
  output: 'static',
  devToolbar: { enabled: false },
  // The page was called Work before; old links still land on it.
  redirects: { '/work': '/concepts/' },
  build: { inlineStylesheets: 'never' },
});
