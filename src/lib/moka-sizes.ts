/**
 * Moka pot basket sizes, in ml of water the base holds at the safety valve. Copied from Bialetti's
 * own Australian product page (the only regional Bialetti page we found that lists every size in
 * ml; its other regional pages list some sizes differently, checked 2026-12-08). Shared by
 * `/guides/moka-pot-sizes/` and `/moka-pot-ratio-calculator/` so the two pages can't drift apart.
 */
export const BIALETTI_MOKA_SIZES = [
  { cups: 1, ml: 60 },
  { cups: 2, ml: 90 },
  { cups: 3, ml: 130 },
  { cups: 4, ml: 185 },
  { cups: 6, ml: 250 },
  { cups: 9, ml: 410 },
  { cups: 12, ml: 595 },
  { cups: 18, ml: 800 },
] as const;

export const MOKA_SIZES_SOURCE = {
  label: 'Bialetti Australia, Moka Express product page (Size & Serving)',
  url: 'https://www.bialetti.com/au_en/moka-pot-italian-coffee-maker-1.html',
};
