/**
 * Caffeine reference figures. Every number comes from a published source in SOURCES (brew-methods.ts);
 * nothing here is a lab measurement of ours. Coffee servings reuse the brew-method defaults so the
 * "typical serving" matches what the ratio calculator makes.
 */
import { METHOD_BY_ID, servingMl, type BrewMethod } from './brew-methods';

/** FDA: 400 mg/day is "an amount not generally associated with negative effects" for most adults. */
export const DAILY_REFERENCE_MG = 400;

/** Mayo Clinic: brewed coffee, 96 mg per 8 fl oz (237 ml). */
const BREWED = 96 / 237;
/** Mayo Clinic: espresso, 63 mg per 1 fl oz (30 ml) shot. */
export const ESPRESSO_SHOT_MG = 63;

export type SourceKey = 'mayo' | 'fda';

export interface DrinkSize {
  /** Liquid in ml, or null for espresso shots (counted per shot, not per ml). */
  ml: number | null;
  mg: number;
  /** Optional label; otherwise the volume is shown in the reader's units. */
  label?: string;
  note?: string;
  /**
   * The numbers behind `note`, so a translated page can regenerate the sentence in its own
   * language instead of showing this English-only baked string. See i18n-caffeine.ts.
   */
  noteTemplate?:
    | { kind: 'batch'; doseG: number }
    | { kind: 'solo'; doseG: number; ratio: number }
    | { kind: 'espresso-double'; doseG: number; yieldG: number };
}

export interface Drink {
  id: string;
  name: string;
  group: 'Coffee' | 'Tea, soda and energy drinks';
  source: SourceKey;
  /** How the figure is stated by the source, shown under the result. */
  basis: string;
  sizes: DrinkSize[];
  defaultSize: number;
  icon?: string;
}

const OZ = 29.5735;
const mugs = (perMl: number) => [8, 12, 16, 20].map((oz) => ({ ml: Math.round(oz * OZ), mg: perMl * oz * OZ }));

function brewedDrink(m: BrewMethod, name: string): Drink {
  const ml = servingMl(m);
  const typical: DrinkSize = {
    ml: Math.round(ml),
    mg: BREWED * ml,
    note: m.servings
      ? `one mug from a ${m.defaultDoseG} g batch, our ratio-calculator default`
      : `${m.defaultDoseG} g of coffee at 1:${m.ratio.default}, our ratio-calculator default`,
    noteTemplate: m.servings
      ? { kind: 'batch', doseG: m.defaultDoseG }
      : { kind: 'solo', doseG: m.defaultDoseG, ratio: m.ratio.default },
  };
  const all = [typical, ...mugs(BREWED)].sort((a, b) => (a.ml ?? 0) - (b.ml ?? 0));
  return {
    id: m.id,
    name,
    group: 'Coffee',
    source: 'mayo',
    basis: '96 mg per 8 fl oz (237 ml) of brewed coffee',
    sizes: all,
    defaultSize: all.indexOf(typical),
    icon: m.icon,
  };
}

const espresso = METHOD_BY_ID['espresso'];

export const DRINKS: Drink[] = [
  {
    id: 'brewed',
    name: 'Brewed coffee (mug)',
    group: 'Coffee',
    source: 'mayo',
    basis: '96 mg per 8 fl oz (237 ml) of brewed coffee',
    sizes: mugs(BREWED),
    defaultSize: 0,
    icon: METHOD_BY_ID['pour-over'].icon,
  },
  brewedDrink(METHOD_BY_ID['drip'], 'Drip machine coffee'),
  brewedDrink(METHOD_BY_ID['pour-over'], 'Pour-over'),
  brewedDrink(METHOD_BY_ID['french-press'], 'French press'),
  brewedDrink(METHOD_BY_ID['aeropress'], 'AeroPress'),
  {
    id: 'espresso',
    name: 'Espresso',
    group: 'Coffee',
    source: 'mayo',
    basis: '63 mg per 1 fl oz (30 ml) shot',
    sizes: [
      { ml: null, mg: ESPRESSO_SHOT_MG, label: 'Single shot' },
      {
        ml: null,
        mg: ESPRESSO_SHOT_MG * 2,
        label: 'Double shot',
        note: `about the ${espresso.defaultDoseG} g → ${espresso.defaultDoseG * espresso.ratio.default} g shot our ratio calculator defaults to`,
        noteTemplate: {
          kind: 'espresso-double',
          doseG: espresso.defaultDoseG,
          yieldG: espresso.defaultDoseG * espresso.ratio.default,
        },
      },
      { ml: null, mg: ESPRESSO_SHOT_MG * 3, label: 'Triple shot' },
    ],
    defaultSize: 1,
    icon: espresso.icon,
  },
  {
    id: 'instant',
    name: 'Instant coffee',
    group: 'Coffee',
    source: 'mayo',
    basis: '62 mg per 8 fl oz (237 ml)',
    sizes: mugs(62 / 237),
    defaultSize: 0,
  },
  {
    id: 'decaf',
    name: 'Decaf brewed coffee',
    group: 'Coffee',
    source: 'fda',
    basis: '2–15 mg per 8 fl oz; we count the upper figure, 15 mg',
    sizes: mugs(15 / 237),
    defaultSize: 0,
  },
  {
    id: 'black-tea',
    name: 'Black tea, brewed',
    group: 'Tea, soda and energy drinks',
    source: 'mayo',
    basis: '48 mg per 8 fl oz (237 ml)',
    sizes: mugs(48 / 237),
    defaultSize: 0,
  },
  {
    id: 'green-tea',
    name: 'Green tea, brewed',
    group: 'Tea, soda and energy drinks',
    source: 'mayo',
    basis: '29 mg per 8 fl oz (237 ml)',
    sizes: mugs(29 / 237),
    defaultSize: 0,
  },
  {
    id: 'cola',
    name: 'Cola',
    group: 'Tea, soda and energy drinks',
    source: 'mayo',
    basis: '33 mg per 8 fl oz (237 ml)',
    sizes: [8, 12, 20].map((oz) => ({ ml: Math.round(oz * OZ), mg: (33 / 237) * oz * OZ })),
    defaultSize: 1,
  },
  {
    id: 'energy',
    name: 'Energy drink',
    group: 'Tea, soda and energy drinks',
    source: 'mayo',
    basis: '79 mg per 8 fl oz (237 ml); brands vary widely, so check the can',
    sizes: [8, 12, 16].map((oz) => ({ ml: Math.round(oz * OZ), mg: (79 / 237) * oz * OZ })),
    defaultSize: 0,
  },
];

export const DRINK_BY_ID = Object.fromEntries(DRINKS.map((d) => [d.id, d])) as Record<string, Drink>;
