/**
 * The ONE place the canonical origin is decided. Canonical tags, sitemap, robots.txt, llms.txt,
 * JSON-LD, OG images and the IndexNow ping all derive from it.
 *
 * finbarcoffee.com is attached to the Netlify site and PUBLIC_SITE_URL is set to it in production
 * (verified live 2026-12-13: robots.txt, llms.txt and the sitemap all serve finbarcoffee.com URLs).
 * DEFAULT_SITE_URL below is only the fallback for a local build with no env var set (dev, this
 * session's own `npm run build`) — it stays on the netlify.app address so a local build never
 * accidentally emits finbarcoffee.com URLs for content that isn't actually deployed there.
 */
export const DEFAULT_SITE_URL = 'https://finbar-coffee.netlify.app';

/** @param {string | undefined} value */
export function resolveSiteUrl(value) {
  return (value && value.trim() ? value.trim() : DEFAULT_SITE_URL).replace(/\/+$/, '');
}
