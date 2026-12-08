import type { ImageMetadata } from 'astro';

/**
 * Stock photography (Pexels License: free for commercial use, no attribution required).
 * Originals live in src/assets/stock/{section}/{name}.{jpg,jpeg,png,webp} so Astro can resize them and emit
 * AVIF/WebP at build. A slot whose file isn't committed yet simply renders nothing.
 * Run `npm run stock` after adding photos to cap originals at 2400px so the repo stays small.
 */
const files = import.meta.glob<ImageMetadata>('/src/assets/stock/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

export const STOCK_SLOTS = {
  'home/pour-over-hero': 'Coffee being poured over a paper filter into a glass server',
  'about/barista-tamping': 'A barista tamping ground coffee into an espresso portafilter',
  'brew-methods/espresso': 'An espresso shot extracting into a small cup',
  'brew-methods/v60': 'A V60 pour-over dripper brewing coffee',
  'brew-methods/aeropress': 'An AeroPress brewing coffee',
  'brew-methods/moka-pot': 'A stovetop moka pot',
  'brew-methods/french-press': 'A French press of coffee',
  'brew-methods/drip': 'An automatic drip coffee machine brewing into a carafe',
  'brew-methods/cold-brew': 'Cold brew coffee concentrate steeping or being poured over ice',
  'guides/hand-grinder': 'A manual hand coffee grinder on a wooden table, with a pour-over dripper in the background',
  'guides/electric-grinder': 'A professional electric espresso grinder with a bean hopper, on a café counter',
  'guides/ground-coffee-texture': 'An extreme close-up of ground coffee, showing the texture and particle size',
  'articles/espresso-pressure-tamping':
    'A barista tamping ground espresso level into a portafilter basket, compressing the puck',
} as const;

export type StockSlot = keyof typeof STOCK_SLOTS;

export function stockImage(slot: StockSlot): ImageMetadata | undefined {
  const key = Object.keys(files).find((k) => k.replace(/\.[a-z]+$/i, '') === `/src/assets/stock/${slot}`);
  return key ? files[key] : undefined;
}
