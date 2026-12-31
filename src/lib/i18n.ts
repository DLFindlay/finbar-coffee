/**
 * Language-variant infrastructure (docs/STRATEGY.md → "Full Language Variants (es/de/fr)").
 *
 * This is deliberately separate from src/lib/regions.ts. Regions swap *only* the outbound affiliate
 * link (same English words, different store) and were built on the premise that the page content
 * never forks — see STRATEGY.md's "International/Locale Page Variants" section, point 5, which says
 * a real hreflang fork is only for the case where "the *words* differ." A translated page is exactly
 * that case: the prose itself is different, so it gets its own URL, its own <html lang>, and real
 * hreflang, not a client-side link swap.
 *
 * Rollout is incremental, page by page (406 of ~410 pages are not translated yet — see STRATEGY.md's
 * dated log for the current backlog). TRANSLATIONS below is the single source of truth for which
 * pages exist in which language: Base.astro reads it to emit hreflang only for siblings that actually
 * exist (never a tag pointing at a 404), and LanguageSwitcher.astro reads the same map to decide what
 * to show in the picker.
 */

import rawGrinderData from '../../data/grinders.json';
import { BREW_METHODS } from './brew-methods';


export const LOCALES = ['es', 'de', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * The translated hub-folder segment for the /grinders/ family, used by the locale-prefixed
 * dynamic routes (src/pages/{es,de,fr}/{molinillos,kaffeemuehlen,moulins}/[id].astro and
 * [id]/[method].astro) and by grinderHref()/comboHref() in src/lib/pages.ts to build a translated
 * page's own cross-links. A genuinely translated segment, not "grinders" under a locale prefix --
 * same reasoning as every other entry in TRANSLATIONS below.
 */
export const GRINDER_HUB_SLUG: Record<Locale, string> = {
  es: 'molinillos',
  de: 'kaffeemuehlen',
  fr: 'moulins',
};
/** English is the default/canonical locale and is never path-prefixed. */
export const DEFAULT_LOCALE = 'en' as const;
export type AnyLocale = Locale | typeof DEFAULT_LOCALE;

export const LOCALE_META: Record<Locale, { label: string; nativeLabel: string; ogLocale: string; dateLocale: string }> = {
  es: { label: 'Spanish', nativeLabel: 'Español', ogLocale: 'es_ES', dateLocale: 'es-ES' },
  de: { label: 'German', nativeLabel: 'Deutsch', ogLocale: 'de_DE', dateLocale: 'de-DE' },
  fr: { label: 'French', nativeLabel: 'Français', ogLocale: 'fr_FR', dateLocale: 'fr-FR' },
};

/**
 * English canonical path → the translated path for each locale that has one. A missing locale key
 * for a given English path means that page has not been translated yet — every reader of this map
 * (hreflang generation, the language switcher, the /{locale}/ index pages) must treat absence as
 * "not translated," never assume every English page has an es/de/fr sibling.
 *
 * Add one entry per page as it is translated. Keep the translated path itself genuinely localized
 * (a translated slug, not the English slug under a locale prefix) — "/es/coffee-ratio-calculator/"
 * reads as untranslated to a Spanish visitor and to Google; "/es/calculadora-de-ratio-de-cafe/" does
 * the keyword-targeting work a real localized URL should do.
 */
export const TRANSLATIONS: Record<string, Partial<Record<Locale, string>>> = {
  '/': { es: '/es/', de: '/de/', fr: '/fr/' },
  '/brew-recipe-finder/': {
    es: '/es/buscador-de-recetas-de-cafe/',
    de: '/de/kaffee-rezept-finder/',
    fr: '/fr/chercheur-de-recettes-de-cafe/',
  },
  '/coffee-ratio-calculator/': {
    es: '/es/calculadora-de-ratio-de-cafe/',
    de: '/de/kaffee-wasser-verhaeltnis-rechner/',
    fr: '/fr/calculateur-ratio-cafe-eau/',
  },
  '/guides/coffee-to-water-ratio/': {
    es: '/es/guias/ratio-cafe-agua/',
    de: '/de/anleitungen/kaffee-wasser-verhaeltnis/',
    fr: '/fr/guides/ratio-cafe-eau/',
  },
  '/cost-per-cup-calculator/': {
    es: '/es/calculadora-de-coste-por-taza/',
    de: '/de/kaffeekosten-pro-tasse-rechner/',
    fr: '/fr/calculateur-cout-par-tasse/',
  },
  '/bean-weight-to-volume-calculator/': {
    es: '/es/calculadora-de-peso-a-volumen-de-cafe/',
    de: '/de/kaffee-gewicht-zu-volumen-rechner/',
    fr: '/fr/calculateur-poids-vers-volume-cafe/',
  },
  '/moka-pot-ratio-calculator/': {
    es: '/es/calculadora-de-ratio-de-cafetera-moka/',
    de: '/de/kaffeekanne-moka-verhaeltnis-rechner/',
    fr: '/fr/calculateur-ratio-cafetiere-moka/',
  },
  '/cold-brew-dilution-calculator/': {
    es: '/es/calculadora-de-dilucion-de-cold-brew/',
    de: '/de/cold-brew-konzentrat-verduennungsrechner/',
    fr: '/fr/calculateur-dilution-cold-brew/',
  },
  '/caffeine-calculator/': {
    es: '/es/calculadora-de-cafeina/',
    de: '/de/koffeinrechner/',
    fr: '/fr/calculateur-cafeine/',
  },
  '/caffeine-curfew-calculator/': {
    es: '/es/calculadora-hora-limite-cafeina/',
    de: '/de/koffein-sperrstunden-rechner/',
    fr: '/fr/calculateur-heure-limite-cafeine/',
  },
  '/caffeine-half-life-calculator/': {
    es: '/es/calculadora-vida-media-cafeina/',
    de: '/de/koffein-halbwertszeit-rechner/',
    fr: '/fr/calculateur-demi-vie-cafeine/',
  },
  '/grind-size-chart/': {
    es: '/es/tabla-de-tamano-de-molienda/',
    de: '/de/mahlgrad-tabelle/',
    fr: '/fr/tableau-taille-mouture/',
  },
  '/extraction-yield-calculator/': {
    es: '/es/calculadora-rendimiento-extraccion/',
    de: '/de/extraktionsausbeute-rechner/',
    fr: '/fr/calculateur-rendement-extraction/',
  },
  '/espresso-troubleshooter/': {
    es: '/es/solucionador-de-problemas-de-espresso/',
    de: '/de/espresso-problemloeser/',
    fr: '/fr/depanneur-espresso/',
  },
  '/descale-schedule-generator/': {
    es: '/es/generador-de-calendario-de-descalcificacion/',
    de: '/de/entkalkungskalender-generator/',
    fr: '/fr/generateur-calendrier-detartrage/',
  },
  '/burr-finder/': {
    es: '/es/buscador-de-muelas/',
    de: '/de/mahlwerk-finder/',
    fr: '/fr/chercheur-de-meules/',
  },
  '/coffee-gift-finder/': {
    es: '/es/buscador-de-regalos-de-cafe/',
    de: '/de/kaffee-geschenkefinder/',
    fr: '/fr/chercheur-de-cadeaux-cafe/',
  },
  '/grinder-quiz/': {
    es: '/es/test-de-molinillo/',
    de: '/de/muehlen-quiz/',
    fr: '/fr/quiz-moulin/',
  },
  '/how-we-test/': {
    es: '/es/como-probamos/',
    de: '/de/wie-wir-testen/',
    fr: '/fr/comment-nous-testons/',
  },
  '/guides/dial-in-espresso/': {
    es: '/es/ajustar-el-espresso/',
    de: '/de/espresso-einstellen/',
    fr: '/fr/regler-son-espresso/',
  },
  '/guides/coffee-extraction-terms/': {
    es: '/es/terminos-de-extraccion-del-cafe/',
    de: '/de/begriffe-der-kaffeeextraktion/',
    fr: '/fr/termes-extraction-cafe/',
  },
  '/guides/espresso-troubleshooting/': {
    es: '/es/resolucion-de-problemas-de-espresso/',
    de: '/de/espresso-fehlerbehebung/',
    fr: '/fr/depannage-espresso/',
  },
  '/guides/static-in-grounds/': {
    es: '/es/estatica-en-el-cafe-molido/',
    de: '/de/statik-im-kaffeemehl/',
    fr: '/fr/electricite-statique-mouture/',
  },
  '/guides/pour-over-troubleshooting/': {
    es: '/es/resolucion-de-problemas-pour-over/',
    de: '/de/pour-over-fehlerbehebung/',
    fr: '/fr/depannage-pour-over/',
  },
  '/guides/burr-replacement-timing/': {
    es: '/es/cuando-reemplazar-las-muelas/',
    de: '/de/wann-mahlscheiben-wechseln/',
    fr: '/fr/quand-remplacer-les-meules/',
  },
  '/guides/what-is-a-burr-grinder/': {
    es: '/es/que-es-un-molinillo-de-muelas/',
    de: '/de/was-ist-eine-mahlwerkmuehle/',
    fr: '/fr/quest-ce-quun-moulin-a-meules/',
  },
  '/guides/conical-vs-flat-burrs/': {
    es: '/es/muelas-conicas-frente-a-planas/',
    de: '/de/kegel-vs-scheibenmahlwerke/',
    fr: '/fr/meules-coniques-contre-plates/',
  },
  '/guides/stepped-vs-stepless-grinders/': {
    es: '/es/molinillos-de-ajuste-escalonado-frente-a-continuo/',
    de: '/de/gestufte-vs-stufenlose-muehlen/',
    fr: '/fr/moulins-a-reglage-etage-contre-continu/',
  },
  '/guides/burr-grinder-microns-per-step-myth/': {
    es: '/es/por-que-las-cifras-de-micras-por-paso-suelen-estar-equivocadas/',
    de: '/de/warum-mikrometer-pro-stufe-angaben-meist-falsch-sind/',
    fr: '/fr/pourquoi-les-chiffres-de-microns-par-cran-sont-generalement-faux/',
  },
  '/guides/single-dose-vs-hopper-grinders/': {
    es: '/es/molinillos-de-dosis-unica-frente-a-los-de-tolva/',
    de: '/de/single-dose-vs-trichtermuehlen/',
    fr: '/fr/moulins-a-dose-unique-contre-moulins-a-tremie/',
  },
  '/guides/descale-by-water-hardness/': {
    es: '/es/con-que-frecuencia-descalcificar-segun-la-dureza-del-agua/',
    de: '/de/wie-oft-entkalken-je-nach-wasserhaerte/',
    fr: '/fr/a-quelle-frequence-detartrer-selon-la-durete-de-leau/',
  },
  '/guides/water-hardness-by-state/': {
    es: '/es/dureza-del-agua-por-estado-de-ee-uu/',
    de: '/de/wasserhaerte-nach-us-bundesstaat/',
    fr: '/fr/durete-de-leau-par-etat-americain/',
  },
  '/guides/coffee-tasting-terms/': {
    es: '/es/terminos-de-cata-de-cafe/',
    de: '/de/kaffee-verkostungsbegriffe/',
    fr: '/fr/termes-de-degustation-du-cafe/',
  },
  '/guides/espresso-vs-pour-over-grind/': {
    es: '/es/espresso-vs-cafetera-goteo-molienda/',
    de: '/de/espresso-vs-filterkaffee-mahlgrad/',
    fr: '/fr/espresso-contre-filtre-mouture/',
  },
  '/guides/best-coffee-grinders/': {
    es: '/es/mejores-molinillos-de-cafe/',
    de: '/de/beste-kaffeemuehlen/',
    fr: '/fr/meilleurs-moulins-a-cafe/',
  },
  '/guides/how-to-zero-a-grinder-dial/': {
    es: '/es/como-poner-a-cero-el-dial-de-un-molinillo/',
    de: '/de/wie-man-das-zifferblatt-einer-kaffeemuehle-nullt/',
    fr: '/fr/comment-mettre-a-zero-le-cadran-dun-moulin/',
  },
  '/guides/nitro-vs-regular-cold-brew/': {
    es: '/es/cold-brew-nitro-frente-a-cold-brew-normal/',
    de: '/de/nitro-vs-normaler-cold-brew/',
    fr: '/fr/cold-brew-nitro-contre-cold-brew-classique/',
  },
  '/guides/ristretto-vs-lungo-vs-espresso/': {
    es: '/es/ristretto-frente-a-lungo-frente-a-espresso/',
    de: '/de/ristretto-vs-lungo-vs-espresso/',
    fr: '/fr/ristretto-contre-lungo-contre-espresso/',
  },
  '/guides/hand-grinder-vs-electric/': {
    es: '/es/molinillo-manual-frente-a-electrico/',
    de: '/de/handmuehle-vs-elektrisch/',
    fr: '/fr/moulin-manuel-contre-electrique/',
  },
  '/guides/why-is-my-coffee-sour-or-bitter/': {
    es: '/es/por-que-mi-cafe-esta-acido-o-amargo/',
    de: '/de/warum-ist-mein-kaffee-sauer-oder-bitter/',
    fr: '/fr/pourquoi-mon-cafe-est-il-acide-ou-amer/',
  },
  '/guides/espresso-pressure-why-lower-can-taste-better/': {
    es: '/es/presion-del-espresso-por-que-menos-puede-saber-mejor/',
    de: '/de/espressodruck-warum-weniger-besser-schmecken-kann/',
    fr: '/fr/pression-espresso-pourquoi-moins-peut-mieux-gouter/',
  },
  '/guides/brew-ratio-maths-without-the-guesswork/': {
    es: '/es/matematicas-de-la-proporcion-de-preparacion-sin-adivinar/',
    de: '/de/brauverhaeltnis-mathe-ohne-raten/',
    fr: '/fr/calcul-du-ratio-dinfusion-sans-deviner/',
  },
  '/guides/grind-size-is-the-recipe/': {
    es: '/es/el-tamano-de-molienda-es-la-receta/',
    de: '/de/der-mahlgrad-ist-das-rezept/',
    fr: '/fr/la-mouture-cest-la-recette/',
  },
  '/guides/is-coffee-a-fruit/': {
    es: '/es/es-el-cafe-una-fruta/',
    de: '/de/ist-kaffee-eine-frucht/',
    fr: '/fr/le-cafe-est-il-un-fruit/',
  },
  '/guides/moka-pot-sizes/': {
    es: '/es/tamanos-de-la-cafetera-moka/',
    de: '/de/mokakanne-groessen/',
    fr: '/fr/tailles-de-cafetiere-italienne/',
  },
  '/guides/moka-pots-compared/': {
    es: '/es/cafeteras-moka-comparadas/',
    de: '/de/mokakannen-im-vergleich/',
    fr: '/fr/cafetieres-italiennes-comparees/',
  },
  '/guides/moka-pot-gaskets/': {
    es: '/es/juntas-de-cafetera-moka/',
    de: '/de/mokakanne-dichtungen/',
    fr: '/fr/joints-de-cafetiere-italienne/',
  },
  '/guides/how-a-moka-pot-works/': {
    es: '/es/como-funciona-una-cafetera-moka/',
    de: '/de/wie-eine-mokakanne-funktioniert/',
    fr: '/fr/comment-fonctionne-une-cafetiere-italienne/',
  },
  '/guides/coffee-equipment-terms/': {
    es: '/es/terminos-de-equipo-de-cafe/',
    de: '/de/kaffeeausruestung-begriffe/',
    fr: '/fr/termes-du-materiel-a-cafe/',
  },
  '/guides/whole-bean-to-ground-coffee-ratio/': {
    es: '/es/ratio-de-cafe-en-grano-a-molido/',
    de: '/de/kaffeebohnen-zu-mahlgut-verhaeltnis/',
    fr: '/fr/ratio-grains-entiers-vers-cafe-moulu/',
  },
  '/guides/why-finland-drinks-the-most-coffee/': {
    es: '/es/por-que-finlandia-bebe-mas-cafe/',
    de: '/de/warum-finnland-am-meisten-kaffee-trinkt/',
    fr: '/fr/pourquoi-la-finlande-boit-le-plus-de-cafe/',
  },
  '/guides/japanese-vending-machine-coffee/': {
    es: '/es/cafe-en-maquinas-expendedoras-japonesas/',
    de: '/de/kaffee-aus-japanischen-verkaufsautomaten/',
    fr: '/fr/cafe-dans-les-distributeurs-automatiques-japonais/',
  },
  '/guides/lesser-known-coffee-drinks/': {
    es: '/es/bebidas-de-cafe-poco-conocidas/',
    de: '/de/wenig-bekannte-kaffeegetraenke/',
    fr: '/fr/boissons-au-cafe-peu-connues/',
  },
  '/guides/moka-pot-grind-temperature-tamping/': {
    es: '/es/molienda-temperatura-y-prensado-en-cafetera-moka/',
    de: '/de/mokakanne-mahlgrad-temperatur-und-anpressen/',
    fr: '/fr/mouture-temperature-et-tassage-cafetiere-italienne/',
  },
  '/guides/affogato/': {
    es: '/es/affogato/',
    de: '/de/affogato/',
    fr: '/fr/affogato/',
  },
  '/guides/best-coffee-for-moka-pot/': {
    es: '/es/mejor-cafe-para-cafetera-moka/',
    de: '/de/bester-kaffee-fuer-die-mokakanne/',
    fr: '/fr/meilleur-cafe-pour-cafetiere-italienne/',
  },
  '/guides/low-acid-coffee/': {
    es: '/es/cafe-bajo-en-acidez/',
    de: '/de/saeurearmer-kaffee/',
    fr: '/fr/cafe-faible-en-acidite/',
  },
  '/guides/froth-milk-without-a-frother/': {
    es: '/es/espumar-leche-sin-espumador/',
    de: '/de/milch-ohne-aufschaeumer-aufschaeumen/',
    fr: '/fr/faire-mousser-le-lait-sans-mousseur/',
  },
  '/guides/americano-vs-long-black-vs-red-eye/': {
    es: '/es/americano-vs-long-black-vs-red-eye/',
    de: '/de/americano-vs-long-black-vs-red-eye/',
    fr: '/fr/americano-vs-long-black-vs-red-eye/',
  },
  '/guides/best-way-to-store-coffee-beans/': {
    es: '/es/mejor-forma-de-guardar-el-cafe-en-grano/',
    de: '/de/beste-art-kaffeebohnen-zu-lagern/',
    fr: '/fr/meilleure-facon-de-conserver-les-grains-de-cafe/',
  },
  '/guides/french-press-troubleshooting/': {
    es: '/es/solucion-de-problemas-de-la-prensa-francesa/',
    de: '/de/french-press-fehlerbehebung/',
    fr: '/fr/depannage-de-la-cafetiere-a-piston/',
  },
  '/guides/how-often-to-clean-a-coffee-grinder/': {
    es: '/es/con-que-frecuencia-limpiar-un-molinillo-de-cafe/',
    de: '/de/wie-oft-eine-kaffeemuehle-reinigen/',
    fr: '/fr/a-quelle-frequence-nettoyer-un-moulin-a-cafe/',
  },
};

/**
 * The /grinders/ family's per-grinder and per-grinder-per-brew-method pages (/grinders/ Phase 2,
 * routing slice): 32 per-grinder pages plus every reached grinder x brew-method combo, x3
 * locales, registered here by computation rather than by hand (the 1:1 naming convention --
 * commercial grinder ids and brew-method ids are never translated, only the hub-folder segment
 * and the surrounding prose are -- makes every path mechanically derivable from
 * GRINDER_HUB_SLUG). Reads data/grinders.json directly, not src/lib/grinders.ts, because that
 * module imports `astro:assets` (for its grinder-icon images), which only resolves inside Astro's
 * own build; src/lib/pages.ts has the same constraint and does the same thing for the same
 * reason. Can't import src/lib/pages.ts here either: it imports GRINDER_HUB_SLUG from this file,
 * so importing back would be a cycle.
 */
type RawGrinderId = { id: string };
type RawGrinderRanges = RawGrinderId & { espresso_um: [number, number] | null; filter_um: [number, number] | null; coarse_um: [number, number] | null };
const rawGrinders = (rawGrinderData as RawGrinderId[]) as RawGrinderRanges[];
function reachesRaw(g: RawGrinderRanges, m: (typeof BREW_METHODS)[number]): boolean {
  return (['espresso_um', 'filter_um', 'coarse_um'] as const).some((k) => {
    const r = g[k];
    return r != null && r[0] <= m.micron.max && r[1] >= m.micron.min;
  });
}

TRANSLATIONS['/grinders/'] = {
  es: `/es/${GRINDER_HUB_SLUG.es}/`,
  de: `/de/${GRINDER_HUB_SLUG.de}/`,
  fr: `/fr/${GRINDER_HUB_SLUG.fr}/`,
};

for (const g of rawGrinders) {
  TRANSLATIONS[`/grinders/${g.id}/`] = {
    es: `/es/${GRINDER_HUB_SLUG.es}/${g.id}/`,
    de: `/de/${GRINDER_HUB_SLUG.de}/${g.id}/`,
    fr: `/fr/${GRINDER_HUB_SLUG.fr}/${g.id}/`,
  };
  for (const m of BREW_METHODS) {
    if (!reachesRaw(g, m)) continue;
    TRANSLATIONS[`/grinders/${g.id}/${m.id}/`] = {
      es: `/es/${GRINDER_HUB_SLUG.es}/${g.id}/${m.id}/`,
      de: `/de/${GRINDER_HUB_SLUG.de}/${g.id}/${m.id}/`,
      fr: `/fr/${GRINDER_HUB_SLUG.fr}/${g.id}/${m.id}/`,
    };
  }
}

/** The locale siblings of an English canonical path (empty object if none translated yet). */
export function translationsFor(enPath: string): Partial<Record<Locale, string>> {
  return TRANSLATIONS[enPath] ?? {};
}

/** Walks a translated path back to its English canonical path. Undefined for an unregistered path. */
export function enPathFor(localePath: string): string | undefined {
  for (const [en, locales] of Object.entries(TRANSLATIONS)) {
    if (Object.values(locales).includes(localePath)) return en;
  }
  return undefined;
}

/** Every locale that has this English page translated, each paired with its path. For hreflang/switcher loops. */
export function availableLocales(enPath: string): { locale: Locale; path: string }[] {
  const t = translationsFor(enPath);
  return LOCALES.filter((l) => t[l]).map((l) => ({ locale: l, path: t[l]! }));
}
