import type { StockSlot } from './stock';

/**
 * One representative real photo per guide (by path), shared between the homepage's guide card grid
 * (src/pages/index.astro) and the /guides/ index (src/pages/guides/index.astro) so both use the same
 * image for the same guide. A guide with no entry here just shows no thumbnail -- see stockImage()'s
 * own graceful-miss behaviour -- rather than failing the build; add an entry once a guide has a photo
 * worth using as its preview.
 */
export const GUIDE_PHOTO: Record<string, StockSlot> = {
  '/grind-size-chart/': 'brew-methods/v60',
  '/guides/best-coffee-grinders/': 'guides/electric-grinder',
  '/guides/espresso-vs-pour-over-grind/': 'brew-methods/espresso',
  '/guides/why-is-my-coffee-sour-or-bitter/': 'guides/ground-coffee-texture',
  '/guides/espresso-pressure-why-lower-can-taste-better/': 'brew-methods/espresso',
  '/guides/coffee-to-water-ratio/': 'brew-methods/v60',
  '/guides/conical-vs-flat-burrs/': 'guides/electric-grinder',
  '/guides/hand-grinder-vs-electric/': 'guides/hand-grinder',
};
