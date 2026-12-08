/**
 * Spec scores: a 0-5 (half-cup steps) rating computed purely from fields already published in
 * data/grinders.json. These are NOT reviews, taste ratings or "users say" claims -- how-we-test.astro
 * (#hands-on) is explicit that we haven't bench-tested this dataset, and grinderProduct() in
 * schema.ts deliberately omits Review/AggregateRating for the same reason. These scores keep that
 * promise: every input is a dataset field already shown elsewhere on the page, nothing is read from
 * free text (step_note) or invented, and each axis says plainly what "more" measures so a bigger
 * number never implies an untested performance or taste judgment.
 *
 * Three axes:
 *   - coverage:   how many of our grind size chart's brew-method targets this grinder's espresso/
 *                 filter/coarse ranges overlap (reaches(), already used on the grinder page itself).
 *   - adjustment: a fixed tier by adjustment_type. Stepless and hybrid mechanisms can be set to any
 *                 point between settings; numbered-dial and stepped-click mechanisms move only
 *                 between fixed positions. That's a property of the mechanism (also stated in plain
 *                 English on every grinder page), not a measured outcome.
 *   - burrSize:   burr_size_mm scaled against the smallest and largest burr size in the whole
 *                 dataset. Larger burrs generally run at lower RPM for the same output, which is
 *                 commonly linked to less heat and more consistent particle size in published
 *                 grinder engineering -- we are scoring burr diameter, a spec, not claiming any
 *                 specific grinder tastes better.
 *
 * `overall` is the plain average of the three, rounded to the nearest half cup.
 *
 * Deliberately takes the full grinder list as a second argument rather than importing lib/grinders
 * itself: lib/grinders.ts pulls in astro:assets (server-only, for the icon PNGs), and this module is
 * also imported from GrinderFilter.svelte, a client:load component whose browser bundle must not drag
 * that in (see the identical note on ukPrices/euPrices in GrinderFilter.svelte). Callers that already
 * have the full list in scope (every current one does) just pass it through.
 */
import type { Grinder } from './grinder-schema';
import { BREW_METHODS } from './brew-methods';
import { reaches } from './grinder-ranges';

const ADJUSTMENT_TIER: Record<Grinder['adjustment_type'], number> = {
  stepless: 5,
  hybrid: 4,
  'numbered-dial': 3,
  'stepped-clicks': 2.5,
};

function nearestHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

function burrBounds(all: Grinder[]): { min: number; max: number } {
  const sizes = all.map((g) => g.burr_size_mm);
  return sizes.length ? { min: Math.min(...sizes), max: Math.max(...sizes) } : { min: 0, max: 1 };
}

export interface GrinderScores {
  coverage: number;
  adjustment: number;
  burrSize: number;
  overall: number;
}

export const SCORE_CRITERIA: { id: 'coverage' | 'adjustment' | 'burrSize'; label: string; blurb: string }[] = [
  {
    id: 'coverage',
    label: 'Grind range coverage',
    blurb: 'How many of our grind size chart’s brew-method targets this grinder’s ranges overlap.',
  },
  {
    id: 'adjustment',
    label: 'Adjustment precision',
    blurb:
      'By mechanism: stepless and hybrid grinders can be set between fixed positions; numbered-dial and stepped-click grinders move only between them.',
  },
  {
    id: 'burrSize',
    label: 'Burr size',
    blurb: 'Burr diameter scaled against the smallest and largest burr in our dataset.',
  },
];

export function scoreFor(g: Grinder, all: Grinder[]): GrinderScores {
  const reached = BREW_METHODS.filter((m) => reaches(g, m)).length;
  const coverage = nearestHalf((reached / BREW_METHODS.length) * 5);

  const adjustment = ADJUSTMENT_TIER[g.adjustment_type];

  const { min, max } = burrBounds(all);
  const burrSize = max > min ? nearestHalf(1 + ((g.burr_size_mm - min) / (max - min)) * 4) : 3;

  const overall = nearestHalf((coverage + adjustment + burrSize) / 3);

  return { coverage, adjustment, burrSize, overall };
}
