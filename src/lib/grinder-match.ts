/**
 * Grinder-matcher quiz scoring. Pure functions over the grinder dataset (data/grinders.json): no
 * Astro imports, so `npm run test` can run it directly under Node. Every reason shown to a reader is
 * built from a field in the dataset; nothing is invented, and the result is only as current as each
 * grinder's `price_checked` date, which the quiz shows.
 *
 * Scoring, in order:
 *   1. Hard filters: within budget, the right kind (hand / electric), and a published espresso range
 *      if the reader makes espresso.
 *   2. Method fit: +3 for each chosen method the grinder is tagged for in `best_for` (the editorial
 *      signal), +1 if it only has a published micron range for it (capable, not recommended).
 *   3. Priority: value (cheaper within budget), consistency (flat or larger burrs, finer or stepless
 *      adjustment for espresso) or workflow (electric, single-dose, fast-workflow tags).
 * Ties go to the cheaper grinder.
 */
import type { Locale } from './i18n.ts';
import { METHOD_I18N, GRINDER_MATCH_REASON_STRINGS, DATE_LOCALE_MATCH, listJoin } from './i18n-grinder-match.ts';

export type Method = 'espresso' | 'pour-over' | 'aeropress' | 'french-press' | 'drip' | 'moka-pot' | 'cold-brew';
export type Kind = 'hand' | 'electric' | 'either';
export type Priority = 'value' | 'consistency' | 'workflow';
export type Budget = 'under-100' | '100-250' | '250-500' | '500-1000' | 'any';

export interface Answers {
  methods: Method[];
  budget: Budget;
  kind: Kind;
  priority: Priority;
}

/** The subset of a dataset row the quiz reads (matches src/lib/grinder-schema.ts). */
export interface MatchGrinder {
  id: string;
  brand?: string;
  model: string;
  category: 'hand' | 'single-dose' | 'hopper-electric';
  burr_type: 'conical' | 'flat';
  burr_size_mm: number;
  adjustment_type: string;
  step_note?: string | null;
  /** Raw JSON has [min, max]; the parsed dataset has { min, max }. The quiz only checks presence. */
  espresso_um: unknown;
  filter_um: unknown;
  coarse_um: unknown;
  price_usd: number;
  price_checked: string;
  best_for: string[];
}

export interface Match {
  grinder: MatchGrinder;
  score: number;
  reasons: string[];
}

export const METHODS: { id: Method; label: string }[] = [
  { id: 'espresso', label: 'Espresso' },
  { id: 'pour-over', label: 'Pour-over (V60, Kalita, Chemex)' },
  { id: 'aeropress', label: 'AeroPress' },
  { id: 'drip', label: 'Drip machine' },
  { id: 'french-press', label: 'French press' },
  { id: 'moka-pot', label: 'Moka pot' },
  { id: 'cold-brew', label: 'Cold brew' },
];

export const BUDGETS: { id: Budget; label: string; max: number }[] = [
  { id: 'under-100', label: 'Under $100', max: 100 },
  { id: '100-250', label: 'Up to $250', max: 250 },
  { id: '250-500', label: 'Up to $500', max: 500 },
  { id: '500-1000', label: 'Up to $1,000', max: 1000 },
  { id: 'any', label: 'No limit', max: Infinity },
];

export const KINDS: { id: Kind; label: string }[] = [
  { id: 'hand', label: 'Hand grinder' },
  { id: 'electric', label: 'Electric' },
  { id: 'either', label: 'Either' },
];

export const PRIORITIES: { id: Priority; label: string; hint: string }[] = [
  { id: 'value', label: 'Best value', hint: 'Spend as little as makes sense' },
  { id: 'consistency', label: 'Grind quality', hint: 'Even particles and fine adjustment' },
  { id: 'workflow', label: 'Speed and ease', hint: 'Quick to use every morning' },
];

/** Dataset tags that count as a recommendation for each method. */
const TAGS: Record<Method, string[]> = {
  espresso: ['espresso', 'home-barista', 'milk-drinks'],
  'pour-over': ['pour-over', 'filter', 'clarity', 'all-purpose'],
  aeropress: ['aeropress', 'all-purpose'],
  drip: ['drip', 'batch-brew', 'filter', 'all-purpose'],
  'french-press': ['french-press', 'all-purpose', 'turkish-to-cold-brew'],
  'moka-pot': ['moka-pot', 'all-purpose'],
  'cold-brew': ['turkish-to-cold-brew', 'french-press', 'all-purpose'],
};

/** Which published micron range shows a grinder can do the method at all. */
const RANGE: Record<Method, 'espresso_um' | 'filter_um' | 'coarse_um'> = {
  espresso: 'espresso_um',
  'moka-pot': 'filter_um',
  aeropress: 'filter_um',
  'pour-over': 'filter_um',
  drip: 'filter_um',
  'french-press': 'coarse_um',
  'cold-brew': 'coarse_um',
};

const LABEL = Object.fromEntries(METHODS.map((m) => [m.id, m.label.split(' (')[0].toLowerCase()])) as Record<Method, string>;

/** Microns per click from a step note like "12.5 microns per click", or null. */
export function micronsPerStep(note?: string | null): number | null {
  const m = note?.match(/([\d.]+)\s*microns?\s*per\s*(click|step|number)/i);
  return m ? Number(m[1]) : null;
}

const money = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
const isElectric = (g: MatchGrinder) => g.category !== 'hand';

export function scoreGrinder(g: MatchGrinder, a: Answers, locale?: Locale): Match | null {
  const max = BUDGETS.find((b) => b.id === a.budget)?.max ?? Infinity;
  if (g.price_usd > max) return null;
  if (a.kind === 'hand' && isElectric(g)) return null;
  if (a.kind === 'electric' && !isElectric(g)) return null;
  if (a.methods.includes('espresso') && !g.espresso_um) return null;

  const r = locale ? GRINDER_MATCH_REASON_STRINGS[locale] : null;
  const shortLabel = (m: Method) => (locale ? METHOD_I18N[locale][m].short : LABEL[m]);
  const joined = (items: string[]) => (r ? listJoin(items, r.and) : list(items));

  let score = 0;
  const reasons: string[] = [];
  const tagged: string[] = [];
  const capable: string[] = [];
  for (const m of a.methods) {
    if (TAGS[m].some((t) => g.best_for.includes(t))) {
      score += 3;
      tagged.push(shortLabel(m));
    } else if (g[RANGE[m]]) {
      score += 1;
      capable.push(shortLabel(m));
    } else {
      return null; // can't grind for one of the reader's methods at all
    }
  }
  if (tagged.length) reasons.push(r ? r.recommendedFor(joined(tagged)) : `Recommended in our dataset for ${joined(tagged)}.`);
  if (capable.length)
    reasons.push(r ? r.capableFor(joined(capable)) : `Has a published grind range for ${joined(capable)}, though it isn’t a specialist.`);

  const step = micronsPerStep(g.step_note);
  if (a.priority === 'value') {
    const ceiling = Number.isFinite(max) ? max : 1000;
    score += 2 * Math.max(0, 1 - g.price_usd / ceiling);
  } else if (a.priority === 'consistency') {
    score += g.burr_size_mm / 100; // larger burrs win ties
    if (g.burr_type === 'flat') {
      score += 1;
      reasons.push(r ? r.flatBurrs(g.burr_size_mm) : `${g.burr_size_mm} mm flat burrs.`);
    } else if (g.burr_size_mm >= 48) {
      score += 0.5;
      reasons.push(r ? r.conicalBurrs(g.burr_size_mm) : `${g.burr_size_mm} mm conical burrs.`);
    }
    if (a.methods.includes('espresso')) {
      if (g.adjustment_type === 'stepless') {
        score += 1.5;
        reasons.push(r ? r.stepless : 'Stepless adjustment, so you can make the tiny changes espresso needs.');
      } else if (step != null && step <= 15) {
        score += 1;
        reasons.push(r ? r.fineAdjustment(step) : `Fine adjustment: about ${step} microns per step.`);
      }
    }
  } else {
    if (isElectric(g)) score += 1.5;
    if (g.best_for.includes('fast-workflow') || g.best_for.includes('grind-by-weight')) score += 1;
    if (g.category === 'single-dose') {
      score += 0.5;
      reasons.push(r ? r.singleDoseElectric : 'Single-dose electric: weigh the beans, press go.');
    } else if (g.category === 'hopper-electric') {
      reasons.push(r ? r.hopperElectric : 'Electric with a bean hopper: no weighing each morning.');
    }
  }

  const checkedDate = locale
    ? new Date(`${g.price_checked}T12:00:00Z`).toLocaleDateString(DATE_LOCALE_MATCH[locale], { year: 'numeric', month: 'long', day: 'numeric' })
    : g.price_checked;
  reasons.push(r ? r.priceChecked(money(g.price_usd), checkedDate) : `About ${money(g.price_usd)} (price checked ${checkedDate}).`);
  return { grinder: g, score: Math.round(score * 100) / 100, reasons };
}

export function matchGrinders(all: MatchGrinder[], a: Answers, n = 3, locale?: Locale): Match[] {
  if (!a.methods.length) return [];
  return all
    .map((g) => scoreGrinder(g, a, locale))
    .filter((m): m is Match => m !== null)
    .sort((x, y) => y.score - x.score || x.grinder.price_usd - y.grinder.price_usd)
    .slice(0, n);
}

/** Answers <-> URL query, so a result can be shared, saved or emailed as a link. */
export function answersToQuery(a: Answers): string {
  return new URLSearchParams({ m: a.methods.join(','), b: a.budget, k: a.kind, p: a.priority }).toString();
}

export function answersFromQuery(q: string | URLSearchParams): Answers | null {
  const p = typeof q === 'string' ? new URLSearchParams(q) : q;
  const methods = (p.get('m') ?? '').split(',').filter((x): x is Method => METHODS.some((m) => m.id === x));
  const budget = BUDGETS.find((b) => b.id === p.get('b'))?.id;
  const kind = KINDS.find((k) => k.id === p.get('k'))?.id;
  const priority = PRIORITIES.find((x) => x.id === p.get('p'))?.id;
  return methods.length && budget && kind && priority ? { methods, budget, kind, priority } : null;
}

function list(items: string[]): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
