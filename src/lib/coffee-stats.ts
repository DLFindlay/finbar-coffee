/**
 * Coffee statistics: the one place the numbers on /coffee-statistics/ live, each with its source.
 * Every figure here was read from the source document on CHECKED; nothing is estimated by us.
 * When a source publishes a newer report, update the figure, its source and CHECKED together.
 */
export const STATS_CHECKED = '2026-12-08';

export const STATS_SOURCES = {
  icoCmr: {
    label: 'International Coffee Organization, Coffee Market Report, October 2026 (PDF)',
    url: 'https://www.ico.org/documents/cy2026-27/cmr-1026-e.pdf',
  },
  icoAnnual: {
    label: 'International Coffee Organization, Annual Review 2024–2025 (PDF)',
    url: 'https://www.ico.org/documents/cy2025-26/annual-review-2024-2025-e.pdf',
  },
  ncaFall: {
    label: 'National Coffee Association, “Coffee tops beverage charts again, specialty coffee hits new high” (Sept 15, 2026)',
    url: 'https://www.ncausa.org/newsroom/NCA-Coffee-tops-beverage-charts-again-specialty-coffee-hits-new-high',
  },
  ncaSpecialty: {
    label: 'National Coffee Association, “Specialty coffee consumption remains at record high” (June 2, 2026)',
    url: 'https://www.ncausa.org/newsroom/Specialty-Coffee-Consumption-Remains-at-Record-High',
  },
  ncaSpring: {
    label: 'National Coffee Association, “Coffee tops Americans’ beverage choices” (April 14, 2026)',
    url: 'https://www.ncausa.org/Newsroom/Coffee-tops-Americans-beverage-choices',
  },
  ncaEconomic: {
    label: 'National Coffee Association, “Coffee’s economic impact” (NCA U.S. Coffee Economic Impact Report, Technomic)',
    url: 'https://www.ncausa.org/Advocacy/Economic-Impact',
  },
} as const;

/**
 * ICO Coffee Market Report, October 2026, Table 3: world supply and demand, million 60-kg bags, by
 * coffee year (October to September). The ICO calls these estimates and forecasts, and revises
 * them between reports. `balance` is the ICO's own production-minus-consumption row (it rounds
 * from unrounded data, so it can differ by 0.1 from subtracting the columns here).
 */
export const WORLD_BALANCE = [
  { year: '2020/21', arabica: 101.3, robusta: 70.0, production: 171.3, consumption: 170.9, balance: 0.5 },
  { year: '2021/22', arabica: 94.6, robusta: 73.8, production: 168.4, consumption: 176.8, balance: -8.5 },
  { year: '2022/23', arabica: 96.1, robusta: 73.9, production: 170.0, consumption: 173.7, balance: -3.7 },
  { year: '2023/24', arabica: 101.1, robusta: 70.5, production: 171.6, consumption: 174.6, balance: -3.0 },
  { year: '2024/25', arabica: 101.6, robusta: 74.4, production: 175.9, consumption: 182.2, balance: -6.2 },
  { year: '2025/26', arabica: 104.4, robusta: 79.2, production: 183.6, consumption: 180.6, balance: 3.0 },
] as const;

/** The same coffee year (2024/25) as the ICO's Annual Review 2024–2025 gave it, before revision. */
export const ANNUAL_REVIEW_2024_25 = { production: 177.5, arabica: 102.1, robusta: 75.4, consumption: 175.1, greenExports: 121.16 } as const;

/** ICO Coffee Market Report, October 2026: exports and prices. */
export const ICO_MARKET = {
  greenExports2025_26: 123.93, // million bags, coffee year 2025/26
  greenExports2024_25Revised: 122.33,
  allFormsExports2025_26: 142.39, // million bags
  solubleShare2025_26: 12.5, // % of all forms
  solubleShare2024_25: 12.8,
  icipOct2026: 261.26, // US cents/lb, monthly average
  arabicaGroups: { colombianMilds: 357.85, otherMilds: 334.99, brazilianNaturals: 294.49 }, // US cents/lb, Oct 2026
  robustasOct2026: 164.19,
} as const;

/** NCA National Coffee Data Trends releases, 2026. Percentages are of American adults unless noted. */
export const US = {
  pastDay: 66, // Fall 2026 (fieldwork June 2026), steady since 2022
  pastWeek: 73, // Spring 2026
  weeklyDrinkersMillions: 195, // "nearly 195 million", Spring 2026
  atHomeShareFall: 83, // % of past-day drinkers who had coffee at home, Fall 2026
  outOfHomeShareFall: 38, // % of past-day drinkers, highest since Jan 2020
  specialtyPastDayFall: 48, // Fall 2026, record
  specialtyPastDaySpecialtyReport: 47, // Specialty Coffee Report, June 2026
  traditionalPastDaySpecialtyReport: 42,
  espressoPastWeekFall: 47, // record, up 17.5% since 2022
  espressoPastWeekSpring: 45, // from 40% in 2022
  lattePastWeek: { y2022: 17, y2026: 21 }, // Spring 2026
  espressoDrinkPastWeek: { y2022: 16, y2026: 20 }, // espresso itself, Spring 2026
  firstThingMorning: 86, // % of past-day drinkers, Spring 2026
  afternoon: 22,
  evening: 11,
  coldPastDayFall: 21, // % of past-day drinkers, June 2026
  hotPastDayFall: 71,
  driveThru: 55, // % of past-week out-of-home buyers, Fall 2026
  app: 40,
  specialty25to39PastWeek: 69, // Specialty Coffee Report
} as const;

/** NCA economic impact page (Technomic report, data year 2022). */
export const US_ECONOMY = {
  totalImpactBn: 343.2,
  growthSince2015Pct: 52.4,
  jobsMillions: 2.2,
  wagesBn: 100, // "more than $100 billion"
  importMultiplier: 43, // "every $1 in coffee imported … an estimated $43 in value"
  consumerSpendBnYear: 110, // "nearly $110 billion per year"
  domesticShareBelowPct: 1, // US grows "less than 1%" of what it drinks
} as const;
