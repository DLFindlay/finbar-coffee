/**
 * Plain arithmetic on the dataset, shared by the per-grinder pages and their diagrams. Nothing here
 * adds information: a brew method "is within reach" when its micron target on the grind size chart
 * overlaps any of the grinder's three ranges in data/grinders.json.
 */
import type { Grinder } from './grinder-schema';
import type { BrewMethod } from './brew-methods';

const RANGES = ['espresso_um', 'filter_um', 'coarse_um'] as const;

export function reaches(g: Grinder, m: Pick<BrewMethod, 'micron'>): boolean {
  return RANGES.some((k) => {
    const r = g[k];
    return r !== null && r.min <= m.micron.max && r.max >= m.micron.min;
  });
}

/** Finest and coarsest points across all of a grinder's ranges, or null if it has none. */
export function span(g: Grinder): { min: number; max: number } | null {
  const rs = RANGES.map((k) => g[k]).filter((r): r is NonNullable<typeof r> => r !== null);
  if (!rs.length) return null;
  return { min: Math.min(...rs.map((r) => r.min)), max: Math.max(...rs.map((r) => r.max)) };
}

/**
 * Nearest alternatives in the dataset: same category first, then closest price. Purely a sort over
 * dataset fields, so the page can say exactly why each one is listed.
 */
export function similar(g: Grinder, all: Grinder[], n = 3): Grinder[] {
  return all
    .filter((o) => o.id !== g.id)
    .sort((a, b) => Number(b.category === g.category) - Number(a.category === g.category) || Math.abs(a.price_usd - g.price_usd) - Math.abs(b.price_usd - g.price_usd))
    .slice(0, n);
}
