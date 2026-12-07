/**
 * Caffeine elimination figures for the half-life calculator. Every number here is quoted from one of
 * the two sources below (owner decision 2026-12-07: NIH StatPearls and EFSA 2015 only); there are no
 * fitted or invented constants. The model is plain first-order elimination:
 *   remaining = dose × 0.5^(hours since drinking ÷ half-life)
 * with each drink counted as fully absorbed when it is drunk (EFSA: peak 30–120 min after intake).
 */

export const HALF_LIFE_SOURCES = {
  statpearls: {
    label: 'Evans J, Richards JR, Battisti AS. “Caffeine.” StatPearls, NCBI Bookshelf (updated May 29, 2024)',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK519490/',
  },
  efsa: {
    label: 'EFSA Panel on Dietetic Products, Nutrition and Allergies. “Scientific Opinion on the safety of caffeine.” EFSA Journal 2015;13(5):4102',
    url: 'https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4102',
  },
} as const;

/** StatPearls: "the half-life of caffeine in the average adult is approximately 5 hours". */
export const TYPICAL_HALF_LIFE_H = 5;
/** EFSA §4.1.1: "a plasma half-life of about four hours with range of about two to eight hours". */
export const EFSA_HALF_LIFE_H = 4;
export const ADULT_RANGE_H = { min: 2, max: 8 } as const;
/** StatPearls: in the final trimester of pregnancy, "a prolonged half-life of up to 15 hours". */
export const LATE_PREGNANCY_H = 15;
/** Slider limits: the shortest adult figure to the longest pregnancy figure either source gives (EFSA: 6–16 h). */
export const SLIDER_RANGE_H = { min: 2, max: 16 } as const;

/**
 * EFSA §4.4.3.1: single doses of about 100 mg "have been shown to increase sleep latency and reduce sleep
 * duration when consumed close to bedtime", while doses under 100 mg "do not appear to have such an effect".
 * Used as a rough marker for what is still in your system at bedtime, not a safe limit.
 */
export const SLEEP_MARKER_MG = 100;
/** StatPearls: avoid "substantial caffeine intake at least 6 hours before bedtime" (citing Drake et al., 2013). */
export const SLEEP_GAP_H = 6;

export interface HalfLifePreset {
  id: string;
  label: string;
  hours: number;
  source: keyof typeof HALF_LIFE_SOURCES;
  note: string;
}

export const PRESETS: HalfLifePreset[] = [
  { id: 'typical', label: 'Typical adult, 5 h', hours: TYPICAL_HALF_LIFE_H, source: 'statpearls', note: 'StatPearls: about 5 hours in the average adult.' },
  { id: 'efsa', label: 'EFSA estimate, 4 h', hours: EFSA_HALF_LIFE_H, source: 'efsa', note: 'EFSA: about 4 hours, range about 2 to 8.' },
  { id: 'fast', label: 'Fast end of normal, 2 h', hours: ADULT_RANGE_H.min, source: 'efsa', note: 'Low end of the 2–8 hour range EFSA gives for adults.' },
  { id: 'slow', label: 'Slow end of normal, 8 h', hours: ADULT_RANGE_H.max, source: 'efsa', note: 'High end of the 2–8 hour range EFSA gives for adults.' },
  { id: 'pregnancy', label: 'Late pregnancy, up to 15 h', hours: LATE_PREGNANCY_H, source: 'statpearls', note: 'StatPearls: up to 15 hours in the final trimester. Talk to your provider about caffeine in pregnancy.' },
];

/** Milligrams left from one dose after `hours` (0 before it is drunk). */
export function remaining(doseMg: number, hours: number, halfLifeH: number): number {
  return hours < 0 ? 0 : doseMg * 0.5 ** (hours / halfLifeH);
}

/** Hours for a dose to fall to `targetMg` (0 if it is already at or below it). */
export function hoursToReach(doseMg: number, targetMg: number, halfLifeH: number): number {
  return doseMg <= targetMg ? 0 : halfLifeH * Math.log2(doseMg / targetMg);
}

/**
 * Clock times as minutes in a "coffee day" that runs 04:00 to 04:00, so a 00:30 bedtime counts as after
 * a 22:00 coffee rather than before it.
 */
export const DAY_START_MIN = 4 * 60;
export function toDayMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  const mins = (h || 0) * 60 + (m || 0);
  return mins < DAY_START_MIN ? mins + 1440 : mins;
}
export function fromDayMinutes(mins: number): string {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
