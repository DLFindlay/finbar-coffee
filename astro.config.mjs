// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import { PAGE_BY_PATH, isLive } from './src/lib/pages.ts';
import { resolveSiteUrl } from './src/lib/site-url.mjs';

// Canonical origin: see src/lib/site-url.mjs (single source of truth).
const SITE = resolveSiteUrl(process.env.PUBLIC_SITE_URL);

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Keep source whitespace: compression was dropping the space between text and inline links.
  compressHTML: false,
  // Fetch likely next pages ahead of the click for near-instant navigation between tools and guides.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    svelte(),
    sitemap({
      // Staged pages stay out of the sitemap until their `live` date (src/lib/pages.ts).
      filter: (page) => !/\/(og|404)\//.test(page) && isLive(new URL(page).pathname),
      serialize(item) {
        const meta = PAGE_BY_PATH[new URL(item.url).pathname];
        // lastmod only: Google ignores changefreq and priority.
        if (meta) item.lastmod = meta.modified;
        return item;
      },
    }),
  ],
});
