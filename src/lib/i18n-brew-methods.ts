/**
 * Per-locale overrides for the brew-method fields that render as UI text (name, grindLabel, note).
 * The canonical data (ratios, temperatures, micron ranges, ids) stays in src/lib/brew-methods.ts —
 * only these three display strings differ by language. A method id missing from a locale's map here
 * falls back to the English string, so a newly added brew method never breaks a translated page; it
 * just shows English for that one method until someone adds the translation.
 */
import type { Locale } from './i18n';
import type { Band } from './brew-methods';

type MethodText = { name: string; grindLabel: string; note: string };

/** Per-locale overrides for BANDS' display label in brew-methods.ts (espresso/filter/coarse
 * micron-range names). Same "missing falls back to English" convention as BREW_METHOD_I18N. */
export const BAND_I18N: Record<Locale, Partial<Record<Band, string>>> = {
  es: {
    espresso: 'Rango espresso',
    filter: 'Rango de filtro',
    coarse: 'Rango grueso',
  },
  de: {
    espresso: 'Espresso-Bereich',
    filter: 'Filter-Bereich',
    coarse: 'Grob-Bereich',
  },
  fr: {
    espresso: 'Plage espresso',
    filter: 'Plage filtre',
    coarse: 'Plage grossière',
  },
};

export const BREW_METHOD_I18N: Record<Locale, Record<string, Partial<MethodText>>> = {
  es: {
    espresso: {
      name: 'Espresso',
      grindLabel: 'Fina',
      note: 'Los ratios de espresso comparan la dosis con el espresso líquido que sale (el rendimiento), por peso, no con el agua que entra.',
    },
    'moka-pot': {
      name: 'Cafetera moka',
      grindLabel: 'Fina-media',
      note: 'El tamaño del cestillo fija tu dosis. Llénalo a ras sin apretar y empieza con agua caliente en la base.',
    },
    aeropress: {
      name: 'AeroPress',
      grindLabel: 'Media-fina',
      note: 'Muy tolerante. Las moliendas más finas van bien con infusiones más cortas; las más gruesas necesitan más tiempo.',
    },
    'pour-over': {
      name: 'Vertido (V60, Kalita, Chemex)',
      grindLabel: 'Media',
      note: 'Los filtros Chemex son gruesos, así que la mayoría muele uno o dos puntos más grueso que para una V60.',
    },
    drip: {
      name: 'Cafetera de goteo automática',
      grindLabel: 'Media',
      note: 'La dosis por defecto aquí es para un lote de 32 fl oz (unas 4 tazas). Los cestillos de fondo plano piden una molienda algo más gruesa que los cónicos.',
    },
    'french-press': {
      name: 'Prensa francesa',
      grindLabel: 'Gruesa',
      note: 'Si es demasiado fina, el émbolo se atasca y la taza queda turbia. Si es demasiado gruesa, sabe aguada.',
    },
    'cold-brew': {
      name: 'Cold brew (concentrado)',
      grindLabel: 'Extra gruesa',
      note: 'Deja en infusión en agua a temperatura ambiente o fría de nevera, y luego diluye el concentrado aproximadamente 1:1 con agua o leche.',
    },
  },
  de: {
    espresso: {
      name: 'Espresso',
      grindLabel: 'Fein',
      note: 'Espresso-Verhältnisse vergleichen die Dosis mit dem ausgegebenen flüssigen Espresso (der Ausbeute) nach Gewicht, nicht mit dem eingefüllten Wasser.',
    },
    'moka-pot': {
      name: 'Mokkakanne',
      grindLabel: 'Fein-mittel',
      note: 'Die Siebgröße legt deine Dosis fest. Eben befüllen, ohne zu tampern, und mit heißem Wasser im Unterteil starten.',
    },
    aeropress: {
      name: 'AeroPress',
      grindLabel: 'Mittel-fein',
      note: 'Sehr verzeihend. Feinere Mahlgrade passen zu kürzeren Ziehzeiten, gröbere brauchen länger.',
    },
    'pour-over': {
      name: 'Handfilter (V60, Kalita, Chemex)',
      grindLabel: 'Mittel',
      note: 'Chemex-Filter sind dick, daher mahlen die meisten ein bis zwei Stufen gröber als für einen V60.',
    },
    drip: {
      name: 'Filterkaffeemaschine',
      grindLabel: 'Mittel',
      note: 'Die Standarddosis hier ist für eine 32-fl.-oz-Charge (etwa 4 Tassen). Flachboden-Körbe mögen einen etwas gröberen Mahlgrad als Kegelkörbe.',
    },
    'french-press': {
      name: 'French Press',
      grindLabel: 'Grob',
      note: 'Zu fein, und der Stempel klemmt und die Tasse wird trüb. Zu grob, und sie schmeckt dünn.',
    },
    'cold-brew': {
      name: 'Cold Brew (Konzentrat)',
      grindLabel: 'Extra grob',
      note: 'In raumtemperaturkaltem oder kühlschrankkaltem Wasser ziehen lassen, dann das Konzentrat etwa 1:1 mit Wasser oder Milch verdünnen.',
    },
  },
  fr: {
    espresso: {
      name: 'Espresso',
      grindLabel: 'Fine',
      note: "Les ratios espresso comparent la dose à l'espresso liquide obtenu (le rendement), en poids, et non à l'eau versée.",
    },
    'moka-pot': {
      name: 'Cafetière moka',
      grindLabel: 'Fine-moyenne',
      note: "La taille du panier fixe votre dose. Remplissez-le à ras sans tasser et démarrez avec de l'eau chaude dans la base.",
    },
    aeropress: {
      name: 'AeroPress',
      grindLabel: 'Moyenne-fine',
      note: "Très tolérant. Une mouture plus fine va avec une infusion plus courte ; plus grossière, il en faut plus.",
    },
    'pour-over': {
      name: 'Filtre manuel (V60, Kalita, Chemex)',
      grindLabel: 'Moyenne',
      note: 'Les filtres Chemex sont épais, donc la plupart moulent un ou deux crans plus grossier que pour un V60.',
    },
    drip: {
      name: 'Cafetière filtre automatique',
      grindLabel: 'Moyenne',
      note: 'La dose par défaut ici correspond à un lot de 32 fl oz (environ 4 tasses). Les paniers à fond plat demandent une mouture un peu plus grossière que les paniers coniques.',
    },
    'french-press': {
      name: 'Cafetière à piston',
      grindLabel: 'Grossière',
      note: 'Trop fine, le piston coince et la tasse devient trouble. Trop grossière, le café a un goût fade.',
    },
    'cold-brew': {
      name: 'Cold brew (concentré)',
      grindLabel: 'Extra grossière',
      note: "Laissez infuser dans de l'eau à température ambiante ou froide, puis diluez le concentré environ 1:1 avec de l'eau ou du lait.",
    },
  },
};
