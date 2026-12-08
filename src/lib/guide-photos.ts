import type { ImageMetadata } from 'astro';
import type { StockSlot } from './stock';
import bestCoffeeGrindersHero from '../assets/stock/articles/best-coffee-grinders-hero.jpg';
import espressoVsPourOverGrindHero from '../assets/stock/articles/espresso-vs-pour-over-grind-hero.jpg';
import whyIsMyCoffeeSourOrBitterHero from '../assets/stock/articles/why-is-my-coffee-sour-or-bitter-hero.jpg';
import espressoPressureHero from '../assets/stock/articles/espresso-pressure-hero.jpg';
import coffeeToWaterRatioHero from '../assets/stock/articles/coffee-to-water-ratio-hero.jpg';
import conicalVsFlatBurrsHero from '../assets/stock/articles/conical-vs-flat-burrs-hero.jpg';
import handGrinderVsElectricHero from '../assets/stock/articles/hand-grinder-vs-electric-hero.jpg';
import grindSizeChartHero from '../assets/stock/articles/grind-size-chart-hero.jpg';

/**
 * One representative photo per guide (by path), shared between the homepage's guide card grid
 * (src/pages/index.astro) and the /guides/ index (src/pages/guides/index.astro) so both use the same
 * image for the same guide.
 *
 * Every guide below reuses its own article hero (never another guide's) -- the site rule is one
 * image, one place: no stock photo appears under two different guides/articles. GUIDE_PHOTO is a
 * fallback for a guide with no dedicated hero of its own -- currently empty, since the grind size
 * chart's former real-photo fallback (brew-methods/v60) was replaced with its own AI-illustration
 * hero below, for visual consistency with the rest of the card grid (every other card is an
 * illustration; a real photo stood out). Add a GUIDE_HERO entry once a guide gets its own hero
 * photo, rather than pointing two guides at the same stock slot.
 */
export const GUIDE_HERO: Record<string, ImageMetadata> = {
  '/guides/best-coffee-grinders/': bestCoffeeGrindersHero,
  '/guides/espresso-vs-pour-over-grind/': espressoVsPourOverGrindHero,
  '/guides/why-is-my-coffee-sour-or-bitter/': whyIsMyCoffeeSourOrBitterHero,
  '/guides/espresso-pressure-why-lower-can-taste-better/': espressoPressureHero,
  '/guides/coffee-to-water-ratio/': coffeeToWaterRatioHero,
  '/guides/conical-vs-flat-burrs/': conicalVsFlatBurrsHero,
  '/guides/hand-grinder-vs-electric/': handGrinderVsElectricHero,
  '/grind-size-chart/': grindSizeChartHero,
};

/** Fallback for a guide with no hero of its own -- see the comment on GUIDE_HERO above. */
export const GUIDE_PHOTO: Record<string, StockSlot> = {};
