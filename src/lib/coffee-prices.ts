/**
 * "Cost of a cup of coffee" map data (STRATEGY.md decision log, 2026-12-08: David's 9-item approval).
 * Every figure here is a named, dated, cited number — never an estimate or interpolation. Each
 * region's primary table uses ONE source for internal consistency; a second source is surfaced as a
 * labelled corroboration/comparison callout rather than mixed into the same table, per the site's
 * "named sources, exact numbers, explicit sources-disagree callouts" AEO rule (STRATEGY.md).
 *
 * Primary source for US, UK, IE, AU and EU figures below: Deutsche Bank Research Institute, "Mapping
 * the World's Prices" (10th edition), by Jim Reid and Galina Pozdnyakova, published 13 July 2026.
 * Figure 47 ("Cappuccino (regular), USD") surveys 69 cities, cross-referenced against Numbeo. One
 * report, one figure, used consistently across every region below so prices are comparable to each
 * other — a cappuccino in USD, not a blend of different drinks or currencies.
 */
export const DB_REPORT = {
  name: "Mapping the World's Prices (10th edition)",
  authors: 'Jim Reid and Galina Pozdnyakova',
  publisher: 'Deutsche Bank Research Institute',
  date: '2026-07-13',
  url: 'https://theideafarm.com/wp-content/uploads/2026/07/PROD0000000000633223.pdf',
  figure: 'Figure 47: Cappuccino (regular), USD',
};

export type CityPrice = {
  city: string;
  /** Approximate lat/lon, used only to position a schematic dot — not a precise map projection. */
  lat: number;
  lon: number;
  usd: number;
};

export const US_CITIES: CityPrice[] = [
  { city: 'New York', lat: 40.71, lon: -74.01, usd: 6.01 },
  { city: 'Los Angeles', lat: 34.05, lon: -118.24, usd: 5.81 },
  { city: 'San Francisco', lat: 37.77, lon: -122.42, usd: 5.77 },
  { city: 'Chicago', lat: 41.88, lon: -87.63, usd: 5.6 },
  { city: 'Boston', lat: 42.36, lon: -71.06, usd: 5.04 },
];

/** Corroborating US source, different methodology (cappuccino price by metro, survey-based), kept
 * separate from the table above rather than blended into it. */
export const US_CORROBORATION = {
  label: 'GoBankingRates / Clever Real Estate, 2026 city-cappuccino survey',
  url: 'https://www.clever.com/',
  note: 'National average $4.36; highest New York $4.96 and Phoenix $4.80; lowest Houston $4.03 and San Antonio $4.17. This is a lower, survey-based figure than Deutsche Bank’s, and it also ranks New York highest of the cities both cover.',
};

export const UK_CITIES: CityPrice[] = [
  { city: 'London', lat: 51.51, lon: -0.13, usd: 5.53 },
  { city: 'Birmingham', lat: 52.49, lon: -1.89, usd: 5.26 },
  { city: 'Edinburgh', lat: 55.95, lon: -3.19, usd: 5.18 },
];

export const UK_CORROBORATION = {
  label: 'Finder.com, 2026 UK coffee-price survey',
  url: 'https://www.finder.com/uk',
  note: 'Puts the UK average at £3.97 and London highest at £4.52, with Bristol, Liverpool and Edinburgh the next most expensive. This is a GBP, survey-based figure rather than Deutsche Bank’s USD benchmark-city figure, but it agrees that London leads.',
};

export const IE_CITIES: CityPrice[] = [{ city: 'Dublin', lat: 53.35, lon: -6.26, usd: 5.05 }];

export const AU_CITIES: CityPrice[] = [
  { city: 'Sydney', lat: -33.87, lon: 151.21, usd: 3.87 },
  { city: 'Melbourne', lat: -37.81, lon: 144.96, usd: 3.92 },
];

export const EU_CITIES: CityPrice[] = [
  { city: 'Zurich', lat: 47.37, lon: 8.54, usd: 7.13 },
  { city: 'Copenhagen', lat: 55.68, lon: 12.57, usd: 6.96 },
  { city: 'Geneva', lat: 46.2, lon: 6.14, usd: 6.41 },
  { city: 'Helsinki', lat: 60.17, lon: 24.94, usd: 5.44 },
  { city: 'Vienna', lat: 48.21, lon: 16.37, usd: 5.34 },
  { city: 'Stockholm', lat: 59.33, lon: 18.07, usd: 5.26 },
  { city: 'Singapore', lat: 1.35, lon: 103.82, usd: 5.06 }, // not EU, omit on EU page; kept for reference only
  { city: 'Paris', lat: 48.86, lon: 2.35, usd: 5.0 },
  { city: 'Berlin', lat: 52.52, lon: 13.4, usd: 4.72 },
  { city: 'Frankfurt', lat: 50.11, lon: 8.68, usd: 4.7 },
  { city: 'Amsterdam', lat: 52.37, lon: 4.9, usd: 4.64 },
  { city: 'Luxembourg', lat: 49.61, lon: 6.13, usd: 4.58 },
  { city: 'Warsaw', lat: 52.23, lon: 21.01, usd: 4.55 },
  { city: 'Munich', lat: 48.14, lon: 11.58, usd: 4.37 },
  { city: 'Brussels', lat: 50.85, lon: 4.35, usd: 4.37 },
  { city: 'Athens', lat: 37.98, lon: 23.73, usd: 4.22 },
  { city: 'Prague', lat: 50.08, lon: 14.44, usd: 3.8 },
  { city: 'Budapest', lat: 47.5, lon: 19.04, usd: 3.56 },
  { city: 'Madrid', lat: 40.42, lon: -3.7, usd: 3.15 },
  { city: 'Barcelona', lat: 41.39, lon: 2.17, usd: 3.14 },
  { city: 'Lisbon', lat: 38.72, lon: -9.14, usd: 2.94 },
  { city: 'Rome', lat: 41.9, lon: 12.5, usd: 2.24 },
  { city: 'Milan', lat: 45.46, lon: 9.19, usd: 2.18 },
].filter((c) => c.city !== 'Singapore');
