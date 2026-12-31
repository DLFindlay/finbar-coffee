/**
 * Page registry: one row per indexable page. Feeds breadcrumbs, per-page social images (/og/*.png),
 * sitemap <lastmod>, the RSS feed and related-content links. Add a row when you add a page.
 * `modified` is the date the page's own content last changed (YYYY-MM-DD).
 */
import { AUTHORS } from './authors';
import grinderData from '../../data/grinders.json';
import { BREW_METHODS } from './brew-methods';
import type { Locale } from './i18n';
import { GRINDER_HUB_SLUG } from './i18n';

export type Section = 'home' | 'tool' | 'guide' | 'grinder' | 'about' | 'legal';

export interface PageMeta {
  path: string;
  title: string;
  /** Short label for breadcrumbs and cards. */
  short: string;
  section: Section;
  published: string;
  modified: string;
  /** One-line description reused on cards, RSS and llms.txt. */
  blurb?: string;
  /** Tool pages this page should send readers to next. */
  related?: string[];
  /**
   * Staged discovery (YYYY-MM-DD). Before this date the page is built and reachable by URL, but it is
   * left out of the sitemap, feeds, llms.txt, related-links cards and every internal link, so search
   * engines only find it once it's meant to be found. Omit for pages that are already public.
   */
  live?: string;
  /** Author credited on the page (byline or "Maintained by"); key into AUTHORS. */
  author?: string;
}

const D = '2026-12-07';

/**
 * The date the build treats as "today" for staged discovery. Netlify rebuilds pick up new stages
 * automatically; set FINBAR_BUILD_DATE=YYYY-MM-DD to preview a future stage locally.
 */
export const BUILD_DATE: string =
  (typeof process !== 'undefined' && process.env?.FINBAR_BUILD_DATE) || new Date().toISOString().slice(0, 10);

/** Staged-rollout dates for the Phase 1 completion pages (Day 1 = Dec 7, 2026). */
export const STAGE = {
  caffeine: '2026-12-07', // Day 1
  costPerCup: '2026-12-09', // Day 3
  coldBrew: '2026-12-12', // Day 6
  // Paused 2026-12-08 (David): not content, holding the Dec 13 content-supply slot for no reason.
  // Pushed out past the current queue; equipmentTerms takes the Dec 13 slot instead.
  authors: '2027-02-15',
  equipmentTerms: '2026-12-13', // Coffee words, part 4: grinder/equipment vocabulary (burrs, WDT, Q Grader, bypass shot)
  halfLife: '2026-12-14', // Day 9 (moved from Dec 15 to land on the Mon cron)
  recipes: '2026-12-17', // Day 11: /recipes/ hub + 4:6 method
  hoffmannV60: '2026-12-21',
  hoffmannAeroPress: '2026-12-24',
  hoffmannFrenchPress: '2026-12-28',
  raoPourOver: '2026-12-31',
  mokaHowItWorks: '2027-01-04',
  hoffmannMoka: '2027-01-07',
  wintonV60: '2027-01-11',
  hoffmannClever: '2027-01-14',
  mokaSizes: '2027-01-18',
  drinksGlossary: '2027-01-21',
  mokaGaskets: '2027-01-25',
  mokaModels: '2027-01-28',
  grinderQuiz: '2026-12-10', // Day 4
  tastingTerms: '2027-02-01', // Coffee words, part 1
  extractionTerms: '2027-02-04', // Coffee words, part 2
  whatIsEspresso: '2027-02-08', // Types of coffee, part 1
  beanRoastTerms: '2027-02-11', // Coffee words, part 3
  statistics: '2026-12-31', // coffee statistics hub
  brewTimer: '2026-12-17', // with the recipes hub, so it opens with the 4:6 method as its first preset
  curiosities1: '2027-02-18', // first "Coffee curiosities" piece (Additional Content Pillars, STRATEGY.md)

  // David's 9-item approval (2026-12-08, see STRATEGY.md decision log of the same date): water-hardness
  // map, 5 cost-of-coffee maps, ambient stock video (no page/STAGE entry — a homepage hero feature, not
  // a route), and the long-tail keyword-gap articles folded into content supply. Reserved ahead of each
  // page's own build, same pattern as curiosities1 above; PAGES entries land when each page is written.
  waterHardnessUS: '2026-12-11',
  costOfCoffeeUS: '2026-12-18',
  costOfCoffeeUK: '2026-12-19',
  costOfCoffeeEU: '2026-12-20',
  costOfCoffeeAU: '2026-12-22',
  costOfCoffeeIE: '2026-12-23',
  steppedVsStepless: '2026-12-15', // keyword-gap: zero new research, built from grinders.json adjustment_type
  singleDoseVsHopper: '2026-12-16', // keyword-gap: zero new research, built from grinders.json category
  burrReplacementTiming: '2026-12-26', // keyword-gap
  staticInGrounds: '2026-12-27', // keyword-gap
  howOftenToCleanAGrinder: '2026-12-13', // keyword-gap: free-source research pass, shipped same day
  bestWayToStoreCoffeeBeans: '2026-12-13', // keyword-gap: free-source research pass, shipped same day
  frenchPressTroubleshooting: '2026-12-13', // keyword-gap: free-source research pass, shipped same day
  grindWithoutGrinder: '2026-12-29', // keyword-gap
  decafGrindSize: '2026-12-30', // keyword-gap
  dialInEspresso: '2027-01-05', // keyword-gap
  bestGrinderAeropress: '2027-01-06', // keyword-gap
  diagnosticPourOver: '2027-01-08', // keyword-gap: pour-over-specific troubleshooting cluster
  diagnosticEspresso: '2027-01-09', // keyword-gap: espresso-specific troubleshooting cluster

  // Second keyword-gap research pass (2026-12-08, see STRATEGY.md decision log of the same date):
  // Google AI-Overview/PAA research (DataForSEO and Firecrawl both credit-exhausted that night, so this
  // round used the free live-SERP fallback instead). Reserved ahead of each page's own build, same
  // pattern as the first batch above.
  // rossDropletTechnique reservation dropped 2026-12-08 (second look): static-in-grounds.astro already
  // has a full "(RDT)" section — same mechanism, same Matter/Sci.News sources, same FAQ question almost
  // verbatim — so a standalone RDT page would be near-duplicate content, not a real gap. See STRATEGY.md.
  espressoPuckPrepWdt: '2027-01-13', // keyword-gap: WDT/puck prep, deeper companion to dial-in-espresso
  grinderRetentionExplained: '2027-01-19', // keyword-gap: total vs exchange retention, definitional
  coffeeFreshness151515Rule: '2027-01-21', // keyword-gap: zero new research, synthesis of already-public figures
  descaleByWaterHardness: '2027-01-23', // keyword-gap: reuses water-hardness.ts dataset, strongest differentiator of this batch

  // Honest Coffee Guide page-parity pass (2026-12-09, see STRATEGY.md decision log of the same date):
  // every HCG page type mapped to an action (build with an original angle / needs research first /
  // genuinely skip), reserved ahead of each page's own build, same pattern as curiosities1.
  beanWeightToVolume: '2027-02-22', // HCG parity: sourced coffee-density figures, new tool
  burrFinderTool: '2027-02-25', // HCG parity: burr_type/burr_size_mm now in grinders.json, unblocks a size/type matcher
  whatIsBurrGrinder: '2027-03-01', // HCG parity: standalone beginner explainer, distinct from equipment-terms glossary entry
  mokaGrindTempTamp: '2027-03-04', // HCG parity: grind size + brew temp + tamping + induction-stove, one deeper guide not four thin ones
  burrMicronMyth: '2027-03-08', // HCG parity: mythbusting piece on "microns per step" claims, sourced burr-geometry science
  wholeBeanToGroundRatio: '2027-03-11', // HCG parity: quick conversion guide, built from existing ratio data
  curiosities2: '2027-03-15', // Coffee curiosities, part 2: Japanese vending machine coffee
  curiosities3: '2027-03-18', // Coffee curiosities, part 3: is coffee a fruit?
  coffeeDrinkVariants: '2027-03-22', // HCG parity: ONE sourced cluster page for cafe cubano/kaffeost/canadiano/mazagran/shakerato/eye variants — research-gated, same rule as the main glossary: no source, no entry

  // Gap check against competitors beyond HCG (2026-12-09, see STRATEGY.md decision log of the same date):
  // Home Grounds, Coffee Chronicler, Miss Vickie, Beeancoffee, BaristaLife.co and a quick CoffeeGeek/
  // Whole Latte Love/Seattle Coffee Gear pass. Reserved ahead of each page's own build, same pattern as
  // curiosities1/the HCG parity batch above. (Beeancoffee/Home Grounds' "grinder setting converter" and
  // Home Grounds' "burr finder" are NOT reserved here — already shipped as GrindConverter.svelte on
  // /grind-size-chart/ and /burr-finder/ respectively; see STRATEGY.md for why they don't recur as gaps.)
  mokaRatioCalculator: '2027-03-25', // gap-check: moka-specific ratio tool, zero new research (brew-methods.ts already has a moka entry)
  descaleGenerator: '2027-03-29', // gap-check: interactive version of existing water-hardness.ts dataset
  caffeineCurfewCalculator: '2027-04-01', // gap-check: half-life math run in reverse, zero new research
  freezingCoffee: '2027-04-05', // gap-check: freezing/staling companion to coffee-freshness-15-15-15-rule, needs a real source check first
  espressoTroubleshooterTool: '2027-04-08', // gap-check: UI pass turning the existing espresso-troubleshooting guide into a symptom-picker
  coffeeGiftFinder: '2027-04-12', // gap-check: novel, seasonal-traffic angle, cheap decision tree over grinders.json price bands

  // Coffee Chronicler page-gap pass (2026-12-09, later the same day; see STRATEGY.md decision log):
  // homepage nav + Coffee 101/Buying Guides/Features sections mapped against our own PAGES list.
  // Reserved ahead of each page's own build, same pattern as the passes above.
  bestWaterForCoffee: '2027-04-16', // CC gap: mineral/TDS water guide, distinct angle from our water-hardness/descale content — needs a real source check first
  milkDrinkDifference: '2027-04-19', // CC gap: cappuccino vs macchiato vs latte, high-volume query, extends existing coffee-drinks-glossary entries
  brewingByRoastLevel: '2027-04-23', // CC gap: grind/temp/ratio adjustment by roast level, built from grind-size-chart + ratio data already on site

  // Third keyword-gap research pass (2026-12-10, see STRATEGY.md decision log of the same day): queue
  // was down to 1 unwritten reservation (curiosities1), below the ~3 floor, so this pass restocks it.
  // DataForSEO (via Firecrawl's Alexandria catalogue) returned provider_unavailable (503) on both tries;
  // Claude in Chrome wasn't reachable either (this run had no device bridge), so this round used plain
  // WebSearch plus a direct read of the site's own glossary/brew-methods/caffeine data to confirm which
  // common drink-comparison queries are genuinely undefined on site, rather than the documented live-SERP
  // method. Treat these picks as "worth building," not independently search-volume-scored.
  americanoVsLongBlackVsRedEye: '2026-12-13', // built 2026-12-13 per "continue uninterrupted" instruction: sourced to NESCAFÉ's own glossary (reused, same precedent as cafe-au-lait) and Whole Latte Love (pre-approved CLAUDE.md source, fresh domain) — not INEI, which doesn't define Americano. Moved up from its 2027-04-27 placeholder since the content was ready.
  nitroVsRegularColdBrew: '2026-12-13', // built 2026-12-13: sourced to Stumptown's own support page and Healthline (both fresh domains). Moved up from its 2027-05-01 placeholder.
  ristrettoVsLungoVsEspresso: '2026-12-13', // built 2026-12-13: INEI's own site refuses automated requests (see what-is-espresso.astro's note), so this uses Seattle Coffee Gear (CLAUDE.md pre-approved source) for the illustrative volume ranges instead, and cross-links to what-is-espresso for the WBC-sourced baseline rather than re-citing it. Moved up from its 2027-05-05 placeholder.

  // Semrush keyword-gap pass vs honestcoffeeguide.com (2026-12-12, see STRATEGY.md decision log of
  // the same date). Reserved ahead of each page's own build, same pattern as the passes above.
  cafeAuLaitGlossary: '2027-01-12', // keyword-gap, narrowed 2026-12-13 from the original "breveAuLaitGlossary" reservation: that pass assumed breve wasn't defined anywhere on site, but it already is (see coffeeDrinkVariants/lesser-known-coffee-drinks.astro, sourced to Breville's own blog, built in an earlier session) — publishing a second breve definition would have been pure cannibalization against a page already in the codebase. Café au lait itself is genuinely uncovered (not in that page, not in coffee-drinks-glossary), so this reservation now covers café au lait alone. Built 2026-12-13 as its own standalone page (/guides/cafe-au-lait/, same pattern milkDrinkDifference turned out to follow despite its own "extends" wording), not an edit to coffee-drinks-glossary.astro itself, and moved up from its 2027-05-09 placeholder since the content was ready. Sourced via Merriam-Webster/NESCAFÉ/Café Du Monde/Smithsonian Magazine.
  ratioByBrewMethod: '2027-01-16', // keyword-gap: method-specific ratio long-tails (pour-over/french-press/drip ratio + "how much coffee per cup" variants, combined ~40k volume, KD22-39) aren't individually title-targeted by the existing generic coffee-to-water-ratio guide; zero new research, built from brew-methods.ts data already on site plus pre-filled calculator links per method. Built 2026-12-13, moved up from its 2027-05-13 placeholder reservation since the content was ready.
  // zernoZ1Grinder reservation removed 2026-12-13: the Zerno Z1 was added to grinders.json earlier
  // the same day (see STRATEGY.md's "continued, 3" and "continued, 7" entries) with fully sourced
  // specs, and /grinders/zerno-z1/ builds automatically and unconditionally from getStaticPaths()
  // in src/pages/grinders/[id].astro — grinder pages have no STAGE gate, so there was never a page
  // for this key to reserve a slot for. Nothing else referenced it (grepped src/ and docs/).

  // Reddit "coffee grinder" keyword-alert triage (2026-12-11, see STRATEGY.md decision log of the
  // same date). Every date from 12-11 through 12-24 was already claimed by other sessions' work by
  // the time this landed, so these share an existing date rather than displacing a reservation.
  giftGuide: '2026-12-18', // seasonal, a week ahead of Christmas; shares costOfCoffeeUS's date
  zeroGrinderDial: '2026-12-11', // moved up from 2027-01-10 so it's live for the u/TimeMany422 Reddit
  // reply linking to it today; shares waterHardnessUS's date (shared-date precedent: recipes/brewTimer on 12-17)

  // Calculator-stack gap check vs BaristaLife.co/Barista Hustle (2026-12-13, see STRATEGY.md decision
  // log of the same date): both run a refractometer-based extraction yield / TDS calculator and we had
  // none, despite already citing the SCA Golden Cup Standard's 18-22% EY / 1.15-1.35% TDS numbers
  // across three articles this same session. Zero new research (pure arithmetic over the SCA figures
  // already sourced), built and shipped same-day.
  extractionYieldCalculator: '2026-12-13',

  // Four-article batch from the cinderandcup.shop content-gap analysis (see STRATEGY.md's
  // 2026-12-13 "Guest-post outreach shortlist + cinderandcup.shop content-gap analysis" entry).
  // Staggered a day apart (anti-batch-publishing rule) rather than all landing the same day.
  lowAcidCoffee: '2026-12-13',
  affogato: '2026-12-14',
  bestCoffeeForMokaPot: '2026-12-15',
  frothMilkWithoutFrother: '2026-12-16',

  // Fourth keyword-gap research pass (2026-12-17, see STRATEGY.md decision log of the same date):
  // DataForSEO had recovered (not credit-exhausted this time), so this round used real MSV/KD numbers
  // rather than the live-SERP fallback. Queue was at 0 unwritten reservations (below the ~3 floor),
  // triggering this restock per the standing rule. Reserved ahead of each page's own build, same
  // pattern as the passes above; staggered a few days apart per the anti-batch-publishing principle.
  irishCoffeeRecipe: '2027-04-27', // keyword-gap: "irish coffee recipe" ~27K/mo US, competition index 22 (LOW) — genuinely uncovered (no Irish coffee content anywhere on site); real history (Joe Sheridan/Foynes, Buena Vista Cafe SF) plus the classic recipe
  vietnameseCoffeeRecipe: '2027-05-01', // keyword-gap: "vietnamese coffee recipe" ~8.1K/mo, competition index 8 (LOW, lowest of this batch) — phin filter + condensed milk method, uncovered
  turkishCoffeeHowTo: '2027-05-05', // keyword-gap: "turkish coffee recipe" ~1K/mo at competition index 17 (LOW); the drink is already glossary-defined (UNESCO-sourced) and its grind sits in grind-size-chart, but there's no standalone how-to for the cezve technique itself — cross-links both ways rather than duplicating either

  // Fifth keyword-gap research pass (2026-12-24, see STRATEGY.md decision log of the same date):
  // free-source WebSearch mining (Reddit, home-barista.com, repeated retailer/roaster-blog framing
  // and wide lifestyle syndication) per the budget-constrained methodology — no Semrush credits
  // spent. Reserved ahead of each page's own build, same pattern as the passes above; two built
  // same day, three staggered into the near-term queue per the anti-batch-publishing principle.
  icedCoffeeVsColdBrew: '2026-12-24', // keyword-gap: built same day — extends the existing drink-comparison cluster (nitro-vs-regular-cold-brew, ristretto-vs-lungo-vs-espresso); SCA sensory-study numbers back the "less acidic" half of the popular claim but not the "sweeter" half
  singleOriginVsBlend: '2026-12-24', // keyword-gap: built same day — zero prior coverage (coffee-bean-and-roast-terms.astro defines terms but never the buying decision itself); Breville + Seattle Coffee Gear, complementary not conflicting
  howToCleanAFrenchPress: '2026-12-27', // keyword-gap: staged — physical cleaning method (baking soda/vinegar/grounds disposal), distinct from french-press-troubleshooting.astro's taste-diagnosis scope; completes the "clean your gear" pairing alongside how-often-to-clean-a-coffee-grinder
  howIsDecafMade: '2026-12-30', // keyword-gap: staged — production process (Swiss Water vs. solvent methods), distinct angle from decaf-grind-size.astro (grind-setting adjustment only); genuine science/safety nuance between methods
  pourOverVsDripCoffeeMaker: '2027-01-05', // keyword-gap: staged — equipment/method comparison; only passing mentions of "drip coffee maker" exist on site (coffee-extraction-terms, coffee-ratio-by-brew-method), no dedicated comparison page
  // Sixth keyword-gap research pass (2026-12-24, DataForSEO via Alexandria, queue-replenishment
  // step 0 — triggered because only 3 unwritten reservations remained before this week's pick).
  // Both below are genuine, unbuilt gaps: zero site coverage confirmed by grep across
  // src/pages/guides before reserving, high-demand/near-zero-competition per DataForSEO, and
  // buildable from data already sourced elsewhere on site (extraction-yield science, WBC/SCA
  // temperature standards already cited in coffee-extraction-terms.astro and what-is-espresso.astro).
  canYouReuseCoffeeGrounds: '2027-01-11', // keyword-gap: staged — "can you reuse coffee grounds" family, 1300 MSV core term, ~0 competition, zero prior site coverage; answer from extraction-yield science already sourced on coffee-extraction-terms.astro (second extraction pulls far less of the solubles, cross-checked for french press/pour-over/cold brew/moka pot variants in the query data)
  waterTemperatureByBrewMethod: '2027-01-14', // keyword-gap: staged — "water temperature for coffee/pour-over/french press" family, 1000-1900 MSV per phrasing, 0.05-0.21 competition, zero dedicated page (only passing mentions across brewing-by-roast-level, grind-size-is-the-recipe, pour-over-troubleshooting etc.); a by-method reference table built from SCA Golden Cup Standard (195-205°F) and the WBC espresso rules (90.5-96°C) already cited elsewhere on site
  dutchCoffeeAtHome: '2027-01-08', // guest article (Hemant/WebDevSoft ItTech, dutchbrosmenuguide.com) — content written and committed 2026-12-27; David asked for this one staged rather than published immediately, live around 7-8 Jan once the reciprocal link side is settled and Netlify tokens are sorted. Check this is actually live before telling Hemant it's live.
} as const;

const recipe = (path: string, title: string, short: string, live: string, blurb: string): PageMeta => ({
  path,
  title,
  short,
  section: 'guide',
  published: live,
  modified: live,
  live,
  blurb,
  author: 'anya',
  related: ['/coffee-ratio-calculator/', '/brew-recipe-finder/', '/grind-size-chart/', '/recipes/'],
});

export const PAGES: PageMeta[] = [
  { path: '/', title: 'Dial in your grinder, ratio and brew', short: 'Home', section: 'home', published: D, modified: D },
  {
    path: '/grinders/',
    title: 'Coffee grinder comparison',
    short: 'Compare grinders',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Filter grinders by category, burr type, adjustment, price and brew method; compare three side by side.',
    related: ['/grinder-quiz/', '/guides/best-coffee-grinders/', '/guides/conical-vs-flat-burrs/', '/guides/hand-grinder-vs-electric/'],
  },
  {
    path: '/grind-size-chart/',
    title: 'Grind size chart for every brew method',
    short: 'Grind size chart',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Particle size, ratio, temperature and time for seven methods, plus a grinder-to-grinder converter.',
    related: ['/grinder-quiz/', '/brew-recipe-finder/', '/guides/espresso-vs-pour-over-grind/', '/guides/why-is-my-coffee-sour-or-bitter/', '/coffee-ratio-calculator/', '/guides/how-a-moka-pot-works/', '/guides/decaf-grind-size/', '/guides/grind-without-a-grinder/', '/guides/coffee-freshness-15-15-15-rule/', '/guides/pour-over-vs-drip-coffee-maker/'],
  },
  {
    path: '/coffee-ratio-calculator/',
    title: 'Coffee to water ratio calculator',
    short: 'Ratio calculator',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Change coffee, ratio or water and the rest follows. US ounces by default, metric on one tap.',
    related: ['/brew-recipe-finder/', '/guides/coffee-to-water-ratio/', '/recipes/', '/cold-brew-dilution-calculator/', '/cost-per-cup-calculator/', '/grind-size-chart/', '/grinders/'],
  },
  {
    path: '/brew-recipe-finder/',
    title: 'Coffee recipe finder: brew to match the flavor you want',
    short: 'Recipe finder',
    section: 'tool',
    published: '2026-12-31',
    modified: '2026-12-31',
    blurb: 'Pick a flavor goal and get a brew method, ratio, temperature, grind, a brew-along timer, flash brew numbers, a grinder setting suggestion and a bad-cup troubleshooter.',
    related: ['/coffee-ratio-calculator/', '/grind-size-chart/', '/recipes/', '/grinder-quiz/', '/cold-brew-dilution-calculator/', '/guides/why-is-my-coffee-sour-or-bitter/', '/espresso-troubleshooter/'],
  },
  {
    path: '/extraction-yield-calculator/',
    title: 'Extraction yield and TDS calculator',
    short: 'Extraction yield calculator',
    section: 'tool',
    published: STAGE.extractionYieldCalculator,
    modified: STAGE.extractionYieldCalculator,
    live: STAGE.extractionYieldCalculator,
    blurb: 'Enter dose, beverage weight and a refractometer TDS reading to get extraction yield and strength against the SCA Golden Cup Standard.',
    related: ['/guides/dial-in-espresso/', '/guides/espresso-troubleshooting/', '/guides/pour-over-troubleshooting/', '/coffee-ratio-calculator/', '/guides/why-is-my-coffee-sour-or-bitter/'],
  },
  {
    path: '/moka-pot-ratio-calculator/',
    title: 'Moka pot ratio calculator',
    short: 'Moka ratio calculator',
    section: 'tool',
    published: STAGE.mokaRatioCalculator,
    modified: STAGE.mokaRatioCalculator,
    live: STAGE.mokaRatioCalculator,
    blurb: 'Pick your Bialetti basket size and get the dose, grind and water temperature for it.',
    related: ['/guides/moka-pot-sizes/', '/guides/how-a-moka-pot-works/', '/coffee-ratio-calculator/', '/grind-size-chart/'],
  },
  { path: '/guides/', title: 'Coffee guides', short: 'Guides', section: 'guide', published: D, modified: D },
  {
    path: '/guides/best-coffee-grinders/',
    title: 'The best coffee grinders, sorted by how you brew',
    short: 'Best coffee grinders',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'Shortlists for espresso, filter, hand and electric, generated from our dated dataset.',
    related: ['/grinder-quiz/', '/brew-recipe-finder/', '/grinders/', '/grind-size-chart/', '/cost-per-cup-calculator/', '/guides/hand-grinder-vs-electric/'],
  },
  {
    path: '/guides/espresso-vs-pour-over-grind/',
    title: 'Espresso vs. pour-over grind: what actually changes',
    short: 'Espresso vs. pour-over grind',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'Why espresso needs about half the particle size, and which grinders can do both.',
    related: ['/grind-size-chart/', '/coffee-ratio-calculator/', '/grinder-quiz/', '/caffeine-calculator/'],
  },
  {
    path: '/guides/why-is-my-coffee-sour-or-bitter/',
    title: 'Why is my coffee sour or bitter? A fix-it checklist',
    short: 'Sour or bitter coffee',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'A checklist that fixes most bad cups in the right order: ratio, grind, time, temperature.',
    related: ['/brew-recipe-finder/', '/coffee-ratio-calculator/', '/grind-size-chart/', '/guides/espresso-vs-pour-over-grind/', '/guides/espresso-pressure-why-lower-can-taste-better/', '/guides/espresso-troubleshooting/', '/guides/pour-over-troubleshooting/'],
  },
  {
    path: '/guides/espresso-pressure-why-lower-can-taste-better/',
    title: 'Espresso pressure: why 9 bar is a ceiling, not a target',
    short: 'Espresso pressure explained',
    section: 'guide',
    published: '2026-12-07',
    modified: '2026-12-07',
    blurb: 'A University of Warsaw puck-physics study found flow plateaus around 5–6 bar. Here is what that means if your machine lets you adjust pressure.',
    related: ['/guides/why-is-my-coffee-sour-or-bitter/', '/grind-size-chart/', '/guides/espresso-vs-pour-over-grind/'],
  },
  {
    path: '/guides/coffee-to-water-ratio/',
    title: 'The coffee-to-water ratio, explained',
    short: 'Coffee-to-water ratio',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'What 1:16 means, where the standard numbers come from and how to convert tablespoons.',
    related: ['/coffee-ratio-calculator/', '/caffeine-calculator/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/brew-ratio-maths-without-the-guesswork/', '/guides/french-press-troubleshooting/'],
  },
  {
    path: '/guides/conical-vs-flat-burrs/',
    title: 'Conical vs. flat burrs: what the difference does to your cup',
    short: 'Conical vs. flat burrs',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'What burr shape does to particle spread, flavour and price.',
    related: ['/grinder-quiz/', '/grinders/', '/grind-size-chart/', '/guides/best-coffee-grinders/', '/guides/coffee-equipment-terms/', '/guides/stepped-vs-stepless-grinders/', '/guides/burr-replacement-timing/'],
  },
  {
    path: '/guides/hand-grinder-vs-electric/',
    title: 'Hand grinder or electric? How to decide',
    short: 'Hand vs. electric grinders',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'Better burrs for less money, or time back every morning.',
    related: ['/grinder-quiz/', '/grinders/', '/coffee-ratio-calculator/', '/guides/best-coffee-grinders/', '/guides/single-dose-vs-hopper-grinders/'],
  },
  {
    path: '/guides/coffee-grinder-gift-guide/',
    title: 'Coffee grinder gifts: what to buy, by budget',
    short: 'Coffee grinder gift guide',
    section: 'guide',
    published: STAGE.giftGuide,
    modified: STAGE.giftGuide,
    live: STAGE.giftGuide,
    blurb: 'What actually holds up as a gift at three budgets, pulled from our dated grinder dataset.',
    author: 'laura',
    related: ['/grinder-quiz/', '/grinders/', '/guides/best-coffee-grinders/', '/guides/hand-grinder-vs-electric/'],
  },
  {
    path: '/guides/how-to-zero-a-grinder-dial/',
    title: 'How to zero a grinder with no end stop on the dial',
    short: 'Zeroing a grinder dial',
    section: 'guide',
    published: STAGE.zeroGrinderDial,
    modified: STAGE.zeroGrinderDial,
    live: STAGE.zeroGrinderDial,
    blurb: 'Find the "kissing point" where the burrs touch, mark it as zero, then dial out from there.',
    author: 'kevin',
    related: ['/grind-size-chart/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/hand-grinder-vs-electric/', '/guides/best-coffee-grinders/'],
  },
  {
    path: '/caffeine-calculator/',
    title: 'Caffeine calculator: how much caffeine is in your coffee?',
    short: 'Caffeine calculator',
    section: 'tool',
    published: STAGE.caffeine,
    modified: STAGE.caffeine,
    live: STAGE.caffeine,
    blurb: 'Add up the caffeine in your day’s coffee, tea and soda against the FDA’s 400 mg reference figure.',
    related: ['/caffeine-half-life-calculator/', '/coffee-ratio-calculator/', '/guides/espresso-vs-pour-over-grind/', '/guides/coffee-to-water-ratio/'],
  },
  {
    path: '/brew-timer/',
    title: 'Coffee brew timer with step-by-step cues',
    short: 'Brew timer',
    section: 'tool',
    published: STAGE.brewTimer,
    modified: STAGE.brewTimer,
    live: STAGE.brewTimer,
    blurb: 'Cues each step at the time the recipe’s creator published, or runs your own steps.',
    related: ['/recipes/', '/coffee-ratio-calculator/', '/grind-size-chart/'],
  },
  {
    path: '/cost-per-cup-calculator/',
    title: 'Coffee cost per cup calculator',
    short: 'Cost per cup',
    section: 'tool',
    published: STAGE.costPerCup,
    modified: STAGE.costPerCup,
    live: STAGE.costPerCup,
    blurb: 'What each cup really costs, and which of two bags is better value per 100 g.',
    related: ['/coffee-ratio-calculator/', '/guides/best-coffee-grinders/', '/guides/coffee-to-water-ratio/', '/grinders/'],
  },
  {
    path: '/cold-brew-dilution-calculator/',
    title: 'Cold brew concentrate dilution calculator',
    short: 'Cold brew dilution',
    section: 'tool',
    published: STAGE.coldBrew,
    modified: STAGE.coldBrew,
    live: STAGE.coldBrew,
    blurb: 'How much water or milk to add to your cold brew concentrate, and how many glasses it makes.',
    related: ['/coffee-ratio-calculator/', '/grind-size-chart/', '/guides/coffee-to-water-ratio/', '/grinders/', '/guides/nitro-vs-regular-cold-brew/', '/guides/iced-coffee-vs-cold-brew/'],
  },
  {
    path: '/grinder-quiz/',
    title: 'Which coffee grinder should I buy? Take the 30-second quiz',
    short: 'Grinder quiz',
    section: 'tool',
    published: STAGE.grinderQuiz,
    modified: STAGE.grinderQuiz,
    live: STAGE.grinderQuiz,
    blurb: 'Four questions on how you brew, your budget and what matters most, matched against our dated grinder dataset.',
    related: ['/grinders/', '/coffee-gift-finder/', '/guides/best-coffee-grinders/', '/guides/hand-grinder-vs-electric/', '/grind-size-chart/'],
  },
  {
    path: '/coffee-gift-finder/',
    title: 'Coffee gift finder',
    short: 'Gift finder',
    section: 'tool',
    published: STAGE.coffeeGiftFinder,
    modified: STAGE.coffeeGiftFinder,
    live: STAGE.coffeeGiftFinder,
    blurb: 'Pick a budget and who it’s for, and get grinder picks plus non-grinder ideas from a scale to an espresso machine.',
    related: ['/grinders/', '/grinder-quiz/', '/guides/best-coffee-grinders/'],
  },
  {
    path: '/caffeine-half-life-calculator/',
    title: 'Caffeine half-life calculator: how much is left at bedtime?',
    short: 'Caffeine half-life',
    section: 'tool',
    published: STAGE.halfLife,
    modified: STAGE.halfLife,
    live: STAGE.halfLife,
    blurb: 'See how much caffeine is still in your system at bedtime, using NIH and EFSA half-life figures.',
    related: ['/caffeine-calculator/', '/caffeine-curfew-calculator/', '/coffee-ratio-calculator/', '/guides/coffee-to-water-ratio/'],
  },
  {
    path: '/caffeine-curfew-calculator/',
    title: 'Caffeine curfew calculator',
    short: 'Caffeine curfew calculator',
    section: 'tool',
    published: STAGE.caffeineCurfewCalculator,
    modified: STAGE.caffeineCurfewCalculator,
    live: STAGE.caffeineCurfewCalculator,
    blurb: 'Pick a drink and a bedtime to find the latest time you can have it and stay under a sleep-affecting dose.',
    related: ['/caffeine-half-life-calculator/', '/caffeine-calculator/', '/coffee-ratio-calculator/'],
  },
  {
    path: '/guides/how-a-moka-pot-works/',
    title: 'How a moka pot works, and why it isn’t espresso',
    short: 'How a moka pot works',
    section: 'guide',
    published: STAGE.mokaHowItWorks,
    modified: STAGE.mokaHowItWorks,
    live: STAGE.mokaHowItWorks,
    blurb: 'Steam pressure, real brewing temperatures (about 94–98°C, not boiling) and why 1–2 bar isn’t espresso.',
    author: 'chris',
    related: ['/grind-size-chart/', '/coffee-ratio-calculator/', '/guides/espresso-vs-pour-over-grind/'],
  },
  {
    path: '/guides/moka-pot-sizes/',
    title: 'Moka pot sizes: what “3-cup” and “6-cup” actually hold',
    short: 'Moka pot sizes',
    section: 'guide',
    published: STAGE.mokaSizes,
    modified: STAGE.mokaSizes,
    live: STAGE.mokaSizes,
    blurb: 'A moka “cup” is an espresso-sized shot. Bialetti’s and Alessi’s published capacities for every size, and how to pick one.',
    author: 'chris',
    related: ['/guides/how-a-moka-pot-works/', '/coffee-ratio-calculator/', '/grind-size-chart/'],
  },
  {
    path: '/guides/coffee-drinks-glossary/',
    title: 'Coffee drinks explained: espresso, cappuccino, flat white and more',
    short: 'Coffee drinks explained',
    section: 'guide',
    published: STAGE.drinksGlossary,
    modified: STAGE.drinksGlossary,
    live: STAGE.drinksGlossary,
    blurb: 'What’s in an espresso, a cappuccino, a flat white or a long black, from the Italian Espresso National Institute, UNESCO and named sources.',
    related: ['/guides/espresso-vs-pour-over-grind/', '/caffeine-calculator/', '/guides/how-a-moka-pot-works/', '/guides/glossary/', '/guides/americano-vs-long-black-vs-red-eye/', '/guides/ristretto-vs-lungo-vs-espresso/'],
  },
  {
    path: '/guides/glossary/',
    title: 'Coffee glossary: every term, from grind to cup',
    short: 'Glossary',
    section: 'guide',
    // Gated to the LATEST of the five themed pages it links to (beanRoastTerms, Feb 11), not the
    // earliest: the hub must not go live/discoverable before every page whose anchors it links to
    // is itself live, or it would leak those pages' existence ahead of their own staged date.
    published: STAGE.beanRoastTerms,
    modified: STAGE.beanRoastTerms,
    live: STAGE.beanRoastTerms,
    blurb: 'Every coffee term defined on Finbar Coffee, alphabetically, searchable, each linking to its full definition.',
    author: 'finbar',
    related: ['/guides/coffee-drinks-glossary/', '/guides/coffee-tasting-terms/', '/guides/coffee-extraction-terms/', '/guides/coffee-bean-and-roast-terms/', '/guides/coffee-equipment-terms/'],
  },
  {
    path: '/guides/coffee-equipment-terms/',
    title: 'Coffee equipment terms: burrs, WDT, Q Grader and more',
    short: 'Equipment terms',
    section: 'guide',
    published: STAGE.equipmentTerms,
    modified: STAGE.equipmentTerms,
    live: STAGE.equipmentTerms,
    blurb: 'Burrs, WDT, Q Grader, bypass shot, single dosing and retention, defined with named sources.',
    author: 'finbar',
    related: ['/guides/conical-vs-flat-burrs/', '/grinders/', '/guides/glossary/', '/guides/coffee-extraction-terms/', '/guides/espresso-puck-prep-wdt/', '/guides/grinder-retention-explained/'],
  },
  {
    path: '/guides/coffee-tasting-terms/',
    title: 'Coffee tasting terms: what cuppers mean by aroma, acidity, body and more',
    short: 'Coffee tasting terms',
    section: 'guide',
    published: STAGE.tastingTerms,
    modified: STAGE.tastingTerms,
    live: STAGE.tastingTerms,
    blurb: 'Fragrance, aroma, acidity, mouthfeel and the cupping score, defined from the SCA’s 2024 cupping standards.',
    related: ['/guides/coffee-extraction-terms/', '/guides/coffee-bean-and-roast-terms/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/glossary/'],
  },
  {
    path: '/guides/coffee-extraction-terms/',
    title: 'Brewing and extraction terms: TDS, extraction yield and the Brewing Control Chart',
    short: 'Brewing and extraction terms',
    section: 'guide',
    published: STAGE.extractionTerms,
    modified: '2026-12-24', // keyword-gap direct-answer pass: added a "what does bloom mean" FAQ, quoted/sourced to Seattle Coffee Gear
    live: STAGE.extractionTerms,
    blurb: 'TDS, extraction yield, the Golden Cup Standard, channeling and fines, defined from SCA Standard 310-2021 and the peer-reviewed brewing-science literature.',
    author: 'finbar',
    related: ['/guides/coffee-tasting-terms/', '/guides/coffee-bean-and-roast-terms/', '/grind-size-chart/', '/guides/glossary/', '/guides/dial-in-espresso/', '/guides/espresso-troubleshooting/', '/guides/pour-over-troubleshooting/'],
  },
  {
    path: '/coffee-statistics/',
    title: 'Coffee statistics 2026: world production, US drinking habits and caffeine',
    short: 'Coffee statistics',
    section: 'guide',
    published: STAGE.statistics,
    modified: STAGE.statistics,
    live: STAGE.statistics,
    blurb: 'World production and consumption from the ICO, US drinking habits from the NCA’s 2026 surveys, and caffeine figures, each dated and linked to its source.',
    author: 'finbar',
    related: ['/caffeine-calculator/', '/guides/coffee-drinks-glossary/', '/guides/what-is-espresso/', '/guides/cost-of-a-cup-of-coffee-in-the-us/'],
  },
  {
    path: '/guides/what-is-espresso/',
    title: 'What is espresso? The official definition, in numbers',
    short: 'What is espresso?',
    section: 'guide',
    published: STAGE.whatIsEspresso,
    modified: STAGE.whatIsEspresso,
    live: STAGE.whatIsEspresso,
    blurb: 'About 30 ml, 8.5–9.5 bar, 90.5–96°C and unbroken crema: espresso by the 2026 World Barista Championship rules, and what they leave open.',
    author: 'finbar',
    related: ['/guides/coffee-drinks-glossary/', '/guides/espresso-pressure-why-lower-can-taste-better/', '/grind-size-chart/', '/guides/dial-in-espresso/', '/guides/espresso-troubleshooting/', '/guides/ristretto-vs-lungo-vs-espresso/'],
  },
  {
    path: '/guides/ristretto-vs-lungo-vs-espresso/',
    title: 'Ristretto vs lungo vs espresso: what the names actually mean',
    short: 'Ristretto vs lungo vs espresso',
    section: 'guide',
    published: STAGE.ristrettoVsLungoVsEspresso,
    modified: STAGE.ristrettoVsLungoVsEspresso,
    live: STAGE.ristrettoVsLungoVsEspresso,
    blurb: 'The same dose of coffee, pulled with less, standard, or more water. What separates the three names and how their volumes compare.',
    related: ['/guides/what-is-espresso/', '/guides/dial-in-espresso/', '/guides/coffee-drinks-glossary/', '/guides/americano-vs-long-black-vs-red-eye/'],
  },
  {
    path: '/guides/americano-vs-long-black-vs-red-eye/',
    title: 'Americano vs long black vs red eye: what actually goes in each',
    short: 'Americano vs long black vs red eye',
    section: 'guide',
    published: STAGE.americanoVsLongBlackVsRedEye,
    modified: STAGE.americanoVsLongBlackVsRedEye,
    live: STAGE.americanoVsLongBlackVsRedEye,
    blurb: 'Americano and long black are espresso and water in opposite orders; red eye swaps the water for drip coffee. NESCAFÉ and Whole Latte Love, named.',
    related: ['/guides/coffee-drinks-glossary/', '/guides/ristretto-vs-lungo-vs-espresso/', '/guides/what-is-espresso/'],
  },
  {
    path: '/guides/nitro-vs-regular-cold-brew/',
    title: 'Nitro vs regular cold brew: what the nitrogen actually changes',
    short: 'Nitro vs regular cold brew',
    section: 'guide',
    published: STAGE.nitroVsRegularColdBrew,
    modified: STAGE.nitroVsRegularColdBrew,
    live: STAGE.nitroVsRegularColdBrew,
    blurb: 'Nitro cold brew is the same concentrate as a regular glass, with nitrogen added at serving. Stumptown and Healthline on what that changes.',
    related: ['/cold-brew-dilution-calculator/', '/guides/coffee-to-water-ratio/', '/guides/iced-coffee-vs-cold-brew/', '/guides/dutch-coffee-at-home/'],
  },
  {
    path: '/guides/iced-coffee-vs-cold-brew/',
    title: 'Iced coffee vs cold brew: what actually differs',
    short: 'Iced coffee vs cold brew',
    section: 'guide',
    published: STAGE.icedCoffeeVsColdBrew,
    modified: STAGE.icedCoffeeVsColdBrew,
    live: STAGE.icedCoffeeVsColdBrew,
    blurb: 'Iced coffee is hot-brewed and cooled; cold brew steeps 12-24 hours cold. An SCA sensory study backs the "less acidic" claim but not the "sweeter" one.',
    author: 'caitriona',
    related: ['/cold-brew-dilution-calculator/', '/guides/nitro-vs-regular-cold-brew/', '/guides/coffee-ratio-by-brew-method/', '/guides/dutch-coffee-at-home/'],
  },
  {
    path: '/guides/single-origin-vs-blend-coffee/',
    title: 'Single origin vs blend coffee: what you actually get',
    short: 'Single origin vs blend',
    section: 'guide',
    published: STAGE.singleOriginVsBlend,
    modified: STAGE.singleOriginVsBlend,
    live: STAGE.singleOriginVsBlend,
    blurb: 'Single origin is one farm or region with seasonal flavor shifts; a blend mixes several for a consistent taste. Breville and Seattle Coffee Gear, named.',
    author: 'anya',
    related: ['/guides/coffee-bean-and-roast-terms/', '/guides/coffee-freshness-15-15-15-rule/', '/guides/espresso-vs-pour-over-grind/'],
  },
  {
    path: '/guides/coffee-bean-and-roast-terms/',
    title: 'Coffee bean and roast terms: arabica, robusta and what happens in the roaster',
    short: 'Bean and roast terms',
    section: 'guide',
    published: STAGE.beanRoastTerms,
    modified: STAGE.beanRoastTerms,
    live: STAGE.beanRoastTerms,
    blurb: 'Coffea arabica and canephora, variety and cultivar, green coffee grading, and what roasters mean by time to first crack and development time, from the SCA, World Coffee Research and peer-reviewed roasting research.',
    author: 'finbar',
    related: ['/guides/coffee-tasting-terms/', '/guides/coffee-extraction-terms/', '/guides/what-is-espresso/', '/guides/glossary/', '/guides/single-origin-vs-blend-coffee/'],
  },
  {
    path: '/guides/moka-pot-gaskets/',
    title: 'Moka pot gaskets: which Bialetti replacement fits your pot',
    short: 'Moka pot gaskets',
    section: 'guide',
    published: STAGE.mokaGaskets,
    modified: '2026-12-24', // keyword-gap direct-answer pass: added a "how do I clean a moka pot" FAQ (the broader query, not just the gasket), from facts already sourced on this page
    live: STAGE.mokaGaskets,
    blurb: 'Bialetti sells gaskets by pot size and model, not by diameter. Every set, its part code and what it fits, plus how to care for the seal and valve.',
    author: 'chris',
    related: ['/guides/moka-pot-sizes/', '/guides/how-a-moka-pot-works/', '/guides/descale-by-water-hardness/'],
  },
  {
    path: '/guides/moka-pots-compared/',
    title: 'Moka pots compared: Bialetti vs Alessi, spec by spec',
    short: 'Moka pots compared',
    section: 'guide',
    published: STAGE.mokaModels,
    modified: STAGE.mokaModels,
    live: STAGE.mokaModels,
    blurb: 'Six moka pots from Bialetti and Alessi side by side: material, induction, sizes and capacities, from the makers’ own pages.',
    author: 'chris',
    related: ['/guides/moka-pot-sizes/', '/guides/moka-pot-gaskets/', '/guides/how-a-moka-pot-works/'],
  },
  {
    path: '/guides/best-coffee-for-moka-pot/',
    title: 'Best coffee for a moka pot: roast and grind',
    short: 'Best coffee for moka pot',
    section: 'guide',
    published: STAGE.bestCoffeeForMokaPot,
    modified: STAGE.bestCoffeeForMokaPot,
    live: STAGE.bestCoffeeForMokaPot,
    author: 'mark',
    blurb: 'A medium to medium-dark roast and a medium-fine grind, finer than drip and coarser than espresso, is the starting point most sources and our own grind-size data agree on.',
    related: ['/guides/moka-pot-grind-temperature-tamping/', '/grind-size-chart/', '/guides/how-a-moka-pot-works/', '/guides/moka-pots-compared/', '/moka-pot-ratio-calculator/'],
  },
  {
    path: '/guides/stepped-vs-stepless-grinders/',
    title: 'Stepped vs. stepless grinders: what the click actually buys you',
    short: 'Stepped vs. stepless',
    section: 'guide',
    published: STAGE.steppedVsStepless,
    modified: STAGE.steppedVsStepless,
    live: STAGE.steppedVsStepless,
    author: 'laura',
    blurb: 'What adjustment_type and step size actually mean, with click sizes from 1Zpresso, Comandante, Baratza and others in our dataset.',
    related: ['/grinders/', '/guides/single-dose-vs-hopper-grinders/', '/guides/conical-vs-flat-burrs/', '/grinder-quiz/'],
  },
  {
    path: '/guides/single-dose-vs-hopper-grinders/',
    title: 'Single-dose vs. hopper-fed grinders: what you’re actually trading off',
    short: 'Single-dose vs. hopper',
    section: 'guide',
    published: STAGE.singleDoseVsHopper,
    modified: STAGE.singleDoseVsHopper,
    live: STAGE.singleDoseVsHopper,
    author: 'laura',
    blurb: 'Retention, convenience and price across the single-dose and hopper-electric grinders in our dataset.',
    related: ['/grinders/', '/guides/stepped-vs-stepless-grinders/', '/guides/hand-grinder-vs-electric/', '/grinder-quiz/', '/guides/grinder-retention-explained/'],
  },
  {
    path: '/guides/cost-of-a-cup-of-coffee-in-the-us/',
    title: 'The cost of a cup of coffee in the US, by city',
    short: 'Cost of coffee: US',
    section: 'guide',
    published: STAGE.costOfCoffeeUS,
    modified: STAGE.costOfCoffeeUS,
    live: STAGE.costOfCoffeeUS,
    author: 'finbar',
    blurb: 'A cappuccino by US city, from Deutsche Bank Research Institute’s 2026 cross-city price survey. New York is highest, Boston lowest of the five tracked.',
    related: ['/cost-per-cup-calculator/', '/coffee-statistics/', '/guides/cost-of-a-cup-of-coffee-in-the-uk/', '/guides/cost-of-a-cup-of-coffee-in-the-eu/'],
  },
  {
    path: '/guides/cost-of-a-cup-of-coffee-in-the-uk/',
    title: 'The cost of a cup of coffee in the UK, by city',
    short: 'Cost of coffee: UK',
    section: 'guide',
    published: STAGE.costOfCoffeeUK,
    modified: STAGE.costOfCoffeeUK,
    live: STAGE.costOfCoffeeUK,
    author: 'finbar',
    blurb: 'A cappuccino by UK city, from Deutsche Bank Research Institute’s 2026 survey and Finder.com’s 2026 UK coffee-price survey. London is highest in both.',
    related: ['/cost-per-cup-calculator/', '/coffee-statistics/', '/guides/cost-of-a-cup-of-coffee-in-the-us/', '/guides/cost-of-a-cup-of-coffee-in-ireland/'],
  },
  {
    path: '/guides/cost-of-a-cup-of-coffee-in-australia/',
    title: 'The cost of a cup of coffee in Australia, by city',
    short: 'Cost of coffee: Australia',
    section: 'guide',
    published: STAGE.costOfCoffeeAU,
    modified: STAGE.costOfCoffeeAU,
    live: STAGE.costOfCoffeeAU,
    author: 'finbar',
    blurb: 'Sydney and Melbourne cappuccino prices from Deutsche Bank Research Institute’s 2026 cross-city survey, among the least expensive cities the report tracks.',
    related: ['/cost-per-cup-calculator/', '/coffee-statistics/', '/guides/cost-of-a-cup-of-coffee-in-the-us/'],
  },
  {
    path: '/guides/cost-of-a-cup-of-coffee-in-ireland/',
    title: 'The cost of a cup of coffee in Ireland, by city',
    short: 'Cost of coffee: Ireland',
    section: 'guide',
    published: STAGE.costOfCoffeeIE,
    modified: STAGE.costOfCoffeeIE,
    live: STAGE.costOfCoffeeIE,
    author: 'finbar',
    blurb: 'Dublin’s cappuccino price from Deutsche Bank Research Institute, plus a wider Numbeo-sourced panel covering Cork, Waterford and other Irish towns.',
    related: ['/cost-per-cup-calculator/', '/coffee-statistics/', '/guides/cost-of-a-cup-of-coffee-in-the-uk/'],
  },
  {
    path: '/guides/cost-of-a-cup-of-coffee-in-the-eu/',
    title: 'The cost of a cup of coffee in the EU, by country',
    short: 'Cost of coffee: EU',
    section: 'guide',
    published: STAGE.costOfCoffeeEU,
    modified: STAGE.costOfCoffeeEU,
    live: STAGE.costOfCoffeeEU,
    author: 'finbar',
    blurb: 'A cappuccino’s price across 16 EU member states, from Deutsche Bank Research Institute’s 2026 cross-city survey. Denmark is highest, Italy lowest.',
    related: ['/cost-per-cup-calculator/', '/coffee-statistics/', '/guides/cost-of-a-cup-of-coffee-in-the-us/', '/guides/cost-of-a-cup-of-coffee-in-ireland/'],
  },
  {
    path: '/guides/water-hardness-by-state/',
    title: 'Water hardness by US state, and what it does to your coffee',
    short: 'Water hardness by state',
    section: 'guide',
    published: STAGE.waterHardnessUS,
    modified: STAGE.waterHardnessUS,
    live: STAGE.waterHardnessUS,
    author: 'finbar',
    blurb: 'Every US state’s median water hardness from TapWaterData’s 4,855-city dataset, the USGS classification bands, and what hard or soft water changes in a brew.',
    related: ['/grind-size-chart/', '/coffee-ratio-calculator/', '/coffee-statistics/', '/guides/descale-by-water-hardness/'],
  },
  {
    path: '/guides/descale-by-water-hardness/',
    title: 'How often to descale, based on your water hardness',
    short: 'Descaling by water hardness',
    section: 'guide',
    published: STAGE.descaleByWaterHardness,
    modified: '2026-12-24', // keyword-gap direct-answer pass: added a step-by-step "how do I actually descale" FAQ, quoted/sourced to Seattle Coffee Gear
    live: STAGE.descaleByWaterHardness,
    author: 'finbar',
    blurb: 'Nespresso’s own schedule runs from monthly on hard water to every 3–6 months on soft. A flat descaling calendar ignores a 3x-plus difference manufacturers already build in.',
    related: ['/guides/water-hardness-by-state/', '/descale-schedule-generator/', '/guides/moka-pot-gaskets/', '/grind-size-chart/'],
  },
  {
    path: '/descale-schedule-generator/',
    title: 'Descale schedule generator',
    short: 'Descale schedule generator',
    section: 'tool',
    published: STAGE.descaleGenerator,
    modified: STAGE.descaleGenerator,
    live: STAGE.descaleGenerator,
    blurb: 'Pick your state and last descale date for a next-descale estimate, with a one-tap calendar reminder.',
    related: ['/guides/descale-by-water-hardness/', '/guides/water-hardness-by-state/'],
  },
  {
    path: '/tools/',
    title: 'Every coffee calculator and tool on Finbar Coffee',
    short: 'Tools',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Every calculator and tool in one place: ratios, extraction, caffeine, cost per cup, grinder matching and more.',
    related: ['/coffee-ratio-calculator/', '/grinders/', '/grind-size-chart/'],
  },
  {
    path: '/recipes/',
    title: 'Coffee recipes from the people who made them famous',
    short: 'Recipes',
    section: 'guide',
    published: STAGE.recipes,
    modified: STAGE.recipes,
    live: STAGE.recipes,
    blurb: 'Well-known brewing methods with every weight, time and temperature taken from the creator’s own video or page.',
    author: 'anya',
    related: ['/coffee-ratio-calculator/', '/brew-recipe-finder/', '/grind-size-chart/'],
  },
  recipe(
    '/recipes/tetsu-kasuya-4-6-method/',
    'Tetsu Kasuya’s 4:6 method: the recipe, step by step',
    '4:6 method',
    STAGE.recipes,
    'The 2016 World Brewers Cup method: 20 g coffee, 300 g water in five pours, with how to tune sweetness and strength.',
  ),
  recipe(
    '/recipes/james-hoffmann-v60/',
    'James Hoffmann’s V60 recipe, step by step',
    'Hoffmann V60',
    STAGE.hoffmannV60,
    'Hoffmann’s 30 g : 500 g V60 technique, plus his later single-cup version, with every pour timed.',
  ),
  recipe(
    '/recipes/james-hoffmann-aeropress/',
    'James Hoffmann’s AeroPress recipe, step by step',
    'Hoffmann AeroPress',
    STAGE.hoffmannAeroPress,
    'Hoffmann’s 11 g : 200 g upright AeroPress technique: no rinse, no stir, a swirl and a gentle press.',
  ),
  recipe(
    '/recipes/james-hoffmann-french-press/',
    'James Hoffmann’s French press recipe, step by step',
    'Hoffmann French press',
    STAGE.hoffmannFrenchPress,
    'Hoffmann’s French press technique: 4 minutes, skim, wait, and plunge only to the surface.',
  ),
  recipe(
    '/recipes/scott-rao-pour-over/',
    'Scott Rao’s pour-over recipe, step by step',
    'Rao pour-over',
    STAGE.raoPourOver,
    'Rao’s updated 20 g : 340 g pour-over technique, in two main pours after a 45-second pre-wet.',
  ),
  recipe(
    '/recipes/james-hoffmann-moka-pot/',
    'James Hoffmann’s moka pot technique, step by step',
    'Hoffmann moka pot',
    STAGE.hoffmannMoka,
    'Hoffmann’s moka technique: boiling water in the base, a full basket, gentle heat, and stop at the first sputter.',
  ),
  recipe(
    '/recipes/matt-winton-five-pour-v60/',
    'Matt Winton’s five-pour V60 recipe, step by step',
    'Winton five-pour V60',
    STAGE.wintonV60,
    'The 2021 World Brewers Cup champion’s V60 recipe: 20 g to 300 g in five equal pours of 60 g.',
  ),
  recipe(
    '/recipes/james-hoffmann-clever-dripper/',
    'James Hoffmann’s Clever Dripper recipe, step by step',
    'Hoffmann Clever Dripper',
    STAGE.hoffmannClever,
    'Hoffmann’s water-first Clever Dripper technique: 15 g to 250 g, a 2-minute steep and a fast drawdown.',
  ),
  {
    path: '/guides/best-grinder-for-aeropress/',
    title: 'The best grinder for AeroPress, from our own dataset',
    short: 'Best grinder: AeroPress',
    section: 'guide',
    published: STAGE.bestGrinderAeropress,
    modified: STAGE.bestGrinderAeropress,
    live: STAGE.bestGrinderAeropress,
    author: 'laura',
    blurb: 'AeroPress spans a wide 400–800 micron range: which grinders in our comparison are tagged for it directly, and which fully span that range.',
    related: ['/grinders/', '/grind-size-chart/', '/guides/hand-grinder-vs-electric/', '/guides/single-dose-vs-hopper-grinders/', '/recipes/james-hoffmann-aeropress/'],
  },
  {
    path: '/guides/dial-in-espresso/',
    title: 'How to dial in espresso: a step-by-step process, not a recipe',
    short: 'How to dial in espresso',
    section: 'guide',
    published: STAGE.dialInEspresso,
    modified: STAGE.dialInEspresso,
    live: STAGE.dialInEspresso,
    author: 'jason',
    blurb: 'Adjust one variable at a time (grind, dose, then time) until the shot lands in a target ratio and tastes right.',
    related: ['/guides/coffee-extraction-terms/', '/guides/espresso-troubleshooting/', '/coffee-ratio-calculator/', '/extraction-yield-calculator/', '/guides/what-is-espresso/', '/guides/espresso-puck-prep-wdt/', '/guides/coffee-freshness-15-15-15-rule/'],
  },
  {
    path: '/guides/coffee-ratio-by-brew-method/',
    title: 'Coffee to water ratio by brew method: how much per cup',
    short: 'Ratio by brew method',
    section: 'guide',
    published: STAGE.ratioByBrewMethod,
    modified: STAGE.ratioByBrewMethod,
    live: STAGE.ratioByBrewMethod,
    author: 'anya',
    blurb: 'How much coffee for pour-over, French press, drip, AeroPress, moka pot and cold brew, each with a pre-set calculator link.',
    related: ['/guides/coffee-to-water-ratio/', '/coffee-ratio-calculator/', '/grind-size-chart/', '/guides/dial-in-espresso/', '/guides/pour-over-vs-drip-coffee-maker/'],
  },
  {
    path: '/guides/pour-over-vs-drip-coffee-maker/',
    title: 'Pour-over vs. drip coffee maker: what the numbers actually say',
    short: 'Pour-over vs. drip',
    section: 'guide',
    published: STAGE.pourOverVsDripCoffeeMaker,
    modified: STAGE.pourOverVsDripCoffeeMaker,
    live: STAGE.pourOverVsDripCoffeeMaker,
    author: 'anya',
    blurb: 'Both land in almost the same temperature and ratio range. The real split is a published extraction-uniformity test only one of them can be certified against.',
    related: ['/grind-size-chart/', '/coffee-ratio-calculator/', '/guides/coffee-extraction-terms/', '/guides/coffee-ratio-by-brew-method/', '/guides/pour-over-troubleshooting/'],
  },
  {
    path: '/guides/burr-replacement-timing/',
    title: 'When to replace your grinder’s burrs',
    short: 'When to replace burrs',
    section: 'guide',
    published: STAGE.burrReplacementTiming,
    modified: STAGE.burrReplacementTiming,
    live: STAGE.burrReplacementTiming,
    author: 'kevin',
    blurb: 'A named manufacturer figure (Moccamaster, ~550 lbs), the general steel/ceramic ranges, and the symptoms actually worth watching for.',
    related: ['/guides/static-in-grounds/', '/guides/stepped-vs-stepless-grinders/', '/grinders/', '/guides/grinder-retention-explained/', '/guides/how-often-to-clean-a-coffee-grinder/'],
  },
  {
    path: '/guides/static-in-grounds/',
    title: 'Why coffee grounds cling to everything, and the fix (RDT)',
    short: 'Static in grounds (RDT)',
    section: 'guide',
    published: STAGE.staticInGrounds,
    modified: STAGE.staticInGrounds,
    live: STAGE.staticInGrounds,
    author: 'caitriona',
    blurb: 'A 2023 peer-reviewed study in Matter found grinder static depends mainly on bean moisture, which is why the Ross Droplet Technique works.',
    related: ['/guides/burr-replacement-timing/', '/guides/espresso-troubleshooting/', '/guides/espresso-puck-prep-wdt/', '/guides/grinder-retention-explained/', '/guides/coffee-freshness-15-15-15-rule/', '/guides/how-often-to-clean-a-coffee-grinder/'],
  },
  {
    path: '/guides/how-often-to-clean-a-coffee-grinder/',
    title: 'How often to clean a coffee grinder (and how to do it)',
    short: 'How often to clean a grinder',
    section: 'guide',
    published: STAGE.howOftenToCleanAGrinder,
    modified: STAGE.howOftenToCleanAGrinder,
    live: STAGE.howOftenToCleanAGrinder,
    author: 'kevin',
    blurb: 'Breville and Seattle Coffee Gear both say monthly for a home burr grinder, with the brush-and-Grindz method, and why neither recommends rice.',
    related: ['/guides/burr-replacement-timing/', '/guides/grinder-retention-explained/', '/guides/static-in-grounds/', '/guides/stepped-vs-stepless-grinders/', '/guides/how-to-clean-a-french-press/'],
  },
  {
    path: '/guides/best-way-to-store-coffee-beans/',
    title: 'Best way to store coffee beans (and whether you need a vacuum canister)',
    short: 'How to store coffee beans',
    section: 'guide',
    published: STAGE.bestWayToStoreCoffeeBeans,
    modified: STAGE.bestWayToStoreCoffeeBeans,
    live: STAGE.bestWayToStoreCoffeeBeans,
    author: 'kevin',
    blurb: 'Seattle Coffee Gear and Clive Coffee agree on an airtight, opaque container, and disagree on whether the freezer is ever worth it.',
    related: ['/guides/coffee-freshness-15-15-15-rule/', '/guides/freezing-coffee/', '/guides/coffee-grinder-gift-guide/'],
  },
  {
    path: '/guides/grind-without-a-grinder/',
    title: 'How to grind coffee beans without a grinder',
    short: 'Grind without a grinder',
    section: 'guide',
    published: STAGE.grindWithoutGrinder,
    modified: STAGE.grindWithoutGrinder,
    live: STAGE.grindWithoutGrinder,
    author: 'anya',
    blurb: 'Mortar and pestle, rolling pin, blender or knife: what works, what doesn’t, and which brew method is most forgiving of the result.',
    related: ['/guides/coffee-extraction-terms/', '/grind-size-chart/'],
  },
  {
    path: '/guides/decaf-grind-size/',
    title: 'Does decaf need a different grind size than regular coffee?',
    short: 'Decaf grind size',
    section: 'guide',
    published: STAGE.decafGrindSize,
    modified: STAGE.decafGrindSize,
    live: STAGE.decafGrindSize,
    author: 'mark',
    blurb: 'Decaffeination changes a bean’s cell structure regardless of method. Most sources say grind coarser to compensate, though the advice splits by roast level.',
    related: ['/guides/dial-in-espresso/', '/grind-size-chart/', '/guides/how-is-decaf-made/'],
  },
  {
    path: '/guides/how-is-decaf-made/',
    title: 'How decaf coffee is made, and the one method still under FDA review',
    short: 'How decaf is made',
    section: 'guide',
    published: STAGE.howIsDecafMade,
    modified: STAGE.howIsDecafMade,
    live: STAGE.howIsDecafMade,
    author: 'chris',
    blurb: 'Solvent, CO2 and Swiss Water decaf all start with the same soak. A 2023 petition wants the solvent method banned; the FDA\u2019s decision is still pending.',
    related: ['/guides/decaf-grind-size/', '/caffeine-calculator/', '/coffee-statistics/'],
  },
  {
    path: '/guides/pour-over-troubleshooting/',
    title: 'Pour-over troubleshooting: sour, bitter, slow draw-down and channeling',
    short: 'Pour-over troubleshooting',
    section: 'guide',
    published: STAGE.diagnosticPourOver,
    modified: STAGE.diagnosticPourOver,
    live: STAGE.diagnosticPourOver,
    author: 'caitriona',
    blurb: 'Symptom-first fixes for sour, bitter, fast or stalled draw-down and channeling, grounded in extraction yield.',
    related: ['/guides/coffee-extraction-terms/', '/guides/espresso-troubleshooting/', '/coffee-ratio-calculator/', '/extraction-yield-calculator/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/french-press-troubleshooting/'],
  },
  {
    path: '/guides/french-press-troubleshooting/',
    title: 'French press troubleshooting: muddy, bitter, weak or hard to plunge',
    short: 'French press troubleshooting',
    section: 'guide',
    published: STAGE.frenchPressTroubleshooting,
    modified: STAGE.frenchPressTroubleshooting,
    live: STAGE.frenchPressTroubleshooting,
    author: 'caitriona',
    blurb: 'Seattle Coffee Gear and Complete Home Barista agree: muddiness and bitterness are two different problems with two different fixes.',
    related: ['/guides/pour-over-troubleshooting/', '/guides/coffee-extraction-terms/', '/guides/coffee-to-water-ratio/', '/guides/best-coffee-grinders/', '/guides/how-to-clean-a-french-press/'],
  },
  {
    path: '/guides/how-to-clean-a-french-press/',
    title: 'How to clean a French press (daily wash and weekly deep clean)',
    short: 'How to clean a French press',
    section: 'guide',
    published: STAGE.howToCleanAFrenchPress,
    modified: STAGE.howToCleanAFrenchPress,
    live: STAGE.howToCleanAFrenchPress,
    author: 'kevin',
    blurb: 'Masterclass and a Homes & Gardens barista agree on the method, dish soap, vinegar and baking soda, but disagree on how often a deep clean is actually needed.',
    related: ['/guides/french-press-troubleshooting/', '/guides/how-often-to-clean-a-coffee-grinder/', '/guides/coffee-to-water-ratio/'],
  },
  {
    path: '/guides/espresso-troubleshooting/',
    title: 'Espresso troubleshooting: sour, bitter, no crema, channeling, fast or slow shots',
    short: 'Espresso troubleshooting',
    section: 'guide',
    published: STAGE.diagnosticEspresso,
    modified: STAGE.diagnosticEspresso,
    live: STAGE.diagnosticEspresso,
    author: 'caitriona',
    blurb: 'Symptom-first fixes for sour, bitter, missing crema and channeling, plus telling static apart from an extraction problem.',
    related: ['/espresso-troubleshooter/', '/guides/dial-in-espresso/', '/guides/coffee-extraction-terms/', '/extraction-yield-calculator/', '/guides/static-in-grounds/', '/guides/pour-over-troubleshooting/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/espresso-puck-prep-wdt/'],
  },
  {
    path: '/espresso-troubleshooter/',
    title: 'Espresso troubleshooter',
    short: 'Espresso troubleshooter',
    section: 'tool',
    published: STAGE.espressoTroubleshooterTool,
    modified: STAGE.espressoTroubleshooterTool,
    live: STAGE.espressoTroubleshooterTool,
    blurb: 'Pick what your shot is doing and get the likely cause and what to try first.',
    related: ['/guides/espresso-troubleshooting/', '/guides/dial-in-espresso/', '/coffee-ratio-calculator/'],
  },
  {
    path: '/guides/espresso-puck-prep-wdt/',
    title: 'Puck prep and WDT: the full process, not just the needle stir',
    short: 'Puck prep & WDT',
    section: 'guide',
    published: STAGE.espressoPuckPrepWdt,
    modified: STAGE.espressoPuckPrepWdt,
    live: STAGE.espressoPuckPrepWdt,
    author: 'jason',
    blurb: 'WDT alone doesn’t prevent channeling. Dose, stir, level, then tamp is the full sequence, and skipping a step is why some people still get an uneven shot.',
    related: ['/guides/dial-in-espresso/', '/guides/coffee-equipment-terms/', '/guides/static-in-grounds/', '/guides/espresso-troubleshooting/'],
  },
  {
    path: '/guides/grinder-retention-explained/',
    title: 'Grinder retention explained: total retention vs. exchange',
    short: 'Retention: total vs. exchange',
    section: 'guide',
    published: STAGE.grinderRetentionExplained,
    modified: STAGE.grinderRetentionExplained,
    live: STAGE.grinderRetentionExplained,
    author: 'chris',
    blurb: '"Low retention" on a spec sheet usually means total retention, a single snapshot weight, not exchange, the much smaller slice that actually reaches your next dose.',
    related: ['/guides/single-dose-vs-hopper-grinders/', '/guides/burr-replacement-timing/', '/guides/static-in-grounds/', '/grinders/', '/guides/coffee-freshness-15-15-15-rule/', '/guides/how-often-to-clean-a-coffee-grinder/'],
  },
  {
    path: '/guides/coffee-freshness-15-15-15-rule/',
    title: 'The 15-15-15 coffee rule, explained',
    short: '15-15-15 freshness rule',
    section: 'guide',
    published: STAGE.coffeeFreshness151515Rule,
    modified: STAGE.coffeeFreshness151515Rule,
    live: STAGE.coffeeFreshness151515Rule,
    author: 'anya',
    blurb: 'Green beans within 15 months, roasted beans within 15 days, grounds within 15 minutes: which of the three numbers actually matters most, and which is closer to a guideline than a deadline.',
    related: ['/grind-size-chart/', '/guides/static-in-grounds/', '/guides/dial-in-espresso/', '/guides/grinder-retention-explained/', '/guides/freezing-coffee/', '/guides/low-acid-coffee/', '/guides/best-way-to-store-coffee-beans/'],
  },
  {
    path: '/guides/low-acid-coffee/',
    title: 'Low-acid coffee: what actually lowers it',
    short: 'Low-acid coffee',
    section: 'guide',
    published: STAGE.lowAcidCoffee,
    modified: STAGE.lowAcidCoffee,
    live: STAGE.lowAcidCoffee,
    author: 'anya',
    blurb: 'Roast level does most of the work (chlorogenic acid falls as roasting goes on), origin and processing do some of the rest, and “low acid” on a label is not independently verified.',
    related: ['/guides/coffee-freshness-15-15-15-rule/', '/guides/espresso-vs-pour-over-grind/', '/guides/why-is-my-coffee-sour-or-bitter/', '/extraction-yield-calculator/'],
  },
  {
    path: '/guides/freezing-coffee/',
    title: 'Does freezing coffee actually work? What the research says',
    short: 'Freezing coffee',
    section: 'guide',
    published: STAGE.freezingCoffee,
    modified: STAGE.freezingCoffee,
    live: STAGE.freezingCoffee,
    author: 'anya',
    blurb: 'A Penn State study and a long-running home-barista.com blind test both say freezing roasted beans slows staling, with one real catch: thaw once, sealed, and don’t repeat it.',
    related: ['/guides/coffee-freshness-15-15-15-rule/', '/grind-size-chart/', '/guides/static-in-grounds/', '/guides/best-way-to-store-coffee-beans/'],
  },
  {
    path: '/guides/best-water-for-coffee/',
    title: 'The best water for coffee: what the SCA standard actually says',
    short: 'Best water for coffee',
    section: 'guide',
    published: STAGE.bestWaterForCoffee,
    modified: STAGE.bestWaterForCoffee,
    live: STAGE.bestWaterForCoffee,
    blurb: 'The SCA’s published water standard, where distilled water and premium bottled water each miss it, and what to actually use.',
    related: ['/guides/water-hardness-by-state/', '/guides/descale-by-water-hardness/', '/descale-schedule-generator/'],
  },
  {
    path: '/guides/cappuccino-vs-macchiato-vs-latte/',
    title: 'Cappuccino vs. macchiato vs. latte: the actual difference',
    short: 'Cappuccino vs macchiato vs latte',
    section: 'guide',
    published: STAGE.milkDrinkDifference,
    modified: STAGE.milkDrinkDifference,
    live: STAGE.milkDrinkDifference,
    blurb: 'The certified Italian cappuccino measurements, Lavazza’s own macchiato definition, and where latte fits between them.',
    related: ['/guides/coffee-drinks-glossary/', '/guides/what-is-espresso/', '/guides/froth-milk-without-a-frother/'],
  },
  {
    path: '/guides/cafe-au-lait/',
    title: 'Café au lait: what it actually is',
    short: 'Café au lait',
    section: 'guide',
    published: STAGE.cafeAuLaitGlossary,
    modified: STAGE.cafeAuLaitGlossary,
    live: STAGE.cafeAuLaitGlossary,
    blurb: 'Brewed coffee and steamed milk in about equal parts, no espresso and no foam. Merriam-Webster’s definition, NESCAFÉ’s own glossary, and the New Orleans chicory tradition.',
    related: ['/guides/coffee-drinks-glossary/', '/guides/lesser-known-coffee-drinks/', '/guides/cappuccino-vs-macchiato-vs-latte/'],
  },
  {
    path: '/guides/froth-milk-without-a-frother/',
    title: 'How to froth milk without a frother',
    short: 'Froth milk without a frother',
    section: 'guide',
    published: STAGE.frothMilkWithoutFrother,
    modified: STAGE.frothMilkWithoutFrother,
    live: STAGE.frothMilkWithoutFrother,
    author: 'jason',
    blurb: 'The jar-shake, French press pump and whisk methods, named, plus why milk fat percentage (not the tool) is what actually governs whether the foam holds.',
    related: ['/guides/cappuccino-vs-macchiato-vs-latte/', '/guides/what-is-espresso/', '/coffee-ratio-calculator/'],
  },
  {
    path: '/guides/brewing-by-roast-level/',
    title: 'Brewing by roast level: adjusting grind and temperature for light, medium and dark roast',
    short: 'Brewing by roast level',
    section: 'guide',
    published: STAGE.brewingByRoastLevel,
    modified: STAGE.brewingByRoastLevel,
    live: STAGE.brewingByRoastLevel,
    blurb: 'Which way to move grind size and water temperature for light, medium and dark roast, and why.',
    related: ['/grind-size-chart/', '/coffee-ratio-calculator/', '/guides/why-is-my-coffee-sour-or-bitter/'],
  },
  { path: '/how-we-test/', title: 'How we test and where our numbers come from', short: 'How we test', section: 'about', published: D, modified: '2026-12-08' },
  { path: '/about/', title: 'About Finbar Coffee', short: 'About', section: 'about', published: D, modified: D },
  {
    path: '/authors/',
    title: 'Our authors and editors',
    short: 'Authors',
    section: 'about',
    published: STAGE.authors,
    modified: STAGE.authors,
    live: STAGE.authors,
  },
  ...Object.values(AUTHORS).map(
    (a): PageMeta => ({
      path: `/authors/${a.id}/`,
      title: `${a.name}, ${a.role.toLowerCase()}`,
      short: a.name,
      section: 'about',
      published: STAGE.authors,
      modified: STAGE.authors,
      live: STAGE.authors,
    }),
  ),
  // Honest Coffee Guide page-parity pass (2026-12-09, see STRATEGY.md decision log of the same date).
  {
    path: '/bean-weight-to-volume-calculator/',
    title: 'Bean weight to volume calculator',
    short: 'Bean weight to volume',
    section: 'tool',
    published: STAGE.beanWeightToVolume,
    modified: STAGE.beanWeightToVolume,
    live: STAGE.beanWeightToVolume,
    blurb: 'Convert between a weight of whole-bean coffee and the volume it takes up (tablespoons, cups, mL), from bulk-density figures, not a guess.',
    related: ['/coffee-ratio-calculator/', '/cost-per-cup-calculator/', '/guides/whole-bean-to-ground-coffee-ratio/'],
  },
  {
    path: '/burr-finder/',
    title: 'Burr finder: match a burr type and size across our grinder comparison',
    short: 'Burr finder',
    section: 'tool',
    published: STAGE.burrFinderTool,
    modified: STAGE.burrFinderTool,
    live: STAGE.burrFinderTool,
    blurb: 'Filter our grinder comparison by burr type and size to see which models share a burr spec. Doesn’t confirm physical mount compatibility.',
    related: ['/grinders/', '/guides/conical-vs-flat-burrs/', '/guides/what-is-a-burr-grinder/'],
  },
  {
    path: '/guides/what-is-a-burr-grinder/',
    title: 'What is a burr grinder?',
    short: 'What is a burr grinder',
    section: 'guide',
    published: STAGE.whatIsBurrGrinder,
    modified: STAGE.whatIsBurrGrinder,
    live: STAGE.whatIsBurrGrinder,
    author: 'kevin',
    blurb: 'A burr grinder crushes coffee between two surfaces set a fixed distance apart, instead of chopping it with a spinning blade, and that fixed gap is what makes the grind repeatable.',
    related: ['/guides/conical-vs-flat-burrs/', '/guides/stepped-vs-stepless-grinders/', '/guides/burr-grinder-microns-per-step-myth/', '/grinders/'],
  },
  {
    path: '/guides/burr-grinder-microns-per-step-myth/',
    title: 'Why "microns per step" numbers on a grinder spec sheet don’t tell the whole story',
    short: 'Microns-per-step myth',
    section: 'guide',
    published: STAGE.burrMicronMyth,
    modified: STAGE.burrMicronMyth,
    live: STAGE.burrMicronMyth,
    author: 'caitriona',
    blurb: 'A single micron-per-step figure describes one mechanical gap change, not the spread of particle sizes a burr actually produces: sourced to a 2016 Scientific Reports study and Coffee Review’s own lab testing.',
    related: ['/guides/what-is-a-burr-grinder/', '/guides/conical-vs-flat-burrs/', '/how-we-test/'],
  },
  {
    path: '/guides/moka-pot-grind-temperature-tamping/',
    title: 'Moka pot grind size, water temperature, tamping and induction stoves',
    short: 'Moka grind, temp, tamping',
    section: 'guide',
    published: STAGE.mokaGrindTempTamp,
    modified: STAGE.mokaGrindTempTamp,
    live: STAGE.mokaGrindTempTamp,
    author: 'chris',
    blurb: 'Bialetti’s and Alessi’s own instructions: grind coarser than espresso, start with room-temperature water, never tamp, and check before using an aluminium pot on induction.',
    related: ['/guides/how-a-moka-pot-works/', '/guides/moka-pot-sizes/', '/guides/moka-pots-compared/', '/guides/moka-pot-gaskets/', '/guides/best-coffee-for-moka-pot/'],
  },
  {
    path: '/guides/whole-bean-to-ground-coffee-ratio/',
    title: 'Whole bean to ground coffee ratio: how much to grind per cup',
    short: 'Whole bean to ground ratio',
    section: 'guide',
    published: STAGE.wholeBeanToGroundRatio,
    modified: STAGE.wholeBeanToGroundRatio,
    live: STAGE.wholeBeanToGroundRatio,
    author: 'anya',
    blurb: 'Weigh whole beans before you grind, not ground coffee after: grinding changes volume but not weight. Doses by brew method, plus the SCA’s published cupping ratio.',
    related: ['/coffee-ratio-calculator/', '/bean-weight-to-volume-calculator/', '/guides/static-in-grounds/'],
  },
  {
    path: '/guides/why-finland-drinks-the-most-coffee/',
    title: 'Why Finland drinks more coffee than almost anywhere else',
    short: 'Why Finland drinks so much coffee',
    section: 'guide',
    published: STAGE.curiosities1,
    modified: STAGE.curiosities1,
    live: STAGE.curiosities1,
    author: 'finbar',
    blurb: 'About 12 kg of coffee a head a year, and a paid coffee break most Finnish workplaces owe their staff by collective agreement, not by law.',
    related: ['/coffee-statistics/', '/guides/japanese-vending-machine-coffee/', '/guides/is-coffee-a-fruit/'],
  },
  {
    path: '/guides/japanese-vending-machine-coffee/',
    title: 'Why Japan has hot and cold coffee in vending machines',
    short: 'Japanese vending machine coffee',
    section: 'guide',
    published: STAGE.curiosities2,
    modified: STAGE.curiosities2,
    live: STAGE.curiosities2,
    author: 'finbar',
    blurb: 'UCC Ueshima Coffee launched the world’s first canned coffee in 1969, and Japan’s vending machines are built to serve it hot or cold from the same machine.',
    related: ['/guides/coffee-drinks-glossary/', '/guides/is-coffee-a-fruit/', '/guides/why-finland-drinks-the-most-coffee/'],
  },
  {
    path: '/guides/is-coffee-a-fruit/',
    title: 'Is coffee a fruit? What a coffee bean actually is',
    short: 'Is coffee a fruit',
    section: 'guide',
    published: STAGE.curiosities3,
    modified: STAGE.curiosities3,
    live: STAGE.curiosities3,
    author: 'finbar',
    blurb: 'The coffee bean is a seed inside a real fruit, a drupe called a coffee cherry, per Britannica and the Specialty Coffee Association’s own botany guide.',
    related: ['/guides/japanese-vending-machine-coffee/', '/guides/why-finland-drinks-the-most-coffee/', '/coffee-ratio-calculator/'],
  },
  {
    path: '/guides/lesser-known-coffee-drinks/',
    title: 'Lesser-known coffee drinks: café cubano, kaffeost, mazagran, shakerato and more',
    short: 'Lesser-known coffee drinks',
    section: 'guide',
    published: STAGE.coffeeDrinkVariants,
    modified: STAGE.coffeeDrinkVariants,
    live: STAGE.coffeeDrinkVariants,
    author: 'finbar',
    blurb: 'Café cubano, kaffeost, mazagran, shakerato, breve and the red/black/dead eye family, defined from Britannica, Barista Magazine and other named sources, with unsourced variants like the Canadiano left out.',
    related: ['/guides/coffee-drinks-glossary/', '/guides/cafe-au-lait/', '/caffeine-calculator/', '/guides/affogato/'],
  },
  {
    path: '/guides/affogato/',
    title: 'Affogato: what it is and how to make one',
    short: 'Affogato',
    section: 'guide',
    published: STAGE.affogato,
    modified: STAGE.affogato,
    live: STAGE.affogato,
    author: 'finbar',
    blurb: 'A scoop of gelato drowned in hot espresso: the ratio, the variations (affogato corretto included) and why the dessert’s exact origin is still disputed.',
    related: ['/guides/coffee-drinks-glossary/', '/caffeine-calculator/', '/coffee-ratio-calculator/', '/guides/what-is-espresso/'],
  },
  {
    path: '/guides/brew-ratio-maths-without-the-guesswork/',
    title: 'Brew ratio maths without the guesswork',
    short: 'Brew ratio maths',
    section: 'guide',
    published: '2026-12-11',
    modified: '2026-12-11',
    author: 'ali-gohar',
    blurb: 'Turning a brew ratio into a percentage of the water weight, so a recipe scales from one mug to a full pot without changing strength. A guest article.',
    related: ['/guides/coffee-to-water-ratio/', '/coffee-ratio-calculator/', '/moka-pot-ratio-calculator/'],
  },
  {
    path: '/guides/grind-size-is-the-recipe/',
    title: 'Grind size is the recipe: what changing one setting does to the same coffee',
    short: 'Grind size is the recipe',
    section: 'guide',
    published: '2026-12-16',
    modified: '2026-12-16',
    author: 'abdul-raziq',
    blurb: 'Same beans, same dose, same water, three grind settings: why one cup tastes sour, one balanced and one bitter. A guest article.',
    related: ['/grind-size-chart/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/best-coffee-grinders/'],
  },
  {
    path: '/guides/dutch-coffee-at-home/',
    title: 'Dutch coffee at home: slow-drip iced coffee, step by step',
    short: 'Dutch coffee at home',
    section: 'guide',
    published: STAGE.dutchCoffeeAtHome,
    modified: STAGE.dutchCoffeeAtHome,
    live: STAGE.dutchCoffeeAtHome,
    author: 'hemant',
    blurb: "Ice water drips through ground coffee for hours instead of brewing hot. Grind, ratio, drip rate and the mistakes that make it muddy or sour. A guest article.",
    related: ['/guides/iced-coffee-vs-cold-brew/', '/guides/nitro-vs-regular-cold-brew/', '/cold-brew-dilution-calculator/'],
  },
  { path: '/submit/', title: 'Write for us, or send a correction', short: 'Contribute', section: 'about', published: D, modified: D },
  { path: '/privacy/', title: 'Privacy Policy', short: 'Privacy', section: 'legal', published: D, modified: D },
  { path: '/terms/', title: 'Terms of Service', short: 'Terms', section: 'legal', published: D, modified: D },
  { path: '/affiliate-disclosure/', title: 'Affiliate & Amazon Associates Disclosure', short: 'Affiliate disclosure', section: 'legal', published: D, modified: D },
];


/**
 * Per-grinder pages (/grinders/{id}/). Previously staged four at a time (see git history) per the
 * anti-batch-publishing principle elsewhere in this doc. Owner override (2026-12-08, see STRATEGY.md's
 * decision log of the same date): every grinder gets its own linked page immediately — the staged
 * reveal was producing a visibly broken experience (plain, unlinked text for not-yet-live grinders in
 * the comparison table) rather than a growing-site signal. All pages are live as of the date below;
 * GRINDER_ORDER is kept only so a newly-added grinder can still be slotted in a sensible position.
 */
const GRINDER_LIVE_DATE = '2026-12-08';
const GRINDER_ORDER = [
  'niche-zero', 'baratza-encore-esp', 'comandante-c40-mk4', 'df64-gen-2',
  '1zpresso-k-ultra', 'fellow-ode-gen-2', 'breville-smart-grinder-pro', 'baratza-encore',
  'timemore-c3-esp', '1zpresso-j-ultra', 'eureka-mignon-specialita', 'fellow-opus',
  'kingrinder-k6', 'timemore-c2', 'df54-v4', 'baratza-sette-270',
];
type RawGrinder = { id: string; brand?: string; model: string };
const RAW_GRINDERS = grinderData as RawGrinder[];
const orderedIds = [...GRINDER_ORDER.filter((id) => RAW_GRINDERS.some((g) => g.id === id)), ...RAW_GRINDERS.map((g) => g.id).filter((id) => !GRINDER_ORDER.includes(id))];
export const GRINDER_LIVE: Record<string, string> = Object.fromEntries(orderedIds.map((id) => [id, GRINDER_LIVE_DATE]));
const rawName = (g: RawGrinder) => (!g.brand || g.model.toLowerCase().startsWith(g.brand.toLowerCase()) ? g.model : `${g.brand} ${g.model}`);
const GRINDER_PAGES: PageMeta[] = RAW_GRINDERS.map((g) => ({
  path: `/grinders/${g.id}/`,
  title: `${rawName(g)}: grind ranges, burrs and adjustment`,
  short: rawName(g),
  section: 'grinder',
  published: GRINDER_LIVE[g.id],
  modified: GRINDER_LIVE[g.id],
  live: GRINDER_LIVE[g.id],
  blurb: `What our dataset says about the ${rawName(g)}: burrs, adjustment, price and the brew methods its grind ranges reach.`,
  related: ['/grinders/', '/grind-size-chart/', '/grinder-quiz/'],
}));

PAGES.push(...GRINDER_PAGES);

/**
 * Programmatic Grinder × Brew Method pages (/grinders/{id}/{method}/) — see the page template's own
 * header comment in src/pages/grinders/[id]/[method].astro for the full rationale. Registered here
 * only so they get sitemap/related-links/RSS treatment once live; the reaches() check below is a
 * lightweight re-implementation over raw JSON tuples (not lib/grinder-ranges.ts's reaches(), which
 * needs the Zod-validated {min,max} shape from lib/grinders.ts — importing that here would pull
 * astro:assets into a module every page/layout imports, for a registry-only check that doesn't need
 * it). The page template itself uses the validated dataset for its actual content.
 *
 * COMBO_LIVE_DATE: published all at once (2026-12-08), not spread across cron days. David asked to
 * "begin building out things to be pushed when you advise," so this is the advised call, made under
 * the standing Netlify-credit-conservation constraint (2026-12-08 budget note, below): spreading 204
 * pages' discovery across many staged dates needs a rebuild on each of those dates for the gating to
 * flip, which burns a deploy's worth of credits per date for pages that need no further editorial
 * work and have no quality reason to drip-feed. One deploy, all 204 live together, is the cheaper and
 * equally honest option (see STRATEGY.md's decision log, 2026-12-08: "programmatic grinder × brew
 * method pages, published").
 */
const COMBO_LIVE_DATE = '2026-12-08';
type RawGrinderRanges = RawGrinder & { espresso_um: [number, number] | null; filter_um: [number, number] | null; coarse_um: [number, number] | null };
function reachesRaw(g: RawGrinderRanges, m: (typeof BREW_METHODS)[number]): boolean {
  return (['espresso_um', 'filter_um', 'coarse_um'] as const).some((k) => {
    const r = g[k];
    return r != null && r[0] <= m.micron.max && r[1] >= m.micron.min;
  });
}
const methodMidName = (m: (typeof BREW_METHODS)[number]) => {
  const n = m.name.replace(/ \(.*\)/, '');
  return n === 'AeroPress' ? n : n.charAt(0).toLowerCase() + n.slice(1);
};
const COMBO_PAGES: PageMeta[] = (RAW_GRINDERS as RawGrinderRanges[]).flatMap((g) =>
  BREW_METHODS.filter((m) => reachesRaw(g, m)).map(
    (m): PageMeta => ({
      path: `/grinders/${g.id}/${m.id}/`,
      title: `${rawName(g)} for ${methodMidName(m)}: grind setting, ratio and dose`,
      short: `${rawName(g)} × ${m.name}`,
      section: 'grinder',
      published: COMBO_LIVE_DATE,
      modified: COMBO_LIVE_DATE,
      live: COMBO_LIVE_DATE,
      blurb: `Grind setting, ratio and dose starting point for the ${rawName(g)} brewing ${methodMidName(m)}.`,
      related: ['/grinders/', `/grinders/${g.id}/`, '/coffee-ratio-calculator/'],
    }),
  ),
);
PAGES.push(...COMBO_PAGES);

export const PAGE_BY_PATH = Object.fromEntries(PAGES.map((p) => [p.path, p])) as Record<string, PageMeta>;

/** True once a page is meant to be discoverable. Unknown paths (not in the registry) count as live. */
export function isLive(path: string, on: string = BUILD_DATE): boolean {
  const live = PAGE_BY_PATH[path]?.live;
  return !live || live <= on;
}

/** Where an author's credit links to: their profile page once /authors/ is live, the /about/ masthead before. */
export function authorPath(authorId: string): string {
  return isLive('/authors/') ? `/authors/${authorId}/` : `/about/#${authorId}`;
}

/** Registry rows that are discoverable in this build. */
export const LIVE_PAGES = PAGES.filter((p) => isLive(p.path));

/** Pages that credit an author (byline or "Maintained by"): every tool and guide unless set otherwise. */
export function creditedPages(authorId: string): PageMeta[] {
  return LIVE_PAGES.filter(
    (p) => (p.section === 'tool' || (p.section === 'guide' && p.path !== '/guides/')) && (p.author ?? 'finbar') === authorId,
  );
}

/** Article guides, in display order (excludes the /guides/ index and the /recipes/ section). */
export const GUIDE_PAGES = PAGES.filter(
  (p) => p.section === 'guide' && p.path !== '/guides/' && !p.path.startsWith('/recipes/') && isLive(p.path),
);

/** Live recipe pages (excludes the /recipes/ hub itself). */
export const RECIPE_PAGES = PAGES.filter((p) => p.path.startsWith('/recipes/') && p.path !== '/recipes/' && isLive(p.path));

/**
 * Live tool/calculator pages (excludes the /tools/ hub itself and /grinders/, /grind-size-chart/
 * and /coffee-ratio-calculator/, which already have their own permanent link in the site nav).
 * Exists so a new calculator gets a real internal link the moment it goes live, the same way
 * GUIDE_PAGES and RECIPE_PAGES do for guides and recipes -- otherwise a tool page can sit
 * orphaned indefinitely, since nothing else on the site reliably links to a brand-new calculator.
 */
export const TOOL_PAGES = PAGES.filter(
  (p) =>
    p.section === 'tool' &&
    p.path !== '/tools/' &&
    !['/grinders/', '/grind-size-chart/', '/coffee-ratio-calculator/'].includes(p.path) &&
    isLive(p.path),
);

/** Slug used for the page's social image, /og/{slug}.png */
export function ogSlug(path: string): string {
  return path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/\//g, '--');
}

/** Breadcrumb trail for a path, e.g. Home › Guides › Conical vs. flat burrs. */
export function breadcrumbs(path: string): { name: string; path: string }[] {
  if (path === '/') return [];
  const trail = [{ name: 'Home', path: '/' }];
  const parts = path.split('/').filter(Boolean);
  let acc = '/';
  for (const part of parts) {
    acc += `${part}/`;
    const meta = PAGE_BY_PATH[acc];
    if (meta) trail.push({ name: meta.short, path: acc });
  }
  return trail;
}

/** Cornerstone reading list shown on the homepage and /guides/: the chart page plus every guide. */
export const READING_LIST: PageMeta[] = [PAGE_BY_PATH['/grind-size-chart/'], ...GUIDE_PAGES];

/**
 * Where a link to a grinder goes: its own page once live, its row in the /grinders/ table before.
 * With `locale` set, points at that language's own /{es,de,fr}/{molinillos,kaffeemuehlen,moulins}/
 * page instead of the English one -- a translated page must link within its own language, never
 * back to English. Liveness is still checked against the English path, since the English page is
 * what actually ships first; a translated sibling route only exists once the English one does.
 */
export function grinderHref(id: string, on: string = BUILD_DATE, locale?: Locale): string {
  if (!isLive(`/grinders/${id}/`, on)) return locale ? `/${locale}/${GRINDER_HUB_SLUG[locale]}/#${id}` : `/grinders/#${id}`;
  return locale ? `/${locale}/${GRINDER_HUB_SLUG[locale]}/${id}/` : `/grinders/${id}/`;
}

/** A grinder × brew method page (/grinders/{id}/{method}/, or its translated sibling with
 * `locale` set) if it exists and is live, else null. */
export function comboHref(grinderId: string, methodId: string, on: string = BUILD_DATE, locale?: Locale): string | null {
  const path = `/grinders/${grinderId}/${methodId}/`;
  if (!(PAGE_BY_PATH[path] && isLive(path, on))) return null;
  return locale ? `/${locale}/${GRINDER_HUB_SLUG[locale]}/${grinderId}/${methodId}/` : path;
}

/** Every live grinder × brew method path (passed to client components). */
export const LIVE_COMBO_PATHS: string[] = PAGES.filter((p) => /^\/grinders\/[^/]+\/[^/]+\/$/.test(p.path) && isLive(p.path)).map((p) => p.path);

/** Ids of grinders whose own page is live in this build (passed to client components). */
export const LIVE_GRINDER_IDS: string[] = RAW_GRINDERS.map((g) => g.id).filter((id) => isLive(`/grinders/${id}/`));
