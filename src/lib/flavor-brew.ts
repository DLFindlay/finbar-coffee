/**
 * Flavor-based brew recommendation: pick the flavor notes you want and how you like your cup, and
 * this works out a brew method, temperature, ratio and grind target, then a timed step schedule for
 * the brew timer. Also covers flash brew (over ice) and a rough water-cooling estimate.
 *
 * Every number here is a reasoned starting point computed from the published ranges already in
 * brew-methods.ts — not a lab measurement, same spirit as that file's own numbers. No Astro
 * imports, so `npm run test` can run it directly under Node.
 */
import { BREW_METHODS, METHOD_BY_ID, BANDS, type BrewMethod, type Band } from './brew-methods.ts';
import { micronsPerStep } from './grinder-match.ts';
import type { Grinder } from './grinder-schema.ts';

export type FlavorGroupId = 'citrus' | 'floral' | 'red-fruit' | 'tropical' | 'caramel' | 'cocoa' | 'earthy';
export type Taste = 'bright' | 'balanced' | 'sweet';

export interface FlavorGroup {
  id: FlavorGroupId;
  label: string;
  notes: string[];
  /** Brew methods that bring this flavor family through best, best match first (editorial). */
  methods: BrewMethod['id'][];
}

export const FLAVOR_GROUPS: FlavorGroup[] = [
  {
    id: 'citrus',
    label: 'Citrus & acidity',
    notes: ['Lemon', 'Lime', 'Grapefruit', 'Orange'],
    methods: ['pour-over', 'aeropress', 'drip'],
  },
  {
    id: 'floral',
    label: 'Floral',
    notes: ['Jasmine', 'Bergamot', 'Rose', 'Lavender'],
    methods: ['pour-over', 'aeropress'],
  },
  {
    id: 'red-fruit',
    label: 'Red fruit',
    notes: ['Cherry', 'Red berry', 'Cranberry', 'Pomegranate'],
    methods: ['pour-over', 'aeropress', 'drip'],
  },
  {
    id: 'tropical',
    label: 'Tropical',
    notes: ['Mango', 'Pineapple', 'Passionfruit', 'Melon'],
    methods: ['pour-over', 'aeropress'],
  },
  {
    id: 'caramel',
    label: 'Sweet & caramel',
    notes: ['Caramel', 'Brown sugar', 'Honey', 'Vanilla'],
    methods: ['moka-pot', 'french-press', 'drip', 'espresso'],
  },
  {
    id: 'cocoa',
    label: 'Cocoa & nutty',
    notes: ['Chocolate', 'Cocoa', 'Hazelnut', 'Almond'],
    methods: ['french-press', 'moka-pot', 'espresso'],
  },
  {
    id: 'earthy',
    label: 'Earthy & spiced',
    notes: ['Tobacco', 'Cedar', 'Clove', 'Molasses'],
    methods: ['french-press', 'moka-pot', 'cold-brew'],
  },
];
export const FLAVOR_BY_ID = Object.fromEntries(FLAVOR_GROUPS.map((g) => [g.id, g])) as Record<FlavorGroupId, FlavorGroup>;

export const TASTES: { id: Taste; label: string; hint: string }[] = [
  { id: 'bright', label: 'Bright & fruity', hint: 'More acidity, more clarity' },
  { id: 'balanced', label: 'Balanced', hint: 'Our method\u2019s own typical numbers' },
  { id: 'sweet', label: 'Sweet & full-bodied', hint: 'Rounder, heavier mouthfeel' },
];

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
/** 0 = the bright end of the method's own range, 0.5 = its published default, 1 = the sweet end. */
const T: Record<Taste, number> = { bright: 0, balanced: 0.5, sweet: 1 };

export interface Recommendation {
  flavor: FlavorGroup;
  taste: Taste;
  method: BrewMethod;
  wellSuited: boolean;
  doseG: number;
  waterG: number;
  ratio: number;
  tempF: number | null;
  microns: number | null;
}

/**
 * Recommend a recipe for a flavor goal. `methodId` overrides the flavor group's best-suited
 * method (the reader's own choice always wins); `doseG` overrides the method's typical dose.
 */
export function recommend(flavorId: FlavorGroupId, taste: Taste, methodId?: string, doseG?: number): Recommendation {
  const flavor = FLAVOR_BY_ID[flavorId] ?? FLAVOR_GROUPS[0];
  const method = (methodId && METHOD_BY_ID[methodId]) || METHOD_BY_ID[flavor.methods[0]];
  const t = T[taste];

  // Brighter = leaner (more water per gram of coffee, toward the method's own higher ratio number,
  // which means less extraction and more clarity); sweeter = stronger (toward its lower ratio
  // number, more extraction, more body). Balanced uses the method's own published default exactly.
  const ratio = taste === 'balanced' ? method.ratio.default : round1(lerp(method.ratio.max, method.ratio.min, t));
  const dose = doseG && doseG > 0 ? doseG : method.defaultDoseG;
  const water = Math.round(dose * ratio);

  // Brighter = hotter, within the method's own range (more heat pulls out more of the delicate,
  // volatile aromatics); sweeter = a touch cooler (pulls back on extraction so the cup reads
  // rounder rather than sharp).
  const tempF = method.tempF ? Math.round(lerp(method.tempF.max, method.tempF.min, t)) : null;

  // Brighter = coarser within the method's own micron band (shorter contact, more clarity);
  // sweeter = finer (more contact time per particle, more body).
  const microns = Math.round(lerp(method.micron.max, method.micron.min, t));

  return {
    flavor,
    taste,
    method,
    wellSuited: flavor.methods.includes(method.id),
    doseG: dose,
    waterG: water,
    ratio,
    tempF,
    microns,
  };
}

export interface GeneratedStep {
  at?: string;
  text: string;
}

function fmtClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Midpoint of a method's own published time range, in seconds. Not meant for cold brew (hours). */
export function midTimeSec(method: BrewMethod): number {
  const nums = method.time.match(/[\d.]+/g)?.map(Number);
  if (!nums || !nums.length) return 180;
  const mid = nums.length > 1 ? (nums[0] + nums[1]) / 2 : nums[0];
  return /min/.test(method.time) ? mid * 60 : mid;
}

/**
 * A generic, timed step schedule for the brew timer, built from the recommendation's own numbers.
 * Cold brew has no sensible seconds-based schedule (it steeps for hours) and isn't covered here;
 * see `readyAt` instead.
 */
export function brewSteps(r: Recommendation): GeneratedStep[] {
  const { method, doseG, waterG } = r;
  const total = midTimeSec(method);
  switch (method.id) {
    case 'pour-over':
    case 'drip': {
      const bloomG = Math.min(Math.round(doseG * 2), Math.round(waterG * 0.2));
      return [
        { at: '0:00', text: `Bloom: pour ${bloomG} g water, swirl gently.` },
        { at: '0:45', text: `Pour to ${Math.round(waterG * 0.6)} g total, in a slow, steady spiral.` },
        { at: fmtClock(total * 0.7), text: `Pour the rest, up to ${waterG} g total.` },
        { at: fmtClock(total), text: 'Drawdown should be finishing about now. Swirl once and serve.' },
      ];
    }
    case 'aeropress':
      return [
        { at: '0:00', text: `Add all ${waterG} g water and stir for about 10 seconds.` },
        { at: fmtClock(Math.max(10, total * 0.25)), text: 'Place the plunger just far enough to seal, and let it steep.' },
        { at: fmtClock(total), text: 'Press down slowly over 20\u201330 seconds.' },
      ];
    case 'french-press':
      return [
        { at: '0:00', text: `Add all ${waterG} g water, stir once, and put the lid on without plunging.` },
        { at: fmtClock(total * 0.65), text: 'Break the crust: stir gently and skim off any foam.' },
        { at: fmtClock(total), text: 'Plunge slowly, only down to the surface of the grounds, and pour.' },
      ];
    case 'moka-pot':
      return [
        { at: '0:00', text: 'Fill the base with hot water to below the valve; load the basket level, no tamping.' },
        { at: fmtClock(total * 0.8), text: 'Listen for the hiss as it starts to finish \u2014 have your cup ready.' },
        { at: fmtClock(total), text: 'Should be about done. Take it off the heat as soon as it splutters and pour.' },
      ];
    case 'espresso':
      return [
        { at: '0:00', text: 'Start the shot.' },
        { at: fmtClock(total), text: `Should be finishing about now \u2014 stop around ${waterG} g out.` },
      ];
    default:
      return [
        { at: '0:00', text: `Add all ${waterG} g water and start brewing.` },
        { at: fmtClock(total), text: 'Should be ready about now.' },
      ];
  }
}

/** Cold brew steeps for hours, not seconds, so it gets a clock time instead of a live countdown. */
export function readyAt(r: Recommendation, from: Date = new Date()): { hours: number; at: Date } | null {
  if (r.method.id !== 'cold-brew') return null;
  // Brighter (shorter steep, more clarity) to sweeter (longer steep, fuller body), within the
  // method's own published 12\u201324 h range.
  const hours = Math.round(lerp(12, 24, T[r.taste]));
  const at = new Date(from.getTime() + hours * 3600 * 1000);
  return { hours, at };
}

/**
 * Flash brew (over ice): brew stronger onto ice so the final, melted serving lands back at the
 * recommendation's own ratio. `iceSharePct` is the share of the final serving's weight that starts
 * as ice (Pourly's own default is 33%).
 */
export function flashBrew(r: Recommendation, iceSharePct = 33): { finalG: number; iceG: number; hotWaterG: number } {
  const finalG = Math.round(r.doseG * r.ratio);
  const iceG = Math.round(finalG * (Math.min(60, Math.max(10, iceSharePct)) / 100));
  return { finalG, iceG, hotWaterG: finalG - iceG };
}

export type Vessel = 'open-kettle' | 'lidded-kettle' | 'insulated-carafe';

export const VESSELS: { id: Vessel; label: string }[] = [
  { id: 'open-kettle', label: 'Open kettle or pan' },
  { id: 'lidded-kettle', label: 'Lidded kettle or jug' },
  { id: 'insulated-carafe', label: 'Insulated carafe or thermos' },
];

const VESSEL_RATE: Record<Vessel, number> = { 'open-kettle': 1, 'lidded-kettle': 0.55, 'insulated-carafe': 0.12 };

/**
 * Rough boiling point at elevation, \u00b0F: about 1.85\u00b0F lower per 1,000 ft, a standard-atmosphere
 * estimate (not a reading from your own kettle or altitude).
 */
export function boilingPointF(elevationFt = 0): number {
  return 212 - 1.85 * (elevationFt / 1000);
}

/**
 * Rough minutes to cool from the boiling point to a target temperature, for a given vessel and
 * volume, modelled as simple Newtonian cooling toward room temperature. A reasoned estimate, not a
 * lab measurement: a real kettle's material, draughts and how full it is all shift this.
 */
export function coolingMinutes(volumeMl: number, targetF: number, vessel: Vessel, elevationFt = 0, roomTempF = 70): number | null {
  const start = boilingPointF(elevationFt);
  if (targetF >= start) return 0;
  if (targetF <= roomTempF + 1) return null; // won't realistically get there indoors; use ice or the fridge
  const baseRatePerMin = 10 * VESSEL_RATE[vessel]; // \u00b0F/min, initial rate for about 1 L in an open kettle
  const volumeFactor = Math.pow(1000 / Math.max(100, volumeMl), 1 / 3);
  const initialRate = baseRatePerMin * volumeFactor;
  const k = initialRate / (start - roomTempF);
  const minutes = Math.log((start - roomTempF) / (targetF - roomTempF)) / k;
  return Math.round(minutes * 10) / 10;
}

/** Target micron's position (0\u2013100) within a grinder's own range for the recommendation's band, plus a click estimate from the fine end, where the grinder publishes microns-per-click. */
export function grindSuggestion(
  grinder: Grinder,
  r: Recommendation,
): { inRange: boolean; band: Band; range: { min: number; max: number } | null; position: number | null; clicksFromFine: number | null } {
  const band = r.method.band;
  const range = grinder[BANDS[band].field];
  if (!range || r.microns == null) return { inRange: false, band, range: null, position: null, clicksFromFine: null };
  const clamped = Math.min(range.max, Math.max(range.min, r.microns));
  const position = Math.round(((clamped - range.min) / (range.max - range.min)) * 100);
  const perClick = micronsPerStep(grinder.step_note);
  const clicksFromFine = perClick ? Math.round((clamped - range.min) / perClick) : null;
  return { inRange: clamped === r.microns, band, range, position, clicksFromFine };
}

export { BREW_METHODS };
