/**
 * Brew-method reference values used by the grind-size chart and ratio calculator.
 *
 * These are editorial starting points, not lab measurements. Micron targets are rough buckets for
 * orientation (see How We Test); ratios and temperatures follow the published guidance linked in
 * `sources` where one exists. All weights are stored in grams and temperatures in °F.
 */

export type Band = 'espresso' | 'filter' | 'coarse';

export const BANDS: Record<Band, { label: string; field: 'espresso_um' | 'filter_um' | 'coarse_um' }> = {
  espresso: { label: 'Espresso range', field: 'espresso_um' },
  filter: { label: 'Filter range', field: 'filter_um' },
  coarse: { label: 'Coarse range', field: 'coarse_um' },
};

export interface BrewMethod {
  id: string;
  name: string;
  band: Band;
  grindLabel: string;
  /** Approximate target particle size, µm. */
  micron: { min: number; max: number };
  /** Coffee : water, expressed as grams of water per gram of coffee. */
  ratio: { min: number; max: number; default: number };
  /** Typical single-serving dose in grams. */
  defaultDoseG: number;
  /** Water temperature, °F. null = not a hot brew. */
  tempF: { min: number; max: number } | null;
  time: string;
  note: string;
  /** Line icon in /images/icons/brew-methods/, where one exists. */
  icon?: string;
  /** Cups the default dose makes, when it's a batch rather than one serving (drip: about 4 mugs). */
  servings?: number;
}

export const BREW_METHODS: BrewMethod[] = [
  {
    id: 'espresso',
    icon: '/images/icons/brew-methods/espresso-machine.svg',
    name: 'Espresso',
    band: 'espresso',
    grindLabel: 'Fine',
    micron: { min: 200, max: 400 },
    ratio: { min: 1.5, max: 2.5, default: 2 },
    defaultDoseG: 18,
    tempF: { min: 195, max: 204 },
    time: '25–32 s',
    note: 'Espresso ratios describe dose to liquid espresso out (yield) by weight, not water in.',
  },
  {
    id: 'moka-pot',
    icon: '/images/icons/brew-methods/moka-pot.svg',
    name: 'Moka pot',
    band: 'filter',
    grindLabel: 'Fine-medium',
    micron: { min: 350, max: 650 },
    ratio: { min: 7, max: 10, default: 8 },
    defaultDoseG: 15,
    tempF: { min: 195, max: 212 },
    time: '4–6 min',
    note: 'The basket size fixes your dose. Fill it level without tamping and start with hot water in the base.',
  },
  {
    id: 'aeropress',
    icon: '/images/icons/brew-methods/aeropress.svg',
    name: 'AeroPress',
    band: 'filter',
    grindLabel: 'Medium-fine',
    micron: { min: 400, max: 800 },
    ratio: { min: 12, max: 16, default: 14 },
    defaultDoseG: 15,
    tempF: { min: 175, max: 205 },
    time: '1.5–3 min',
    note: 'Very forgiving. Finer grinds pair with shorter steeps; coarser grinds need longer.',
  },
  {
    id: 'pour-over',
    icon: '/images/icons/brew-methods/pour-over.svg',
    name: 'Pour-over (V60, Kalita, Chemex)',
    band: 'filter',
    grindLabel: 'Medium',
    micron: { min: 500, max: 850 },
    ratio: { min: 15, max: 17, default: 16 },
    defaultDoseG: 20,
    tempF: { min: 195, max: 205 },
    time: '2.5–4 min',
    note: 'Chemex filters are thick, so most people grind a step or two coarser than for a V60.',
  },
  {
    id: 'drip',
    icon: '/images/icons/brew-methods/drip-machine.svg',
    name: 'Automatic drip machine',
    band: 'filter',
    grindLabel: 'Medium',
    micron: { min: 600, max: 900 },
    ratio: { min: 15, max: 18, default: 17 },
    defaultDoseG: 55,
    servings: 4,
    tempF: { min: 195, max: 205 },
    time: '4–6 min',
    note: 'Default dose here is a 32 fl oz (about 4-mug) batch. Flat-bottom baskets like a slightly coarser grind than cone baskets.',
  },
  {
    id: 'french-press',
    icon: '/images/icons/brew-methods/french-press.svg',
    name: 'French press',
    band: 'coarse',
    grindLabel: 'Coarse',
    micron: { min: 800, max: 1200 },
    ratio: { min: 12, max: 16, default: 15 },
    defaultDoseG: 30,
    tempF: { min: 195, max: 205 },
    time: '4–8 min',
    note: 'Too fine and the plunger sticks and the cup turns muddy. Too coarse and it tastes thin.',
  },
  {
    id: 'cold-brew',
    icon: '/images/icons/brew-methods/cold-brew.svg',
    name: 'Cold brew (concentrate)',
    band: 'coarse',
    grindLabel: 'Extra coarse',
    micron: { min: 1000, max: 1400 },
    ratio: { min: 4, max: 8, default: 8 },
    defaultDoseG: 100,
    tempF: null,
    time: '12–24 h',
    note: 'Steep in room-temperature or fridge-cold water, then dilute the concentrate about 1:1 with water or milk.',
  },
];

export const METHOD_BY_ID = Object.fromEntries(BREW_METHODS.map((m) => [m.id, m])) as Record<string, BrewMethod>;

export const SOURCES = {
  nca: {
    // Was https://www.ncausa.org/About-Coffee/How-to-Brew-Coffee, which 302s here — the NCA moved its
    // consumer brewing guide to aboutcoffee.org. Linked directly to the final destination so we're not
    // sending readers (or crawlers) through a redirect hop (Ahrefs "Page has links to redirect", 2026-12-08).
    label: 'National Coffee Association, “Brewing”',
    url: 'https://www.aboutcoffee.org/brewing/',
  },
  sca: {
    label: 'Specialty Coffee Association, Coffee Standards',
    url: 'https://sca.coffee/research/coffee-standards',
  },
  scaGoldenCup: {
    label: 'Specialty Coffee Association, Golden Cup Standard',
    url: 'https://sca.coffee/s/Coffee-Standards-1.pdf',
  },
  aeropress: {
    label: 'AeroPress, brewing instructions',
    url: 'https://aeropress.com/pages/how-to-use',
  },
  mayo: {
    label: 'Mayo Clinic, “Caffeine content for coffee, tea, soda and more” (Feb 6, 2025)',
    url: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/caffeine/art-20049372',
  },
  fda: {
    label: 'U.S. FDA, “Spilling the Beans: How Much Caffeine is Too Much?” (Aug 28, 2024)',
    url: 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much',
  },
};

/** Grams of water a gram of spent grounds holds back (immersion and percolation). */
export const RETENTION = 2;

/** Liquid one serving of a method gives, in ml (≈ g). Espresso is the yield; filter methods lose water to the grounds. */
export function servingMl(m: BrewMethod): number {
  const water = m.defaultDoseG * m.ratio.default;
  const out = m.id === 'espresso' ? water : water - m.defaultDoseG * RETENTION;
  return out / (m.servings ?? 1);
}

/** Coffee dose for one serving, in grams (batch doses split across their servings). */
export const doseForOneServingG = (m: BrewMethod) => m.defaultDoseG / (m.servings ?? 1);
