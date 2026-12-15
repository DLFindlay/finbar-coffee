/**
 * Per-locale overrides for caffeine.ts's drink data (name, group, basis sentence, espresso size
 * labels) and the two dynamic "note" sentences that bake in numbers from brew-methods.ts. The
 * canonical mg/ml figures stay in caffeine.ts; only these display strings differ by language. A
 * drink id missing from a locale's map falls back to the English string, so a newly added drink
 * never breaks a translated page.
 */
import type { Locale } from './i18n';
import type { DrinkSize } from './caffeine';

export interface CaffeineDrinkText {
  name: string;
  basis: string;
}

export const CAFFEINE_DRINK_I18N: Record<Locale, Record<string, CaffeineDrinkText>> = {
  es: {
    brewed: { name: 'Café de filtro (taza)', basis: '96 mg por cada 8 fl oz (237 ml) de café de filtro' },
    drip: { name: 'Cafetera de goteo', basis: '96 mg por cada 8 fl oz (237 ml) de café de filtro' },
    'pour-over': { name: 'Café de vertido', basis: '96 mg por cada 8 fl oz (237 ml) de café de filtro' },
    'french-press': { name: 'Prensa francesa', basis: '96 mg por cada 8 fl oz (237 ml) de café de filtro' },
    aeropress: { name: 'AeroPress', basis: '96 mg por cada 8 fl oz (237 ml) de café de filtro' },
    espresso: { name: 'Espresso', basis: '63 mg por cada 1 fl oz (30 ml) de shot' },
    instant: { name: 'Café instantáneo', basis: '62 mg por cada 8 fl oz (237 ml)' },
    decaf: { name: 'Café de filtro descafeinado', basis: '2–15 mg por cada 8 fl oz; contamos la cifra más alta, 15 mg' },
    'black-tea': { name: 'Té negro, infusionado', basis: '48 mg por cada 8 fl oz (237 ml)' },
    'green-tea': { name: 'Té verde, infusionado', basis: '29 mg por cada 8 fl oz (237 ml)' },
    cola: { name: 'Cola', basis: '33 mg por cada 8 fl oz (237 ml)' },
    energy: { name: 'Bebida energética', basis: '79 mg por cada 8 fl oz (237 ml); varía mucho según la marca, así que revisa la lata' },
  },
  de: {
    brewed: { name: 'Filterkaffee (Tasse)', basis: '96 mg pro 8 fl oz (237 ml) Filterkaffee' },
    drip: { name: 'Filterkaffeemaschine', basis: '96 mg pro 8 fl oz (237 ml) Filterkaffee' },
    'pour-over': { name: 'Handaufguss', basis: '96 mg pro 8 fl oz (237 ml) Filterkaffee' },
    'french-press': { name: 'French Press', basis: '96 mg pro 8 fl oz (237 ml) Filterkaffee' },
    aeropress: { name: 'AeroPress', basis: '96 mg pro 8 fl oz (237 ml) Filterkaffee' },
    espresso: { name: 'Espresso', basis: '63 mg pro 1 fl oz (30 ml) Shot' },
    instant: { name: 'Instantkaffee', basis: '62 mg pro 8 fl oz (237 ml)' },
    decaf: { name: 'Entkoffeinierter Filterkaffee', basis: '2–15 mg pro 8 fl oz; wir rechnen mit dem oberen Wert, 15 mg' },
    'black-tea': { name: 'Schwarzer Tee, aufgebrüht', basis: '48 mg pro 8 fl oz (237 ml)' },
    'green-tea': { name: 'Grüner Tee, aufgebrüht', basis: '29 mg pro 8 fl oz (237 ml)' },
    cola: { name: 'Cola', basis: '33 mg pro 8 fl oz (237 ml)' },
    energy: { name: 'Energy-Drink', basis: '79 mg pro 8 fl oz (237 ml); schwankt stark je nach Marke, also auf der Dose nachsehen' },
  },
  fr: {
    brewed: { name: 'Café filtre (tasse)', basis: '96 mg pour 8 fl oz (237 ml) de café filtre' },
    drip: { name: 'Cafetière filtre électrique', basis: '96 mg pour 8 fl oz (237 ml) de café filtre' },
    'pour-over': { name: 'Café filtre versé à la main', basis: '96 mg pour 8 fl oz (237 ml) de café filtre' },
    'french-press': { name: 'Cafetière à piston', basis: '96 mg pour 8 fl oz (237 ml) de café filtre' },
    aeropress: { name: 'AeroPress', basis: '96 mg pour 8 fl oz (237 ml) de café filtre' },
    espresso: { name: 'Espresso', basis: '63 mg pour 1 fl oz (30 ml) de shot' },
    instant: { name: 'Café soluble', basis: '62 mg pour 8 fl oz (237 ml)' },
    decaf: { name: 'Café filtre décaféiné', basis: '2 à 15 mg pour 8 fl oz ; nous retenons le chiffre le plus haut, 15 mg' },
    'black-tea': { name: 'Thé noir, infusé', basis: '48 mg pour 8 fl oz (237 ml)' },
    'green-tea': { name: 'Thé vert, infusé', basis: '29 mg pour 8 fl oz (237 ml)' },
    cola: { name: 'Cola', basis: '33 mg pour 8 fl oz (237 ml)' },
    energy: { name: 'Boisson énergisante', basis: '79 mg pour 8 fl oz (237 ml) ; varie beaucoup selon la marque, donc mieux vaut vérifier la canette' },
  },
};

export const CAFFEINE_GROUP_I18N: Record<Locale, Record<string, string>> = {
  es: { Coffee: 'Café', 'Tea, soda and energy drinks': 'Té, refrescos y bebidas energéticas' },
  de: { Coffee: 'Kaffee', 'Tea, soda and energy drinks': 'Tee, Limonade und Energy-Drinks' },
  fr: { Coffee: 'Café', 'Tea, soda and energy drinks': 'Thé, sodas et boissons énergisantes' },
};

/** Espresso's size labels (by index: 0 single, 1 double, 2 triple) — the only drink with labelled sizes. */
export const CAFFEINE_ESPRESSO_SIZE_LABELS: Record<Locale, string[]> = {
  es: ['Shot sencillo', 'Shot doble', 'Shot triple'],
  de: ['Einfacher Shot', 'Doppelter Shot', 'Dreifacher Shot'],
  fr: ['Shot simple', 'Shot double', 'Shot triple'],
};

const BATCH_NOTE: Record<Locale, (doseG: number) => string> = {
  es: (g) => `una taza de un lote de ${g} g, el valor por defecto de nuestra calculadora de ratio`,
  de: (g) => `eine Tasse aus einer ${g}-g-Portion, unser Standardwert im Verhältnisrechner`,
  fr: (g) => `une tasse pour un lot de ${g} g, la valeur par défaut de notre calculateur de ratio`,
};

const SOLO_NOTE: Record<Locale, (doseG: number, ratio: number) => string> = {
  es: (g, r) => `${g} g de café a 1:${r}, el valor por defecto de nuestra calculadora de ratio`,
  de: (g, r) => `${g} g Kaffee im Verhältnis 1:${r}, unser Standardwert im Verhältnisrechner`,
  fr: (g, r) => `${g} g de café à un ratio de 1:${r}, la valeur par défaut de notre calculateur de ratio`,
};

const ESPRESSO_DOUBLE_NOTE: Record<Locale, (doseG: number, yieldG: number) => string> = {
  es: (g, y) => `el shot de ${g} g → ${y} g al que recurre por defecto nuestra calculadora de ratio`,
  de: (g, y) => `der ${g}-g-→-${y}-g-Shot, auf den unser Verhältnisrechner standardmäßig setzt`,
  fr: (g, y) => `la dose de ${g} g → ${y} g que notre calculateur de ratio utilise par défaut`,
};

/** Regenerates a size's "note" sentence in the given locale from its noteTemplate, when present. */
export function caffeineNoteFor(locale: Locale, size: DrinkSize): string | undefined {
  const t = size.noteTemplate;
  if (!t) return size.note;
  if (t.kind === 'batch') return BATCH_NOTE[locale](t.doseG);
  if (t.kind === 'solo') return SOLO_NOTE[locale](t.doseG, t.ratio);
  return ESPRESSO_DOUBLE_NOTE[locale](t.doseG, t.yieldG);
}
