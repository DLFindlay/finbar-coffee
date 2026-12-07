export type UnitSystem = 'us' | 'metric';

export const G_PER_OZ = 28.349523125;
export const ML_PER_FL_OZ = 29.5735295625;

export const fToC = (f: number) => ((f - 32) * 5) / 9;
export const cToF = (c: number) => (c * 9) / 5 + 32;

function round(n: number, dp: number) {
  const p = 10 ** dp;
  return Math.round(n * p) / p;
}

/** Coffee weight. US shows ounces (weight); metric shows grams. */
export function weight(g: number, sys: UnitSystem): string {
  return sys === 'us' ? `${round(g / G_PER_OZ, 2)} oz` : `${round(g, 1)} g`;
}

/** Water volume (1 g water ≈ 1 ml). US shows fluid ounces; metric shows millilitres. */
export function volume(ml: number, sys: UnitSystem): string {
  return sys === 'us' ? `${round(ml / ML_PER_FL_OZ, 1)} fl oz` : `${Math.round(ml)} ml`;
}

export function temp(f: number, sys: UnitSystem): string {
  return sys === 'us' ? `${Math.round(f)}°F` : `${Math.round(fToC(f))}°C`;
}

export function tempRange(r: { min: number; max: number } | null, sys: UnitSystem): string {
  if (!r) return 'Room temp or cold';
  return sys === 'us'
    ? `${Math.round(r.min)}–${Math.round(r.max)}°F`
    : `${Math.round(fToC(r.min))}–${Math.round(fToC(r.max))}°C`;
}
