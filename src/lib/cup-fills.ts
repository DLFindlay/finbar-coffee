/**
 * Shared by CupScore.astro and GrinderFilter.svelte's inline score cups: turns a 0-5 score (half-cup
 * steps) into an array of per-cup fill fractions, so both can render identical "N of 5 cups filled"
 * icons without duplicating the rounding math.
 */
export function cupFills(score: number, max = 5): number[] {
  return Array.from({ length: max }, (_, i) => Math.min(1, Math.max(0, score - i)));
}
