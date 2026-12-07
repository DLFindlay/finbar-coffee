// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://finbarcoffee.com',
  trailingSlash: 'always',
  integrations: [svelte(), sitemap()],
  build: { format: 'directory' },
  // Keep source whitespace: compression was dropping the space between text and inline links.
  compressHTML: false,
});
