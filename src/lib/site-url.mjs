/**
 * The ONE place the canonical origin is decided. Canonical tags, sitemap, robots.txt, llms.txt,
 * JSON-LD, OG images and the IndexNow ping all derive from it.
 *
 * Until finbarcoffee.com is attached to the Netlify site, the canonical origin is the netlify.app
 * address. To switch: change DEFAULT_SITE_URL below (or set PUBLIC_SITE_URL in Netlify's environment
 * variables, which overrides it) and redeploy.
 */
export const DEFAULT_SITE_URL = 'https://finbar-coffee.netlify.app';

/** @param {string | undefined} value */
export function resolveSiteUrl(value) {
  return (value && value.trim() ? value.trim() : DEFAULT_SITE_URL).replace(/\/+$/, '');
}
