/**
 * Per-locale overrides for grinder-match.ts: the quiz's own option labels (METHODS/BUDGETS/KINDS/
 * PRIORITIES) plus the building blocks scoreGrinder() uses to assemble each "reason" sentence shown
 * under a matched grinder. Kept separate from grinder-match.ts itself (a pure, Astro-free scoring
 * module that ships without a locale by default, English, so its existing unit tests are untouched)
 * and imported by it only to build localized sentences when a locale is passed in.
 */
import type { Locale } from './i18n.ts';
import type { Method, Budget, Kind, Priority } from './grinder-match.ts';

export const METHOD_I18N: Record<Locale, Record<Method, { label: string; short: string }>> = {
  es: {
    espresso: { label: 'Espresso', short: 'espresso' },
    'pour-over': { label: 'Pour-over (V60, Kalita, Chemex)', short: 'pour-over' },
    aeropress: { label: 'AeroPress', short: 'aeropress' },
    drip: { label: 'Cafetera de goteo', short: 'goteo' },
    'french-press': { label: 'Prensa francesa', short: 'prensa francesa' },
    'moka-pot': { label: 'Cafetera moka', short: 'moka' },
    'cold-brew': { label: 'Cold brew', short: 'cold brew' },
  },
  de: {
    espresso: { label: 'Espresso', short: 'Espresso' },
    'pour-over': { label: 'Pour-over (V60, Kalita, Chemex)', short: 'Pour-over' },
    aeropress: { label: 'AeroPress', short: 'AeroPress' },
    drip: { label: 'Filterkaffeemaschine', short: 'Filterkaffee' },
    'french-press': { label: 'French Press', short: 'French Press' },
    'moka-pot': { label: 'Mokakanne', short: 'Moka' },
    'cold-brew': { label: 'Cold Brew', short: 'Cold Brew' },
  },
  fr: {
    espresso: { label: 'Espresso', short: 'espresso' },
    'pour-over': { label: 'Pour-over (V60, Kalita, Chemex)', short: 'pour-over' },
    aeropress: { label: 'AeroPress', short: 'aeropress' },
    drip: { label: 'Cafetière filtre', short: 'filtre' },
    'french-press': { label: 'Cafetière à piston', short: 'cafetière à piston' },
    'moka-pot': { label: 'Cafetière moka', short: 'moka' },
    'cold-brew': { label: 'Cold brew', short: 'cold brew' },
  },
};

export const BUDGET_MATCH_I18N: Record<Locale, Record<Budget, string>> = {
  es: {
    'under-100': 'Menos de 100 $',
    '100-250': 'Hasta 250 $',
    '250-500': 'Hasta 500 $',
    '500-1000': 'Hasta 1.000 $',
    any: 'Sin límite',
  },
  de: {
    'under-100': 'Unter 100 $',
    '100-250': 'Bis zu 250 $',
    '250-500': 'Bis zu 500 $',
    '500-1000': 'Bis zu 1.000 $',
    any: 'Kein Limit',
  },
  fr: {
    'under-100': 'Moins de 100 $',
    '100-250': "Jusqu'à 250 $",
    '250-500': "Jusqu'à 500 $",
    '500-1000': "Jusqu'à 1 000 $",
    any: 'Pas de limite',
  },
};

export const KIND_I18N: Record<Locale, Record<Kind, string>> = {
  es: { hand: 'Manual', electric: 'Eléctrico', either: 'Cualquiera' },
  de: { hand: 'Handmühle', electric: 'Elektrisch', either: 'Beide' },
  fr: { hand: 'Manuel', electric: 'Électrique', either: "L'un ou l'autre" },
};

export const PRIORITY_I18N: Record<Locale, Record<Priority, { label: string; hint: string }>> = {
  es: {
    value: { label: 'Mejor relación calidad-precio', hint: 'Gastar lo mínimo que tenga sentido' },
    consistency: { label: 'Calidad de molienda', hint: 'Partículas uniformes y ajuste fino' },
    workflow: { label: 'Rapidez y facilidad', hint: 'Rápido de usar cada mañana' },
  },
  de: {
    value: { label: 'Bestes Preis-Leistungs-Verhältnis', hint: 'So wenig wie sinnvoll ausgeben' },
    consistency: { label: 'Mahlqualität', hint: 'Gleichmäßige Partikel und Feineinstellung' },
    workflow: { label: 'Schnelligkeit und Einfachheit', hint: 'Jeden Morgen schnell zu benutzen' },
  },
  fr: {
    value: { label: 'Meilleur rapport qualité-prix', hint: 'Dépenser le minimum raisonnable' },
    consistency: { label: 'Qualité de mouture', hint: 'Particules homogènes et réglage fin' },
    workflow: { label: 'Rapidité et simplicité', hint: 'Rapide à utiliser chaque matin' },
  },
};

export interface GrinderMatchReasonStrings {
  /** Joins a list of method names, e.g. "a, b and c". */
  and: string;
  recommendedFor: (list: string) => string;
  capableFor: (list: string) => string;
  flatBurrs: (size: number) => string;
  conicalBurrs: (size: number) => string;
  stepless: string;
  fineAdjustment: (microns: number) => string;
  singleDoseElectric: string;
  hopperElectric: string;
  priceChecked: (price: string, date: string) => string;
}

export const GRINDER_MATCH_REASON_STRINGS: Record<Locale, GrinderMatchReasonStrings> = {
  es: {
    and: 'y',
    recommendedFor: (list) => `Recomendado en nuestro conjunto de datos para ${list}.`,
    capableFor: (list) => `Tiene un rango de molienda publicado para ${list}, aunque no es un especialista.`,
    flatBurrs: (size) => `Muelas planas de ${size} mm.`,
    conicalBurrs: (size) => `Muelas cónicas de ${size} mm.`,
    stepless: 'Ajuste sin escalones, así que puedes hacer los pequeños cambios que necesita el espresso.',
    fineAdjustment: (microns) => `Ajuste fino: unas ${microns} micras por paso.`,
    singleDoseElectric: 'Eléctrico de dosis única: pesa los granos, pulsa el botón.',
    hopperElectric: 'Eléctrico con tolva: no hay que pesar cada mañana.',
    priceChecked: (price, date) => `Unos ${price} (precio comprobado el ${date}).`,
  },
  de: {
    and: 'und',
    recommendedFor: (list) => `Empfohlen in unserem Datensatz für ${list}.`,
    capableFor: (list) => `Hat einen veröffentlichten Mahlbereich für ${list}, ist aber kein Spezialist dafür.`,
    flatBurrs: (size) => `${size} mm Scheibenmahlwerk.`,
    conicalBurrs: (size) => `${size} mm Kegelmahlwerk.`,
    stepless: 'Stufenlose Einstellung, damit du die winzigen Änderungen machen kannst, die Espresso braucht.',
    fineAdjustment: (microns) => `Feine Einstellung: etwa ${microns} Mikrometer pro Stufe.`,
    singleDoseElectric: 'Elektrisch mit Single-Dose: Bohnen wiegen, Knopf drücken.',
    hopperElectric: 'Elektrisch mit Bohnenbehälter: kein Wiegen jeden Morgen.',
    priceChecked: (price, date) => `Etwa ${price} (Preis geprüft am ${date}).`,
  },
  fr: {
    and: 'et',
    recommendedFor: (list) => `Recommandé dans notre base de données pour ${list}.`,
    capableFor: (list) => `A une plage de mouture publiée pour ${list}, sans en être spécialiste.`,
    flatBurrs: (size) => `Meules plates de ${size} mm.`,
    conicalBurrs: (size) => `Meules coniques de ${size} mm.`,
    stepless: "Réglage sans crans, pour faire les petits ajustements que demande l'espresso.",
    fineAdjustment: (microns) => `Réglage fin : environ ${microns} microns par cran.`,
    singleDoseElectric: 'Électrique à dose unique : pesez les grains, appuyez sur le bouton.',
    hopperElectric: 'Électrique à trémie : pas besoin de peser chaque matin.',
    priceChecked: (price, date) => `Environ ${price} (prix vérifié le ${date}).`,
  },
};

export const DATE_LOCALE_MATCH: Record<Locale, string> = { es: 'es-ES', de: 'de-DE', fr: 'fr-FR' };

export function listJoin(items: string[], and: string): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`;
}
