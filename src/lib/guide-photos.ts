import type { ImageMetadata } from 'astro';
import type { StockSlot } from './stock';
import bestCoffeeGrindersHero from '../assets/stock/articles/best-coffee-grinders-hero.jpg';
import espressoVsPourOverGrindHero from '../assets/stock/articles/espresso-vs-pour-over-grind-hero.jpg';
import whyIsMyCoffeeSourOrBitterHero from '../assets/stock/articles/why-is-my-coffee-sour-or-bitter-hero.jpg';
import espressoPressureHero from '../assets/stock/articles/espresso-pressure-hero.jpg';
import coffeeToWaterRatioHero from '../assets/stock/articles/coffee-to-water-ratio-hero.jpg';
import conicalVsFlatBurrsHero from '../assets/stock/articles/conical-vs-flat-burrs-hero.jpg';
import handGrinderVsElectricHero from '../assets/stock/articles/hand-grinder-vs-electric-hero.jpg';
import grindSizeChartHero from '../assets/stock/articles/grind-size-chart-hero.jpg';
import caffeineCalculatorHero from '../assets/stock/articles/caffeine-calculator-hero.jpg';
import coffeeRatioCalculatorHero from '../assets/stock/articles/coffee-ratio-calculator-hero.jpg';
import coldBrewDilutionCalculatorHero from '../assets/stock/articles/cold-brew-dilution-calculator-hero.jpg';
import costPerCupCalculatorHero from '../assets/stock/articles/cost-per-cup-calculator-hero.jpg';
import grindersIndexHero from '../assets/stock/articles/grinders-index-hero.jpg';
import howWeTestHero from '../assets/stock/articles/how-we-test-hero.jpg';
import submitHero from '../assets/stock/articles/submit-hero.jpg';
import brewTimerHero from '../assets/stock/articles/brew-timer-hero.jpg';
import grinderQuizHero from '../assets/stock/articles/grinder-quiz-hero.jpg';
import caffeineHalfLifeCalculatorHero from '../assets/stock/articles/caffeine-half-life-calculator-hero.jpg';
import mokaRatioCalculatorHero from '../assets/stock/articles/moka-pot-ratio-calculator-hero.jpg';
import freezingCoffeeHero from '../assets/stock/articles/freezing-coffee-hero.jpg';
import espressoTroubleshooterToolHero from '../assets/stock/articles/espresso-troubleshooter-tool-hero.jpg';
import descaleGeneratorHero from '../assets/stock/articles/descale-generator-hero.jpg';
import coffeeGiftFinderHero from '../assets/stock/articles/coffee-gift-finder-hero.jpg';
import coffeeTastingTermsHero from '../assets/stock/articles/coffee-tasting-terms-hero.jpg';
import whatIsEspressoHero from '../assets/stock/articles/what-is-espresso-hero.jpg';
import coffeeGrinderGiftGuideHero from '../assets/stock/articles/coffee-grinder-gift-guide-hero.jpg';
import howToZeroAGrinderDialHero from '../assets/stock/articles/how-to-zero-a-grinder-dial-hero.jpg';
import brewRatioMathsHero from '../assets/stock/articles/brew-ratio-maths-hero.jpg';
import coffeeEquipmentTermsHero from '../assets/stock/articles/coffee-equipment-terms-hero.jpg';
import steppedVsSteplessGrindersHero from '../assets/stock/articles/stepped-vs-stepless-grinders-hero.jpg';
import singleDoseVsHopperGrindersHero from '../assets/stock/articles/single-dose-vs-hopper-grinders-hero.jpg';
import grindSizeIsTheRecipeHero from '../assets/stock/articles/grind-size-is-the-recipe-hero.jpg';
import waterHardnessByStateHero from '../assets/stock/articles/water-hardness-by-state-hero.jpg';
import extractionYieldCalculatorHero from '../assets/stock/articles/extraction-yield-calculator-hero.jpg';
import lowAcidCoffeeHero from '../assets/stock/articles/low-acid-coffee-hero.jpg';
import affogatoHero from '../assets/stock/articles/affogato-hero.jpg';
import bestCoffeeForMokaPotHero from '../assets/stock/articles/best-coffee-for-moka-pot-hero.jpg';
import frothMilkWithoutAFrotherHero from '../assets/stock/articles/froth-milk-without-a-frother-hero.jpg';
import cafeAuLaitHero from '../assets/stock/articles/cafe-au-lait-hero.jpg';

/**
 * One representative photo per page (by path): every guide and tool page's own dedicated
 * real-photo hero (sourced from Pexels, not AI-generated), keyed by the page's path. Shared by
 * three things that all need the same
 * "one card, one image" lookup: the homepage's guide card grid (src/pages/index.astro), the
 * /guides/ index (src/pages/guides/index.astro), and RelatedLinks.astro's "Where to next" cards.
 *
 * Every page below reuses its own article hero (never another page's) -- the site rule is one
 * image, one place: no stock photo appears under two different guides/articles/cards. GUIDE_PHOTO
 * is a fallback for a page with no dedicated hero of its own -- currently empty: every guide/tool
 * page with a hero has one of its own.
 * Add a GUIDE_HERO entry once a page gets its own hero photo, rather than pointing two pages at
 * the same stock slot.
 */
export const GUIDE_HERO: Record<string, ImageMetadata> = {
  '/guides/best-coffee-grinders/': bestCoffeeGrindersHero,
  '/guides/espresso-vs-pour-over-grind/': espressoVsPourOverGrindHero,
  '/guides/why-is-my-coffee-sour-or-bitter/': whyIsMyCoffeeSourOrBitterHero,
  '/guides/espresso-pressure-why-lower-can-taste-better/': espressoPressureHero,
  '/guides/coffee-to-water-ratio/': coffeeToWaterRatioHero,
  '/guides/conical-vs-flat-burrs/': conicalVsFlatBurrsHero,
  '/guides/hand-grinder-vs-electric/': handGrinderVsElectricHero,
  '/grind-size-chart/': grindSizeChartHero,
  '/caffeine-calculator/': caffeineCalculatorHero,
  '/coffee-ratio-calculator/': coffeeRatioCalculatorHero,
  '/cold-brew-dilution-calculator/': coldBrewDilutionCalculatorHero,
  '/cost-per-cup-calculator/': costPerCupCalculatorHero,
  '/grinders/': grindersIndexHero,
  '/how-we-test/': howWeTestHero,
  '/submit/': submitHero,
  '/brew-timer/': brewTimerHero,
  '/grinder-quiz/': grinderQuizHero,
  '/caffeine-half-life-calculator/': caffeineHalfLifeCalculatorHero,
  '/guides/coffee-tasting-terms/': coffeeTastingTermsHero,
  '/guides/what-is-espresso/': whatIsEspressoHero,
  '/moka-pot-ratio-calculator/': mokaRatioCalculatorHero,
  '/guides/freezing-coffee/': freezingCoffeeHero,
  '/espresso-troubleshooter/': espressoTroubleshooterToolHero,
  '/descale-schedule-generator/': descaleGeneratorHero,
  '/coffee-gift-finder/': coffeeGiftFinderHero,
  '/guides/coffee-grinder-gift-guide/': coffeeGrinderGiftGuideHero,
  '/guides/how-to-zero-a-grinder-dial/': howToZeroAGrinderDialHero,
  '/guides/brew-ratio-maths-without-the-guesswork/': brewRatioMathsHero,
  '/guides/grind-size-is-the-recipe/': grindSizeIsTheRecipeHero,
  '/guides/coffee-equipment-terms/': coffeeEquipmentTermsHero,
  '/guides/stepped-vs-stepless-grinders/': steppedVsSteplessGrindersHero,
  '/guides/single-dose-vs-hopper-grinders/': singleDoseVsHopperGrindersHero,
  '/guides/water-hardness-by-state/': waterHardnessByStateHero,
  '/extraction-yield-calculator/': extractionYieldCalculatorHero,
  '/guides/low-acid-coffee/': lowAcidCoffeeHero,
  '/guides/affogato/': affogatoHero,
  '/guides/best-coffee-for-moka-pot/': bestCoffeeForMokaPotHero,
  '/guides/froth-milk-without-a-frother/': frothMilkWithoutAFrotherHero,
  '/guides/cafe-au-lait/': cafeAuLaitHero,
};

/** Fallback for a page with no hero of its own -- see the comment on GUIDE_HERO above. */
export const GUIDE_PHOTO: Record<string, StockSlot> = {};
