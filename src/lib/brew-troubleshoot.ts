/**
 * Brew-problem fixer: pick a brew method and what's wrong with the cup, get a concrete next
 * adjustment. Pure functions, no Astro imports, so `node --test` can run them directly.
 *
 * This is deliberately NOT built on flavor-brew.ts's bright/sweet dial. That dial moves ratio,
 * temperature and grind together toward an editorial taste preference and says plainly it isn't a
 * lab measurement. Troubleshooting is different: it has to follow the actual extraction cause and
 * effect that /guides/why-is-my-coffee-sour-or-bitter/ already sets out (sour = under-extracted,
 * bitter = over-extracted), or the two tools would quietly contradict each other. Every direction
 * below matches that guide's checklist one for one: ratio first, then grind (the biggest lever),
 * then water temperature, then a technique note for the cases a number can't fix.
 */
import { BREW_METHODS, METHOD_BY_ID, type BrewMethod } from './brew-methods.ts';
import { micronsPerStep } from './grinder-match.ts';
import type { Grinder } from './grinder-schema.ts';

export type Symptom = 'sour' | 'bitter' | 'weak' | 'strong' | 'uneven';

export const SYMPTOMS: { id: Symptom; label: string; hint: string }[] = [
  { id: 'sour', label: 'Sour or sharp', hint: 'Thin and sharp, hits the sides of your tongue fast, makes your mouth water' },
  { id: 'bitter', label: 'Bitter or harsh', hint: 'Dry and lingering, builds at the back of the tongue' },
  { id: 'weak', label: 'Weak or watery', hint: 'Flat, thin, not much coffee flavour either way' },
  { id: 'strong', label: 'Too strong', hint: 'Heavy or overwhelming, but otherwise tastes balanced' },
  { id: 'uneven', label: 'Sour and bitter at once', hint: 'A bit of both: usually uneven extraction, not a recipe problem' },
];

export interface GrindFix {
  direction: 'finer' | 'coarser';
  fromMicron: number;
  toMicron: number;
  atLimit: boolean;
  clicks: number | null;
}

export interface RatioFix {
  direction: 'lower' | 'raise';
  from: number;
  to: number;
  atLimit: boolean;
}

export interface TempFix {
  direction: 'hotter' | 'cooler';
  fromF: number;
  toF: number;
  atLimit: boolean;
}

export interface Fix {
  method: BrewMethod;
  symptom: Symptom;
  ratio: RatioFix | null;
  grind: GrindFix | null;
  temp: TempFix | null;
  note: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number, dp = 0) => Math.round(n * 10 ** dp) / 10 ** dp;

/** ~12% of the method's own published micron range, at least 1µm, same "editorial starting point,
 * not a lab measurement" spirit as brew-methods.ts itself. */
function gridStep(method: BrewMethod): number {
  return Math.max(1, Math.round((method.micron.max - method.micron.min) * 0.12));
}

function grindFix(method: BrewMethod, direction: 'finer' | 'coarser'): GrindFix {
  const step = gridStep(method);
  const from = round((method.micron.min + method.micron.max) / 2);
  const rawTo = direction === 'finer' ? from - step : from + step;
  const toMicron = clamp(rawTo, method.micron.min, method.micron.max);
  return { direction, fromMicron: from, toMicron, atLimit: toMicron === rawTo ? false : true, clicks: null };
}

function ratioFix(method: BrewMethod, direction: 'lower' | 'raise'): RatioFix {
  const from = method.ratio.default;
  const rawTo = direction === 'lower' ? from - 1 : from + 1;
  const to = clamp(rawTo, method.ratio.min, method.ratio.max);
  return { direction, from, to, atLimit: to !== rawTo };
}

function tempFix(method: BrewMethod, direction: 'hotter' | 'cooler'): TempFix | null {
  if (!method.tempF) return null;
  const fromF = round((method.tempF.min + method.tempF.max) / 2);
  const rawTo = direction === 'hotter' ? fromF + 5 : fromF - 5;
  const toF = clamp(rawTo, method.tempF.min, method.tempF.max);
  return { direction, fromF, toF, atLimit: toF !== rawTo };
}

const ESPRESSO_NOTE: Record<Symptom, string> = {
  sour: 'On espresso, sour with a shot running under about 20 seconds points the same way: grind finer.',
  bitter: 'On espresso, bitter with a shot running over about 35 seconds points the same way: grind coarser.',
  weak: 'On espresso, "weak" usually means too little yield for the dose: pull a shorter shot (lower the ratio) rather than changing the grind.',
  strong: 'On espresso, "too strong" usually means too little yield for the dose: pull a longer shot (raise the ratio) rather than changing the grind.',
  uneven: 'On espresso, sour and bitter together is usually channelling: check your puck prep (level, no gaps at the wall) before changing the grind.',
};

/** The adjustment for one symptom, on one brew method, matching the checklist in
 * /guides/why-is-my-coffee-sour-or-bitter/ step for step: ratio first, then grind, then
 * temperature, then a technique note. */
export function fixFor(symptom: Symptom, methodId: string): Fix {
  const method = METHOD_BY_ID[methodId] ?? BREW_METHODS[0];
  const isEspresso = method.id === 'espresso';

  switch (symptom) {
    case 'sour':
      return {
        method,
        symptom,
        ratio: null,
        grind: grindFix(method, 'finer'),
        temp: tempFix(method, 'hotter'),
        note: isEspresso
          ? ESPRESSO_NOTE.sour
          : 'Sour usually means under-extracted. Grind is the biggest lever; water a touch hotter helps too. Check you are close to this method\u2019s usual ratio first, in case a weak brew is reading as sour.',
      };
    case 'bitter':
      return {
        method,
        symptom,
        ratio: null,
        grind: grindFix(method, 'coarser'),
        temp: tempFix(method, 'cooler'),
        note: isEspresso ? ESPRESSO_NOTE.bitter : 'Bitter usually means over-extracted. Grind is the biggest lever; water a touch cooler helps too, especially with a dark roast.',
      };
    case 'weak':
      return {
        method,
        symptom,
        ratio: ratioFix(method, 'lower'),
        grind: null,
        temp: null,
        note: isEspresso
          ? ESPRESSO_NOTE.weak
          : 'Weak usually means too little coffee for the water, not the wrong grind. Lower the ratio number (more coffee) and taste again before touching the grind.',
      };
    case 'strong':
      return {
        method,
        symptom,
        ratio: ratioFix(method, 'raise'),
        grind: null,
        temp: null,
        note: isEspresso
          ? ESPRESSO_NOTE.strong
          : 'Too strong but otherwise balanced usually means too much coffee for the water. Raise the ratio number (more water) rather than changing the grind.',
      };
    case 'uneven':
      return {
        method,
        symptom,
        ratio: null,
        grind: grindFix(method, 'coarser'),
        temp: null,
        note: isEspresso
          ? ESPRESSO_NOTE.uneven
          : 'Sour and bitter together usually means uneven extraction, not the wrong recipe: a slightly coarser grind helps, and so does pouring in slow circles, wetting all the grounds during the bloom, and a gentle swirl after pouring.',
      };
  }
}

/** Translate a grind-micron nudge into an approximate click count on one grinder, the same
 * micronsPerStep machinery the grind-suggestion tool uses. Null when the grinder publishes no
 * step size (stepless burrs, or no step_note on file) — shown as a direction only, never guessed. */
export function clicksFor(fix: GrindFix, grinder: Grinder | undefined): number | null {
  if (!grinder) return null;
  const step = micronsPerStep(grinder.step_note);
  if (!step) return null;
  return Math.max(1, Math.round(Math.abs(fix.toMicron - fix.fromMicron) / step));
}
