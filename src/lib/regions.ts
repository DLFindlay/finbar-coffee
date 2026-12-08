/**
 * Shopping regions for locale-aware retailer links (docs/STRATEGY.md → "International/Locale Page
 * Variants"). Pages and content never change by region: only which store a buy link points to.
 * Adding a region = one entry here, one Amazon tag env var, and offers for it in data/affiliate-links.json.
 *
 * Shared by the server (link building) and the browser (region detection), so no Node imports here.
 */
export const REGION_IDS = ['us', 'uk', 'eu'] as const;
export type RegionId = (typeof REGION_IDS)[number];
export const DEFAULT_REGION: RegionId = 'us';

export const REGIONS: Record<RegionId, { label: string; amazonHost: string }> = {
  us: { label: 'US', amazonHost: 'www.amazon.com' },
  uk: { label: 'UK', amazonHost: 'www.amazon.co.uk' },
  // amazon.de: the largest EU Amazon marketplace and the usual default for EUR-priced Associates
  // links; there is no single pan-EU Amazon store.
  eu: { label: 'EU', amazonHost: 'www.amazon.de' },
};

export const REGION_KEY = 'finbar:region';
export const REGION_EVENT = 'finbar:region';

/**
 * Best guess at the visitor's store, in the browser. An explicit choice from the region switch wins;
 * otherwise the device time zone, then the browser language. No cookie, no IP lookup and no server
 * call, so it costs nothing on page load and needs no new consent or privacy-policy wording. The
 * switch covers wrong guesses (travellers, VPNs and odd device settings).
 */
export function detectRegion(): RegionId {
  try {
    const saved = localStorage.getItem(REGION_KEY);
    if (saved && (REGION_IDS as readonly string[]).includes(saved)) return saved as RegionId;
  } catch {
    /* storage blocked: fall through to the guess */
  }
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  // Ireland is included with the UK: amazon.co.uk ships there and Amazon has no Irish store.
  if (/^Europe\/(London|Belfast|Dublin|Guernsey|Jersey|Isle_of_Man)$/.test(tz)) return 'uk';
  // Eurozone-ish time zones default to EUR pricing.
  if (/^Europe\/(Berlin|Paris|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Helsinki|Athens|Warsaw|Prague|Zurich|Luxembourg|Vilnius|Riga|Tallinn|Bratislava|Ljubljana|Nicosia|Malta|Monaco|Andorra)$/.test(tz)) {
    return 'eu';
  }
  const lang = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
  if (lang === 'en-gb' || lang === 'en-ie') return 'uk';
  if (/^(de|fr|es|it|nl|pt|pl|el|fi|sv)(-|$)/.test(lang)) return 'eu';
  return DEFAULT_REGION;
}

export function saveRegion(region: RegionId) {
  try {
    localStorage.setItem(REGION_KEY, region);
  } catch {
    /* storage blocked: the switch still applies to this page */
  }
  document.dispatchEvent(new CustomEvent(REGION_EVENT, { detail: region }));
}
