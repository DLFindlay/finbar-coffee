/**
 * Fixed UI-chrome strings (nav, footer, bylines, page-feedback widget) in every shipped language.
 * Body copy for each guide/tool lives in that page's own .astro file, in that language, and is not
 * part of this dictionary — this file is only the scaffolding every page shares.
 *
 * English stays exactly as Base.astro/Article.astro/etc. already had it hardcoded, so existing
 * English pages render byte-for-byte the same as before this file existed; nothing here changes
 * behaviour unless a `locale` prop is explicitly passed.
 */
import type { Locale } from './i18n';
import type { HardnessClass } from './water-hardness';
import type { Grinder } from './grinder-schema';

export interface ChromeStrings {
  skipToContent: string;
  home: string;
  nav: { grinders: string; grindChart: string; ratioCalculator: string; allTools: string; guides: string };
  footer: {
    toolsHeading: string;
    aboutHeading: string;
    blurb: string;
    reportError: string;
    buyCoffee: string;
    affiliateDisclosure: string;
    affiliateDisclosureLink: string;
    cookieSettings: string;
  };
  byline: { by: string; maintainedBy: string; published: string; updated: string; howWeTest: string };
  articleFooter: { affiliateNote: string; affiliateDisclosureLink: string; foundMistake: string; sendCorrection: string };
  feedback: { question: string; yes: string; no: string; thanks: string; tellUsMore: string };
  languageSwitcher: { label: string };
}

export interface RatioCalcStrings {
  brewMethod: string;
  coffee: string;
  ratioLabel: string;
  water: string;
  espressoOut: string;
  typicalRange: (method: string, min: number, max: number) => string;
  strongerThanTypical: string;
  weakerThanTypical: string;
  yield: string;
  brewWater: string;
  inYourCup: string;
  groundsHoldBack: (n: number) => string;
  waterTemperature: string;
  brewTime: (t: string) => string;
  grind: string;
  chart: string;
  levelTbsp: (n: number) => string;
  linkCopied: string;
  copyLink: string;
  runsOffline: string;
}

export const RATIO_CALC_STRINGS: Record<Locale, RatioCalcStrings> = {
  es: {
    brewMethod: 'Método de preparación',
    coffee: 'Café',
    ratioLabel: 'Ratio (1 : …)',
    water: 'Agua',
    espressoOut: 'Espresso de salida (rendimiento)',
    typicalRange: (m, min, max) => `Rango típico para ${m.toLowerCase()}: 1:${min}–1:${max}.`,
    strongerThanTypical: 'Más fuerte de lo habitual.',
    weakerThanTypical: 'Más suave de lo habitual.',
    yield: 'Rendimiento',
    brewWater: 'Agua de preparación',
    inYourCup: 'En tu taza',
    groundsHoldBack: (n) => `Los posos retienen alrededor de ${n}× su peso en agua`,
    waterTemperature: 'Temperatura del agua',
    brewTime: (t) => `Tiempo de preparación ${t}`,
    grind: 'Molienda',
    chart: 'tabla',
    levelTbsp: (n) => `aprox. ${n} cucharadas rasas`,
    linkCopied: 'Enlace copiado',
    copyLink: 'Copiar enlace a esta receta',
    runsOffline: 'Funciona enteramente en tu navegador, también sin conexión una vez cargado.',
  },
  de: {
    brewMethod: 'Brühmethode',
    coffee: 'Kaffee',
    ratioLabel: 'Verhältnis (1 : …)',
    water: 'Wasser',
    espressoOut: 'Espresso-Ausgabe (Ausbeute)',
    typicalRange: (m, min, max) => `Typischer Bereich für ${m}: 1:${min}–1:${max}.`,
    strongerThanTypical: 'Stärker als üblich.',
    weakerThanTypical: 'Schwächer als üblich.',
    yield: 'Ausbeute',
    brewWater: 'Brühwasser',
    inYourCup: 'In deiner Tasse',
    groundsHoldBack: (n) => `Der Kaffeesatz hält etwa das ${n}-Fache seines Gewichts an Wasser zurück`,
    waterTemperature: 'Wassertemperatur',
    brewTime: (t) => `Brühzeit ${t}`,
    grind: 'Mahlgrad',
    chart: 'Tabelle',
    levelTbsp: (n) => `etwa ${n} gestrichene EL`,
    linkCopied: 'Link kopiert',
    copyLink: 'Link zu diesem Rezept kopieren',
    runsOffline: 'Läuft vollständig in deinem Browser, nach dem Laden auch offline.',
  },
  fr: {
    brewMethod: 'Méthode de préparation',
    coffee: 'Café',
    ratioLabel: 'Ratio (1 : …)',
    water: 'Eau',
    espressoOut: 'Espresso obtenu (rendement)',
    typicalRange: (m, min, max) => `Plage typique pour ${m.toLowerCase()} : 1:${min}–1:${max}.`,
    strongerThanTypical: 'Plus fort que la normale.',
    weakerThanTypical: 'Plus faible que la normale.',
    yield: 'Rendement',
    brewWater: "Eau de préparation",
    inYourCup: 'Dans votre tasse',
    groundsHoldBack: (n) => `Le marc retient environ ${n}× son poids en eau`,
    waterTemperature: "Température de l'eau",
    brewTime: (t) => `Temps de préparation ${t}`,
    grind: 'Mouture',
    chart: 'tableau',
    levelTbsp: (n) => `environ ${n} cuillères à soupe rases`,
    linkCopied: 'Lien copié',
    copyLink: 'Copier le lien de cette recette',
    runsOffline: 'Fonctionne entièrement dans votre navigateur, aussi hors ligne une fois chargé.',
  },
};

export interface CostPerCupStrings {
  brewMethodLabel: string;
  coffeePerCup: string;
  hintPerCup: (amount: string) => string;
  hintBatch: (amount: string, batchG: number) => string;
  hintChangeIt: string;
  betterValue: string;
  bagA: string;
  bagB: string;
  price: string;
  bagWeight: string;
  perCup: string;
  per100g: string;
  perLb: string;
  cupsPerBag: string;
  cheaperVerdict: (bag: string, pct: number, saving: string, yearly: string) => string;
  sameCost: string;
  anyCurrency: string;
}

export const COST_PER_CUP_STRINGS: Record<Locale, CostPerCupStrings> = {
  es: {
    brewMethodLabel: 'Método de preparación (fija la dosis por taza)',
    coffeePerCup: 'Café por taza',
    hintPerCup: (amount) => `${amount} por taza`,
    hintBatch: (amount, batchG) => `${amount} por taza, una taza de un lote de ${batchG} g`,
    hintChangeIt: 'Cámbialo para ajustarlo a tu propia receta.',
    betterValue: 'Mejor relación calidad-precio',
    bagA: 'Bolsa A',
    bagB: 'Bolsa B',
    price: 'Precio',
    bagWeight: 'Peso de la bolsa',
    perCup: 'Por taza',
    per100g: 'Por 100 g',
    perLb: 'por libra',
    cupsPerBag: 'Tazas por bolsa',
    cheaperVerdict: (bag, pct, saving, yearly) =>
      `${bag} es un ${pct}% más barata por taza, lo que ahorra ${saving} por taza (unos ${yearly} al año tomando una taza al día).`,
    sameCost: 'Ambas bolsas cuestan lo mismo por taza.',
    anyCurrency: 'Funciona con cualquier moneda: la cuenta es la misma. Se ejecuta enteramente en tu navegador.',
  },
  de: {
    brewMethodLabel: 'Brühmethode (legt die Dosis pro Tasse fest)',
    coffeePerCup: 'Kaffee pro Tasse',
    hintPerCup: (amount) => `${amount} pro Tasse`,
    hintBatch: (amount, batchG) => `${amount} pro Tasse, eine Tasse aus einem ${batchG}-g-Ansatz`,
    hintChangeIt: 'Passe es an dein eigenes Rezept an.',
    betterValue: 'Besseres Preis-Leistungs-Verhältnis',
    bagA: 'Beutel A',
    bagB: 'Beutel B',
    price: 'Preis',
    bagWeight: 'Beutelgewicht',
    perCup: 'Pro Tasse',
    per100g: 'Pro 100 g',
    perLb: 'pro Pfund',
    cupsPerBag: 'Tassen pro Beutel',
    cheaperVerdict: (bag, pct, saving, yearly) =>
      `${bag} ist ${pct}% günstiger pro Tasse und spart ${saving} pro Tasse (etwa ${yearly} pro Jahr bei einer Tasse täglich).`,
    sameCost: 'Beide Beutel kosten pro Tasse gleich viel.',
    anyCurrency: 'Funktioniert mit jeder Währung: Die Rechnung bleibt gleich. Läuft vollständig in deinem Browser.',
  },
  fr: {
    brewMethodLabel: 'Méthode de préparation (fixe la dose par tasse)',
    coffeePerCup: 'Café par tasse',
    hintPerCup: (amount) => `${amount} par tasse`,
    hintBatch: (amount, batchG) => `${amount} par tasse, une tasse d'un lot de ${batchG} g`,
    hintChangeIt: 'Modifiez-la selon votre propre recette.',
    betterValue: 'Meilleur rapport qualité-prix',
    bagA: 'Sachet A',
    bagB: 'Sachet B',
    price: 'Prix',
    bagWeight: 'Poids du sachet',
    perCup: 'Par tasse',
    per100g: 'Pour 100 g',
    perLb: 'par livre',
    cupsPerBag: 'Tasses par sachet',
    cheaperVerdict: (bag, pct, saving, yearly) =>
      `${bag} est ${pct} % moins cher par tasse, soit une économie de ${saving} par tasse (environ ${yearly} par an à raison d'une tasse par jour).`,
    sameCost: 'Les deux sachets coûtent le même prix par tasse.',
    anyCurrency: "Fonctionne avec n'importe quelle devise : le calcul reste le même. S'exécute entièrement dans votre navigateur.",
  },
};

export interface UnitToggleStrings {
  label: string;
  us: string;
  metric: string;
}

export const UNIT_TOGGLE_STRINGS: Record<Locale, UnitToggleStrings> = {
  es: { label: 'Unidades', us: 'EE. UU.', metric: 'Métrico' },
  de: { label: 'Einheiten', us: 'US', metric: 'Metrisch' },
  fr: { label: 'Unités', us: 'US', metric: 'Métrique' },
};

export interface BeanWeightStrings {
  wholeBean: string;
  ground: string;
  roastLevel: string;
  light: string;
  medium: string;
  dark: string;
  weight: string;
  volumeCups: string;
  cups: string;
  volumeDt: string;
  volumeSub: (cups: string, tbsp: string) => string;
  weightDt: string;
  weightSub: (g: string, oz: string) => string;
  wholeNote: (lo: string, hi: string) => string;
  groundNote: string;
  linkCopied: string;
  copyLink: string;
  runsOffline: string;
}

export const BEAN_WEIGHT_STRINGS: Record<Locale, BeanWeightStrings> = {
  es: {
    wholeBean: 'Grano entero',
    ground: 'Molido',
    roastLevel: 'Nivel de tueste',
    light: 'Claro',
    medium: 'Medio',
    dark: 'Oscuro',
    weight: 'Peso',
    volumeCups: 'Volumen (tazas de EE. UU.)',
    cups: 'tazas',
    volumeDt: 'Volumen',
    volumeSub: (cups, tbsp) => `${cups} tazas de EE. UU. · ${tbsp} cucharadas`,
    weightDt: 'Peso',
    weightSub: (g, oz) => `${g} g · ${oz} oz`,
    wholeNote: (lo, hi) =>
      `La densidad del grano entero no se ha aislado en una cifra precisa en la investigación que encontramos (ver Fuentes más abajo), así que esto es una estimación intermedia. Un rango más prudente para este peso es de unas ${lo}–${hi} tazas de EE. UU.`,
    groundNote:
      'El café molido pierde densidad cuanto más oscuro es el tueste, porque el grano se expande más de lo que pierde masa: por eso una bolsa de tueste oscuro parece más llena, en peso, que una de tueste claro.',
    linkCopied: 'Enlace copiado',
    copyLink: 'Copiar enlace',
    runsOffline: 'Funciona enteramente en tu navegador.',
  },
  de: {
    wholeBean: 'Ganze Bohne',
    ground: 'Gemahlen',
    roastLevel: 'Röstgrad',
    light: 'Hell',
    medium: 'Mittel',
    dark: 'Dunkel',
    weight: 'Gewicht',
    volumeCups: 'Volumen (US-Cups)',
    cups: 'Cups',
    volumeDt: 'Volumen',
    volumeSub: (cups, tbsp) => `${cups} US-Cups · ${tbsp} Esslöffel`,
    weightDt: 'Gewicht',
    weightSub: (g, oz) => `${g} g · ${oz} oz`,
    wholeNote: (lo, hi) =>
      `Die Dichte ganzer Bohnen wurde in der von uns gefundenen Forschung nicht auf eine genaue Zahl eingegrenzt (siehe Quellen unten), daher ist dies ein Mittelwert. Ein vorsichtigerer Bereich für dieses Gewicht liegt bei etwa ${lo}–${hi} US-Cups.`,
    groundNote:
      'Gemahlener Kaffee wird mit dunklerer Röstung weniger dicht, weil die Bohne sich stärker ausdehnt, als sie an Masse verliert: Deshalb wirkt eine dunkel geröstete Packung bei gleichem Gewicht voller als eine hell geröstete.',
    linkCopied: 'Link kopiert',
    copyLink: 'Link kopieren',
    runsOffline: 'Läuft vollständig in deinem Browser.',
  },
  fr: {
    wholeBean: 'Grain entier',
    ground: 'Moulu',
    roastLevel: 'Niveau de torréfaction',
    light: 'Clair',
    medium: 'Moyen',
    dark: 'Foncé',
    weight: 'Poids',
    volumeCups: 'Volume (tasses US)',
    cups: 'tasses',
    volumeDt: 'Volume',
    volumeSub: (cups, tbsp) => `${cups} tasses US · ${tbsp} cuillères à soupe`,
    weightDt: 'Poids',
    weightSub: (g, oz) => `${g} g · ${oz} oz`,
    wholeNote: (lo, hi) =>
      `La densité du grain entier n'a pas été isolée en un chiffre précis dans les recherches que nous avons trouvées (voir les sources ci-dessous) ; il s'agit donc d'une estimation médiane. Une fourchette plus prudente pour ce poids se situe autour de ${lo}–${hi} tasses US.`,
    groundNote:
      "Le café moulu devient moins dense à mesure que la torréfaction fonce, car le grain se dilate plus qu'il ne perd de masse : c'est pourquoi un paquet torréfié foncé paraît plus plein, à poids égal, qu'un paquet torréfié clair.",
    linkCopied: 'Lien copié',
    copyLink: 'Copier le lien',
    runsOffline: 'Fonctionne entièrement dans votre navigateur.',
  },
};

export interface MokaRatioStrings {
  potSize: string;
  cupsLabel: (cups: number) => string;
  mlBase: (ml: number) => string;
  ratioLabel: string;
  rangeHint: (defaultRatio: number, min: number, max: number) => string;
  stronger: string;
  weaker: string;
  waterDt: string;
  waterSub: (fill: string, cups: number) => string;
  groundDt: string;
  groundSub: (amount: string) => string;
  tempDt: string;
  tempSub: (time: string) => string;
  grindDt: string;
  chartLink: string;
  noteSuffix: string;
  linkCopied: string;
  copyLink: string;
  runsOffline: string;
}

export const MOKA_RATIO_STRINGS: Record<Locale, MokaRatioStrings> = {
  es: {
    potSize: 'Tamaño de la cafetera',
    cupsLabel: (cups) => (cups === 1 ? '1 taza' : `${cups} tazas`),
    mlBase: (ml) => `(${ml} ml en la base)`,
    ratioLabel: 'Ratio (1 : …)',
    rangeHint: (defaultRatio, min, max) =>
      `Las instrucciones de Bialetti equivalen aproximadamente a 1:${defaultRatio}. Rango habitual de moka: 1:${min}–1:${max}.`,
    stronger: 'Más fuerte de lo habitual.',
    weaker: 'Más suave de lo habitual.',
    waterDt: 'Agua (llenar hasta la válvula)',
    waterSub: (fill, cups) => `${fill} · el llenado fijo del cestillo de ${cups === 1 ? '1 taza' : `${cups} tazas`}`,
    groundDt: 'Café molido',
    groundSub: (amount) => `${amount} · llena el cestillo a ras, sin apretar`,
    tempDt: 'Temperatura del agua',
    tempSub: (time) => `Empieza con agua caliente en la base; tiempo de preparación ${time}`,
    grindDt: 'Molienda',
    chartLink: 'tabla',
    noteSuffix:
      'El tamaño del cestillo, no el deslizador de ratio, es lo que realmente fija la dosis en una cafetera moka: el embudo solo tiene una capacidad fija, así que cambiar el ratio cambia cuánto café mueles para llenarlo, no cuánta agua entra en la base.',
    linkCopied: 'Enlace copiado',
    copyLink: 'Copiar enlace a esta receta',
    runsOffline: 'Funciona enteramente en tu navegador, incluso sin conexión una vez cargado.',
  },
  de: {
    potSize: 'Kannengröße',
    cupsLabel: (cups) => (cups === 1 ? '1 Tasse' : `${cups} Tassen`),
    mlBase: (ml) => `(${ml} ml Basis)`,
    ratioLabel: 'Verhältnis (1 : …)',
    rangeHint: (defaultRatio, min, max) =>
      `Bialettis eigene Anleitung entspricht etwa 1:${defaultRatio}. Typischer Moka-Bereich: 1:${min}–1:${max}.`,
    stronger: 'Stärker als üblich.',
    weaker: 'Schwächer als üblich.',
    waterDt: 'Wasser (bis zum Ventil auffüllen)',
    waterSub: (fill, cups) => `${fill} · die feste Füllmenge des ${cups === 1 ? '1-Tassen' : `${cups}-Tassen`}-Siebs`,
    groundDt: 'Gemahlener Kaffee',
    groundSub: (amount) => `${amount} · Siebträger eben füllen, nicht andrücken`,
    tempDt: 'Wassertemperatur',
    tempSub: (time) => `Mit heißem Wasser in der Basis beginnen; Brühzeit ${time}`,
    grindDt: 'Mahlgrad',
    chartLink: 'Tabelle',
    noteSuffix:
      'Die Siebgröße, nicht der Verhältnis-Schieberegler, bestimmt die tatsächliche Dosis bei einer Mokakanne: Der Trichter fasst nur eine feste Menge, also ändert eine andere Ratio, wie viel Kaffee du zum Füllen mahlst, nicht wie viel Wasser in die Basis kommt.',
    linkCopied: 'Link kopiert',
    copyLink: 'Link zu diesem Rezept kopieren',
    runsOffline: 'Läuft vollständig in deinem Browser, nach dem Laden auch offline.',
  },
  fr: {
    potSize: 'Taille de la cafetière',
    cupsLabel: (cups) => (cups === 1 ? '1 tasse' : `${cups} tasses`),
    mlBase: (ml) => `(${ml} ml dans la base)`,
    ratioLabel: 'Ratio (1 : …)',
    rangeHint: (defaultRatio, min, max) =>
      `Les instructions de Bialetti équivalent à environ 1:${defaultRatio}. Fourchette moka habituelle : 1:${min}–1:${max}.`,
    stronger: 'Plus fort que d’habitude.',
    weaker: 'Plus léger que d’habitude.',
    waterDt: 'Eau (remplir jusqu’à la soupape)',
    waterSub: (fill, cups) => `${fill} · le remplissage fixe du panier ${cups === 1 ? '1 tasse' : `${cups} tasses`}`,
    groundDt: 'Café moulu',
    groundSub: (amount) => `${amount} · remplissez le panier à ras, sans tasser`,
    tempDt: 'Température de l’eau',
    tempSub: (time) => `Commencez avec de l’eau chaude dans la base ; temps d’infusion ${time}`,
    grindDt: 'Mouture',
    chartLink: 'tableau',
    noteSuffix:
      "La taille du panier, et non le curseur de ratio, est ce qui fixe réellement la dose sur une cafetière moka : l'entonnoir n'a qu'une capacité fixe, donc changer le ratio change la quantité de café moulu pour le remplir, pas la quantité d'eau versée dans la base.",
    linkCopied: 'Lien copié',
    copyLink: 'Copier le lien vers cette recette',
    runsOffline: 'Fonctionne entièrement dans votre navigateur, même hors ligne une fois chargée.',
  },
};

export interface ColdBrewDilutionStrings {
  title: string;
  concentrateHave: string;
  brewedAt: string;
  coffeeWaterUnit: string;
  diluteWith: string;
  water: string;
  milk: string;
  waterNoun: string;
  milkNoun: string;
  glassSize: string;
  strengthLegend: string;
  presets: { strong: string; classic: string; lighter: string; mild: string };
  concentrateToDiluent: (diluent: string) => string;
  targetStrength: string;
  equivalentUnit: string;
  addDt: string;
  addDd: (diluent: string) => string;
  makesDt: string;
  makesSub: string;
  servingsDt: string;
  glasses: string;
  servingsSub: (vol: string) => string;
  strengthDt: string;
  stronger: string;
  weaker: string;
  similar: string;
  comparedTo: string;
  footer: (coffeeG: number) => string;
}

export const COLD_BREW_DILUTION_STRINGS: Record<Locale, ColdBrewDilutionStrings> = {
  es: {
    title: 'Diluye tu concentrado',
    concentrateHave: 'Concentrado que tienes',
    brewedAt: 'Se preparó a (1 : …)',
    coffeeWaterUnit: 'café : agua',
    diluteWith: 'Diluir con',
    water: 'Agua',
    milk: 'Leche (o una bebida vegetal)',
    waterNoun: 'agua',
    milkNoun: 'leche',
    glassSize: 'Tamaño del vaso',
    strengthLegend: 'Intensidad',
    presets: {
      strong: 'Fuerte · 1 : ½',
      classic: 'Clásico · 1 : 1',
      lighter: 'Suave · 1 : 1½',
      mild: 'Ligero · 1 : 2',
    },
    concentrateToDiluent: (diluent) => `Concentrado : ${diluent}`,
    targetStrength: '…o busca la intensidad de un café caliente a 1 :',
    equivalentUnit: 'equivalente',
    addDt: 'Añade',
    addDd: (diluent) => `de ${diluent}`,
    makesDt: 'Rinde',
    makesSub: 'antes del hielo',
    servingsDt: 'Raciones',
    glasses: 'vasos',
    servingsSub: (vol) => `de ${vol}`,
    strengthDt: 'Intensidad',
    stronger: 'más fuerte que',
    weaker: 'más suave que',
    similar: 'similar a',
    comparedTo: 'el filtro típico (1:15–1:18)',
    footer: (coffeeG) =>
      `Esa cantidad de concentrado se prepara con unos ${coffeeG} g de café. El hielo también se derrite en el vaso, así que si lo sirves con mucho hielo, sube un escalón de intensidad. Funciona enteramente en tu navegador.`,
  },
  de: {
    title: 'Konzentrat verdünnen',
    concentrateHave: 'Vorhandenes Konzentrat',
    brewedAt: 'Gebrüht bei (1 : …)',
    coffeeWaterUnit: 'Kaffee : Wasser',
    diluteWith: 'Verdünnen mit',
    water: 'Wasser',
    milk: 'Milch (oder Pflanzenmilch)',
    waterNoun: 'Wasser',
    milkNoun: 'Milch',
    glassSize: 'Glasgröße',
    strengthLegend: 'Stärke',
    presets: {
      strong: 'Stark · 1 : ½',
      classic: 'Klassisch · 1 : 1',
      lighter: 'Leichter · 1 : 1½',
      mild: 'Mild · 1 : 2',
    },
    concentrateToDiluent: (diluent) => `Konzentrat : ${diluent}`,
    targetStrength: '…oder peile die Stärke von heißem Kaffee bei 1 : an',
    equivalentUnit: 'Entsprechung',
    addDt: 'Hinzufügen',
    addDd: (diluent) => `${diluent}`,
    makesDt: 'Ergibt',
    makesSub: 'vor dem Eis',
    servingsDt: 'Portionen',
    glasses: 'Gläser',
    servingsSub: (vol) => `à ${vol}`,
    strengthDt: 'Stärke',
    stronger: 'stärker als',
    weaker: 'schwächer als',
    similar: 'ähnlich wie',
    comparedTo: 'typischer Filterkaffee (1:15–1:18)',
    footer: (coffeeG) =>
      `Diese Menge Konzentrat entsteht aus etwa ${coffeeG} g Kaffee. Eis schmilzt ebenfalls im Glas, also bei viel Eis eine Stufe stärker wählen. Läuft vollständig in deinem Browser.`,
  },
  fr: {
    title: 'Diluez votre concentré',
    concentrateHave: 'Concentré dont vous disposez',
    brewedAt: 'Infusé à (1 : …)',
    coffeeWaterUnit: 'café : eau',
    diluteWith: 'Diluer avec',
    water: 'Eau',
    milk: 'Lait (ou un lait végétal)',
    waterNoun: 'eau',
    milkNoun: 'lait',
    glassSize: 'Taille du verre',
    strengthLegend: 'Intensité',
    presets: {
      strong: 'Fort · 1 : ½',
      classic: 'Classique · 1 : 1',
      lighter: 'Plus léger · 1 : 1½',
      mild: 'Doux · 1 : 2',
    },
    concentrateToDiluent: (diluent) => `Concentré : ${diluent}`,
    targetStrength: "…ou visez l'intensité d'un café chaud à 1 :",
    equivalentUnit: 'équivalent',
    addDt: 'Ajoutez',
    addDd: (diluent) => `de ${diluent}`,
    makesDt: 'Donne',
    makesSub: "avant la glace",
    servingsDt: 'Portions',
    glasses: 'verres',
    servingsSub: (vol) => `de ${vol}`,
    strengthDt: 'Intensité',
    stronger: 'plus fort que',
    weaker: 'plus léger que',
    similar: 'similaire à',
    comparedTo: 'le filtre classique (1:15–1:18)',
    footer: (coffeeG) =>
      `Cette quantité de concentré est préparée avec environ ${coffeeG} g de café. La glace fond aussi dans le verre, donc si vous versez sur beaucoup de glace, montez d'un cran d'intensité. Fonctionne entièrement dans votre navigateur.`,
  },
};

export interface CaffeineCalculatorStrings {
  title: string;
  drinkLabel: string;
  sizeLabel: string;
  qtyLabel: string;
  typicalSuffix: string;
  each: (mg: string) => string;
  removeAria: (name: string) => string;
  basedOn: string;
  fdaName: string;
  mayoName: string;
  addAnother: string;
  estimatedTotal: string;
  ofReference: (pct: number, ref: number) => string;
  aboveIt: (mg: string) => string;
  belowIt: (mg: string) => string;
  meterAria: (ref: number) => string;
  fdaCite: string;
  notMedicalAdvice: string;
  medicalDisclaimer: string;
  footer: string;
}

export const CAFFEINE_CALCULATOR_STRINGS: Record<Locale, CaffeineCalculatorStrings> = {
  es: {
    title: 'Tus bebidas de hoy',
    drinkLabel: 'Bebida',
    sizeLabel: 'Tamaño',
    qtyLabel: 'Cuántas',
    typicalSuffix: ' (habitual)',
    each: (mg) => `${mg} cada una`,
    removeAria: (name) => `Eliminar ${name}`,
    basedOn: 'Según',
    fdaName: 'la FDA',
    mayoName: 'Mayo Clinic',
    addAnother: '+ Añadir otra bebida',
    estimatedTotal: 'Total estimado',
    ofReference: (pct, ref) => `${pct}% de la cifra de referencia de ${ref} mg/día`,
    aboveIt: (mg) => `· ${mg} por encima`,
    belowIt: (mg) => `· ${mg} por debajo`,
    meterAria: (ref) => `Total de cafeína frente a la cifra de referencia de ${ref} mg`,
    fdaCite:
      'La FDA cita 400 mg al día como una cantidad que generalmente no se asocia con efectos negativos en la mayoría de los adultos; la sensibilidad varía mucho de una persona a otra.',
    notMedicalAdvice: 'Esto no es un consejo médico.',
    medicalDisclaimer:
      'Si estás embarazada, buscando quedarte embarazada, en periodo de lactancia o eres sensible a la cafeína, consulta con tu médico qué es lo más adecuado para ti.',
    footer:
      'Son solo estimaciones: la cafeína real varía según el grano, el tueste, la molienda y el tiempo de preparación. Funciona íntegramente en tu navegador.',
  },
  de: {
    title: 'Deine Getränke heute',
    drinkLabel: 'Getränk',
    sizeLabel: 'Größe',
    qtyLabel: 'Wie viele',
    typicalSuffix: ' (typisch)',
    each: (mg) => `${mg} pro Stück`,
    removeAria: (name) => `${name} entfernen`,
    basedOn: 'Nach Angaben von',
    fdaName: 'der FDA',
    mayoName: 'der Mayo Clinic',
    addAnother: '+ Weiteres Getränk hinzufügen',
    estimatedTotal: 'Geschätzte Gesamtmenge',
    ofReference: (pct, ref) => `${pct}% des Referenzwerts von ${ref} mg/Tag`,
    aboveIt: (mg) => `· ${mg} darüber`,
    belowIt: (mg) => `· ${mg} darunter`,
    meterAria: (ref) => `Koffein-Gesamtmenge im Vergleich zum Referenzwert von ${ref} mg`,
    fdaCite:
      'Die FDA nennt 400 mg pro Tag als eine Menge, die bei den meisten Erwachsenen in der Regel nicht mit negativen Effekten verbunden ist; die Empfindlichkeit ist von Person zu Person sehr unterschiedlich.',
    notMedicalAdvice: 'Kein medizinischer Rat.',
    medicalDisclaimer:
      'Wenn du schwanger bist, schwanger werden möchtest, stillst oder empfindlich auf Koffein reagierst, sprich mit deiner Ärztin oder deinem Arzt darüber, was für dich richtig ist.',
    footer:
      'Nur Schätzwerte: Der tatsächliche Koffeingehalt hängt von Bohne, Röstung, Mahlgrad und Brühzeit ab. Läuft vollständig in deinem Browser.',
  },
  fr: {
    title: 'Vos boissons du jour',
    drinkLabel: 'Boisson',
    sizeLabel: 'Taille',
    qtyLabel: 'Combien',
    typicalSuffix: ' (habituel)',
    each: (mg) => `${mg} chacune`,
    removeAria: (name) => `Supprimer ${name}`,
    basedOn: "D'après",
    fdaName: 'la FDA',
    mayoName: 'la Mayo Clinic',
    addAnother: '+ Ajouter une autre boisson',
    estimatedTotal: 'Total estimé',
    ofReference: (pct, ref) => `${pct}% du repère de ${ref} mg/jour`,
    aboveIt: (mg) => `· ${mg} au-dessus`,
    belowIt: (mg) => `· ${mg} en dessous`,
    meterAria: (ref) => `Total de caféine par rapport au repère de ${ref} mg`,
    fdaCite:
      "La FDA cite 400 mg par jour comme une quantité généralement non associée à des effets négatifs chez la plupart des adultes ; la sensibilité varie beaucoup d'une personne à l'autre.",
    notMedicalAdvice: "Ceci n'est pas un avis médical.",
    medicalDisclaimer:
      "Si vous êtes enceinte, essayez de l'être, allaitez ou êtes sensible à la caféine, demandez à votre médecin ce qui vous convient.",
    footer:
      "Ce ne sont que des estimations : la caféine réelle varie selon le grain, la torréfaction, la mouture et le temps d'infusion. Fonctionne entièrement dans votre navigateur.",
  },
};

export interface CaffeineCurfewStrings {
  title: string;
  drinkLabel: string;
  sizeLabel: string;
  bedtimeLabel: string;
  halfLifePrefix: string;
  presetsAria: string;
  customValue: string;
  sourceLabel: string;
  resultLabel: string;
  anyTime: string;
  alreadySafeLine: (mg: string, marker: number) => string;
  curfewLine: (mg: string, marker: number, bedClock: string, remainingMg: string) => string;
  sixHourNote: (clock: string) => string;
  copyLink: string;
  linkCopied: string;
  runsOffline: string;
}

export const CAFFEINE_CURFEW_STRINGS: Record<Locale, CaffeineCurfewStrings> = {
  es: {
    title: 'Tu bebida y tu hora de dormir',
    drinkLabel: 'Bebida',
    sizeLabel: 'Tamaño',
    bedtimeLabel: 'Hora de dormir',
    halfLifePrefix: 'Vida media de la cafeína:',
    presetsAria: 'Valores predefinidos de vida media',
    customValue: 'Valor personalizado.',
    sourceLabel: 'Fuente:',
    resultLabel: 'Tu límite de cafeína para esta bebida',
    anyTime: 'A cualquier hora',
    alreadySafeLine: (mg, marker) =>
      `${mg} ya está por debajo de ${marker} mg, nuestra marca aproximada para dosis que afectan al sueño, sin importar lo cerca de dormir que la tomes.`,
    curfewLine: (mg, marker, bedClock, remainingMg) =>
      `Tómala antes de esa hora y ${mg} debería caer por debajo de ${marker} mg hacia ${bedClock}. Si la tomas más tarde, aún tendrías unos ${remainingMg} o más en el cuerpo a la hora de dormir.`,
    sixHourNote: (clock) => `La regla general de las 6 horas de higiene del sueño pondría tu última toma a las ${clock}, sea cual sea la dosis.`,
    copyLink: 'Copiar enlace a esta combinación',
    linkCopied: 'Enlace copiado',
    runsOffline: 'Funciona íntegramente en tu navegador, también sin conexión una vez cargado.',
  },
  de: {
    title: 'Dein Getränk und deine Schlafenszeit',
    drinkLabel: 'Getränk',
    sizeLabel: 'Größe',
    bedtimeLabel: 'Schlafenszeit',
    halfLifePrefix: 'Koffein-Halbwertszeit:',
    presetsAria: 'Voreinstellungen für die Halbwertszeit',
    customValue: 'Eigener Wert.',
    sourceLabel: 'Quelle:',
    resultLabel: 'Deine Koffein-Sperrstunde für dieses Getränk',
    anyTime: 'Jederzeit',
    alreadySafeLine: (mg, marker) =>
      `${mg} liegt bereits unter ${marker} mg, unserer groben Marke für schlafbeeinträchtigende Dosen, egal wie kurz vor dem Schlafengehen du es trinkst.`,
    curfewLine: (mg, marker, bedClock, remainingMg) =>
      `Trink es bis dahin, und ${mg} sollten bis ${bedClock} unter ${marker} mg fallen. Trinkst du es später, hättest du zur Schlafenszeit noch etwa ${remainingMg} oder mehr im Körper.`,
    sixHourNote: (clock) => `Die pauschale 6-Stunden-Regel der Schlafhygiene würde deine letzte Tasse unabhängig von der Dosis auf ${clock} legen.`,
    copyLink: 'Link zu dieser Kombination kopieren',
    linkCopied: 'Link kopiert',
    runsOffline: 'Läuft vollständig in deinem Browser, nach dem Laden auch offline.',
  },
  fr: {
    title: 'Votre boisson et votre heure de coucher',
    drinkLabel: 'Boisson',
    sizeLabel: 'Taille',
    bedtimeLabel: 'Heure de coucher',
    halfLifePrefix: 'Demi-vie de la caféine :',
    presetsAria: 'Préréglages de demi-vie',
    customValue: 'Valeur personnalisée.',
    sourceLabel: 'Source :',
    resultLabel: 'Votre heure limite de caféine pour cette boisson',
    anyTime: "N'importe quand",
    alreadySafeLine: (mg, marker) =>
      `${mg} est déjà sous ${marker} mg, notre repère approximatif pour les doses qui perturbent le sommeil, quelle que soit l'heure à laquelle vous la buvez avant de vous coucher.`,
    curfewLine: (mg, marker, bedClock, remainingMg) =>
      `Buvez-la avant cette heure et ${mg} devrait passer sous ${marker} mg d'ici ${bedClock}. Si vous la buvez plus tard, il vous resterait encore environ ${remainingMg} ou plus dans l'organisme au coucher.`,
    sixHourNote: (clock) => `La règle générale d'hygiène du sommeil des 6 heures placerait votre dernière prise à ${clock}, quelle que soit la dose.`,
    copyLink: 'Copier le lien vers cette combinaison',
    linkCopied: 'Lien copié',
    runsOffline: 'Fonctionne entièrement dans votre navigateur, hors ligne aussi une fois chargé.',
  },
};

export interface CaffeineHalfLifeStrings {
  title: string;
  drinkLabel: string;
  sizeLabel: string;
  timeLabel: string;
  removeAria: (name: string) => string;
  rowNote: (mgDrunk: string, mgAtBed: string) => string;
  rowNoteLatest: (clock: string, marker: number) => string;
  addDrink: string;
  bedtimeLabel: string;
  resultLabel: (bedClock: string) => string;
  underMg: (marker: number, clock: string) => string;
  doesntDrop: (marker: number, clock: string, hrs: string) => string;
  sixHourNote: (clock: string) => string;
  bedtimeChartLabel: string;
  chartAria: (peakMg: string, atBedMg: string) => string;
  chartCaption: (hrs: string) => string;
}

export const CAFFEINE_HALF_LIFE_STRINGS: Record<Locale, CaffeineHalfLifeStrings> = {
  es: {
    title: 'Tus bebidas y tu hora de dormir',
    drinkLabel: 'Bebida',
    sizeLabel: 'Tamaño',
    timeLabel: 'Hora',
    removeAria: (name) => `Eliminar ${name}`,
    rowNote: (mgDrunk, mgAtBed) => `≈ ${mgDrunk} al beberla, ${mgAtBed} quedan a la hora de dormir.`,
    rowNoteLatest: (clock, marker) =>
      `Por sí sola, tendría que tomarse antes de las ${clock} para quedar por debajo de ${marker} mg a la hora de dormir.`,
    addDrink: '+ Añadir otra bebida',
    bedtimeLabel: 'Hora de dormir',
    resultLabel: (bedClock) => `Aún en tu cuerpo a la hora de dormir (${bedClock})`,
    underMg: (marker, clock) => `Por debajo de ${marker} mg desde aproximadamente las ${clock}.`,
    doesntDrop: (marker, clock, hrs) => `No baja de ${marker} mg hasta aproximadamente las ${clock}, ${hrs} después de la hora de dormir.`,
    sixHourNote: (clock) => `La pauta de higiene del sueño de las 6 horas sitúa la última toma a las ${clock}.`,
    bedtimeChartLabel: 'Hora de dormir',
    chartAria: (peakMg, atBedMg) => `Nivel de cafeína a lo largo del tiempo: ${peakMg} en el pico, ${atBedMg} a la hora de dormir`,
    chartCaption: (hrs) =>
      `Miligramos estimados de cafeína en tu cuerpo, suponiendo que cada bebida se absorbe nada más terminarla y se reduce a la mitad cada ${hrs}. Los niveles reales alcanzan su pico entre 30 y 120 minutos después de beberla.`,
  },
  de: {
    title: 'Deine Getränke und deine Schlafenszeit',
    drinkLabel: 'Getränk',
    sizeLabel: 'Größe',
    timeLabel: 'Uhrzeit',
    removeAria: (name) => `${name} entfernen`,
    rowNote: (mgDrunk, mgAtBed) => `≈ ${mgDrunk} beim Trinken, ${mgAtBed} verbleiben zur Schlafenszeit.`,
    rowNoteLatest: (clock, marker) => `Allein müsste es bis ${clock} getrunken werden, um bis zur Schlafenszeit unter ${marker} mg zu bleiben.`,
    addDrink: '+ Weiteres Getränk hinzufügen',
    bedtimeLabel: 'Schlafenszeit',
    resultLabel: (bedClock) => `Noch im Körper zur Schlafenszeit (${bedClock})`,
    underMg: (marker, clock) => `Ab etwa ${clock} unter ${marker} mg.`,
    doesntDrop: (marker, clock, hrs) => `Fällt erst gegen ${clock} unter ${marker} mg, ${hrs} nach der Schlafenszeit.`,
    sixHourNote: (clock) => `Die 6-Stunden-Regel der Schlafhygiene legt die letzte Tasse auf ${clock}.`,
    bedtimeChartLabel: 'Schlafenszeit',
    chartAria: (peakMg, atBedMg) => `Koffeinspiegel im Zeitverlauf: ${peakMg} auf dem Höhepunkt, ${atBedMg} zur Schlafenszeit`,
    chartCaption: (hrs) =>
      `Geschätzte Milligramm Koffein im Körper, unter der Annahme, dass jedes Getränk sofort nach dem Trinken aufgenommen wird und sich alle ${hrs} halbiert. Die tatsächlichen Werte erreichen ihren Höhepunkt 30–120 Minuten nach dem Trinken.`,
  },
  fr: {
    title: 'Vos boissons et votre heure de coucher',
    drinkLabel: 'Boisson',
    sizeLabel: 'Taille',
    timeLabel: 'Heure',
    removeAria: (name) => `Supprimer ${name}`,
    rowNote: (mgDrunk, mgAtBed) => `≈ ${mgDrunk} au moment de la boire, ${mgAtBed} restant au coucher.`,
    rowNoteLatest: (clock, marker) => `À elle seule, elle devrait être bue avant ${clock} pour rester sous ${marker} mg au coucher.`,
    addDrink: '+ Ajouter une autre boisson',
    bedtimeLabel: 'Heure de coucher',
    resultLabel: (bedClock) => `Encore présent dans l'organisme au coucher (${bedClock})`,
    underMg: (marker, clock) => `Sous ${marker} mg à partir d'environ ${clock}.`,
    doesntDrop: (marker, clock, hrs) => `Ne passe pas sous ${marker} mg avant environ ${clock}, soit ${hrs} après le coucher.`,
    sixHourNote: (clock) => `La règle d'hygiène du sommeil des 6 heures place la dernière prise à ${clock}.`,
    bedtimeChartLabel: 'Coucher',
    chartAria: (peakMg, atBedMg) => `Taux de caféine dans le temps : ${peakMg} au pic, ${atBedMg} au coucher`,
    chartCaption: (hrs) =>
      `Milligrammes estimés de caféine dans l'organisme, en supposant que chaque boisson est absorbée dès qu'elle est bue et diminue de moitié toutes les ${hrs}. Les taux réels atteignent leur pic 30 à 120 minutes après la consommation.`,
  },
};

export interface GrindChartStrings {
  intro: string;
  tableAria: string;
  caption: string;
  colMethod: string;
  colGrind: string;
  colSize: string;
  colRatio: string;
  colExample: string;
  colTemp: string;
  colTime: string;
  suitedHeading: (methodName: string) => string;
  openInRatioCalc: string;
  noDataset: string;
  noneListed: (bandLabel: string) => string;
  countListed: (suited: number, total: number, bandLabel: string) => string;
}

export const GRIND_CHART_STRINGS: Record<Locale, GrindChartStrings> = {
  es: {
    intro: 'Puntos de partida por método de preparación. Ajusta al gusto a partir de aquí.',
    tableAria: 'Tabla (se desplaza lateralmente en pantallas pequeñas)',
    caption:
      'Los tamaños de partícula son objetivos aproximados, no mediciones de laboratorio. Los ratios son café a agua por peso (espresso: café a líquido de salida). Las cantidades de ejemplo usan la dosis individual típica de cada método.',
    colMethod: 'Método',
    colGrind: 'Molienda',
    colSize: 'Tamaño aprox.',
    colRatio: 'Ratio',
    colExample: 'Ejemplo',
    colTemp: 'Temp. del agua',
    colTime: 'Tiempo',
    suitedHeading: (methodName) => `${methodName}: molinillos que lo cubren`,
    openInRatioCalc: 'Abrir en la calculadora de ratio',
    noDataset: 'El conjunto de datos de molinillos no está cargado en esta versión.',
    noneListed: (bandLabel) => `Ningún molinillo de nuestros datos indica un ${bandLabel.toLowerCase()}.`,
    countListed: (suited, total, bandLabel) => `${suited} de ${total} molinillos indican un ${bandLabel.toLowerCase()}.`,
  },
  de: {
    intro: 'Ausgangswerte pro Zubereitungsmethode. Von hier aus nach Geschmack anpassen.',
    tableAria: 'Tabelle (lässt sich auf kleinen Bildschirmen seitlich scrollen)',
    caption:
      'Partikelgrößen sind grobe Richtwerte, keine Labormessungen. Verhältnisse sind Kaffee zu Wasser nach Gewicht (Espresso: Kaffee zur ausgegebenen Flüssigkeit). Beispielmengen verwenden die typische Einzeldosis jeder Methode.',
    colMethod: 'Zubereitungsmethode',
    colGrind: 'Mahlgrad',
    colSize: 'Ungefähre Größe',
    colRatio: 'Verhältnis',
    colExample: 'Beispiel',
    colTemp: 'Wassertemperatur',
    colTime: 'Brühzeit',
    suitedHeading: (methodName) => `${methodName}: Mühlen, die das abdecken`,
    openInRatioCalc: 'Im Verhältnis-Rechner öffnen',
    noDataset: 'Der Mühlen-Datensatz ist in diesem Build nicht geladen.',
    noneListed: (bandLabel) => `Keine Mühle in unseren Daten nennt einen ${bandLabel}.`,
    countListed: (suited, total, bandLabel) => `${suited} von ${total} Mühlen nennen einen ${bandLabel}.`,
  },
  fr: {
    intro: 'Points de départ par méthode de préparation. Ajustez au goût à partir de là.',
    tableAria: 'Tableau (défile latéralement sur les petits écrans)',
    caption:
      "Les tailles de particules sont des objectifs approximatifs, pas des mesures de laboratoire. Les ratios sont café-eau par poids (espresso : café au liquide obtenu). Les quantités d'exemple utilisent la dose individuelle typique de chaque méthode.",
    colMethod: 'Méthode',
    colGrind: 'Mouture',
    colSize: 'Taille approx.',
    colRatio: 'Ratio',
    colExample: 'Exemple',
    colTemp: "Temp. de l'eau",
    colTime: 'Temps',
    suitedHeading: (methodName) => `${methodName} : moulins qui le couvrent`,
    openInRatioCalc: 'Ouvrir dans le calculateur de ratio',
    noDataset: "Le jeu de données des moulins n'est pas chargé dans cette version.",
    noneListed: (bandLabel) => `Aucun moulin de nos données n'indique une ${bandLabel.toLowerCase()}.`,
    countListed: (suited, total, bandLabel) => `${suited} moulins sur ${total} indiquent une ${bandLabel.toLowerCase()}.`,
  },
};

export interface GrindConverterStrings {
  noDataset: string;
  yourGrinder: string;
  range: string;
  positionPrefix: string;
  positionSuffix: (microns: number) => string;
  finer: (microns: number) => string;
  coarser: (microns: number) => string;
  tableAria: string;
  caption: string;
  colGrinder: string;
  colRange: (bandLabel: string) => string;
  colStart: string;
  noMatches: (bandLabel: string, microns: number) => string;
  whereFine: string;
  whereCoarse: string;
  whereFinerMid: string;
  whereCoarserMid: string;
  whereMid: string;
}

export const GRIND_CONVERTER_STRINGS: Record<Locale, GrindConverterStrings> = {
  es: {
    noDataset: 'El conjunto de datos de molinillos no está cargado en esta versión, así que el convertidor aún no tiene nada que comparar.',
    yourGrinder: 'Tu molinillo',
    range: 'Rango',
    positionPrefix: 'Dónde estás ahora dentro de ese rango: ',
    positionSuffix: (microns) => ` (≈ ${microns} µm)`,
    finer: (microns) => `Más fino (${microns} µm)`,
    coarser: (microns) => `Más grueso (${microns} µm)`,
    tableAria: 'Ajustes equivalentes (se desplaza lateralmente)',
    caption: 'Equivalencias aproximadas según la posición dentro del rango propio de cada molinillo. Úsalo como primer ajuste y luego corrige al gusto.',
    colGrinder: 'Molinillo',
    colRange: (bandLabel) => `Su ${bandLabel.toLowerCase()}`,
    colStart: 'Empieza alrededor de',
    noMatches: (bandLabel, microns) => `Ningún otro molinillo de los datos indica un ${bandLabel.toLowerCase()} que llegue a ≈ ${microns} µm.`,
    whereFine: 'extremo fino',
    whereCoarse: 'extremo grueso',
    whereFinerMid: 'lado más fino del medio',
    whereCoarserMid: 'lado más grueso del medio',
    whereMid: 'medio',
  },
  de: {
    noDataset: 'Der Mühlen-Datensatz ist in diesem Build nicht geladen, daher hat der Umrechner noch nichts zum Vergleichen.',
    yourGrinder: 'Deine Mühle',
    range: 'Bereich',
    positionPrefix: 'Wo du gerade in diesem Bereich stehst: ',
    positionSuffix: (microns) => ` (≈ ${microns} µm)`,
    finer: (microns) => `Feiner (${microns} µm)`,
    coarser: (microns) => `Gröber (${microns} µm)`,
    tableAria: 'Entsprechende Einstellungen (lässt sich seitlich scrollen)',
    caption: 'Ungefähre Entsprechungen nach Position innerhalb des eigenen Bereichs jeder Mühle. Als ersten Ausgangswert verwenden, dann nach Geschmack anpassen.',
    colGrinder: 'Mühle',
    colRange: (bandLabel) => `Ihr ${bandLabel}`,
    colStart: 'Start bei etwa',
    noMatches: (bandLabel, microns) => `Keine andere Mühle im Datensatz nennt einen ${bandLabel}, der ≈ ${microns} µm erreicht.`,
    whereFine: 'feines Ende',
    whereCoarse: 'grobes Ende',
    whereFinerMid: 'feinere Seite der Mitte',
    whereCoarserMid: 'gröbere Seite der Mitte',
    whereMid: 'Mitte',
  },
  fr: {
    noDataset: "Le jeu de données des moulins n'est pas chargé dans cette version, donc le convertisseur n'a encore rien à comparer.",
    yourGrinder: 'Votre moulin',
    range: 'Plage',
    positionPrefix: 'Où vous en êtes dans cette plage : ',
    positionSuffix: (microns) => ` (≈ ${microns} µm)`,
    finer: (microns) => `Plus fin (${microns} µm)`,
    coarser: (microns) => `Plus grossier (${microns} µm)`,
    tableAria: 'Réglages équivalents (défile latéralement)',
    caption: 'Équivalences approximatives selon la position dans la plage propre à chaque moulin. À utiliser comme premier réglage, puis ajustez au goût.',
    colGrinder: 'Moulin',
    colRange: (bandLabel) => `Sa ${bandLabel.toLowerCase()}`,
    colStart: 'Commencez vers',
    noMatches: (bandLabel, microns) => `Aucun autre moulin des données n'indique une ${bandLabel.toLowerCase()} atteignant ≈ ${microns} µm.`,
    whereFine: 'extrémité fine',
    whereCoarse: 'extrémité grossière',
    whereFinerMid: 'côté plus fin du milieu',
    whereCoarserMid: 'côté plus grossier du milieu',
    whereMid: 'milieu',
  },
};

export interface DiagramFigureStrings {
  zoomInto: (title: string) => string;
  tapToZoom: string;
  zoom: string;
  download: string;
  share: string;
  close: string;
}

export const DIAGRAM_FIGURE_STRINGS: Record<Locale, DiagramFigureStrings> = {
  es: {
    zoomInto: (title) => `Ampliar ${title}`,
    tapToZoom: 'Toca para ampliar',
    zoom: 'Ampliar',
    download: 'Descargar',
    share: 'Compartir',
    close: 'Cerrar',
  },
  de: {
    zoomInto: (title) => `${title} vergrößern`,
    tapToZoom: 'Zum Vergrößern tippen',
    zoom: 'Vergrößern',
    download: 'Herunterladen',
    share: 'Teilen',
    close: 'Schließen',
  },
  fr: {
    zoomInto: (title) => `Agrandir ${title}`,
    tapToZoom: 'Toucher pour agrandir',
    zoom: 'Agrandir',
    download: 'Télécharger',
    share: 'Partager',
    close: 'Fermer',
  },
};

export interface SourcesStrings {
  heading: string;
  linksChecked: string;
  spottedSomething: string;
  sendCorrection: string;
  dateLocale: string;
}

export const SOURCES_STRINGS: Record<Locale, SourcesStrings> = {
  es: {
    heading: 'Fuentes',
    linksChecked: 'Enlaces comprobados el',
    spottedSomething: '¿Encontraste algo desactualizado?',
    sendCorrection: 'Envía una corrección',
    dateLocale: 'es-ES',
  },
  de: {
    heading: 'Quellen',
    linksChecked: 'Links geprüft am',
    spottedSomething: 'Etwas veraltet entdeckt?',
    sendCorrection: 'Korrektur einreichen',
    dateLocale: 'de-DE',
  },
  fr: {
    heading: 'Sources',
    linksChecked: 'Liens vérifiés le',
    spottedSomething: 'Vous avez repéré quelque chose de périmé ?',
    sendCorrection: 'Envoyer une correction',
    dateLocale: 'fr-FR',
  },
};

export interface ExtractionYieldStrings {
  title: string;
  presetsAriaLabel: string;
  presets: { espresso: string; pourOver: string; batchDrip: string; frenchPress: string };
  doseLabel: string;
  bevLabel: string;
  tdsLabel: string;
  outExtractionYield: string;
  outInRange: string;
  outUnder: string;
  outOver: string;
  outRatio: string;
  outRatioSub: string;
  outStrength: string;
  outStrengthInRange: string;
  outStrengthWeak: string;
  outStrengthStrong: string;
  eyAdviceUnder: string;
  eyAdviceIdeal: string;
  eyAdviceOver: string;
  tdsAdviceWeak: string;
  tdsAdviceIdeal: string;
  tdsAdviceStrong: string;
  footer: string;
}

export const EXTRACTION_YIELD_STRINGS: Record<Locale, ExtractionYieldStrings> = {
  es: {
    title: 'Calcula tu extracción',
    presetsAriaLabel: 'Recetas predefinidas',
    presets: {
      espresso: 'Espresso · 1:2',
      pourOver: 'Filtro manual · 1:16',
      batchDrip: 'Cafetera por lotes · 1:17',
      frenchPress: 'Prensa francesa · 1:15',
    },
    doseLabel: 'Dosis (café seco)',
    bevLabel: 'Peso de la bebida (líquido obtenido)',
    tdsLabel: 'TDS de un refractómetro',
    outExtractionYield: 'Rendimiento de extracción',
    outInRange: 'dentro del rango',
    outUnder: 'subextraído',
    outOver: 'sobreextraído',
    outRatio: 'Ratio',
    outRatioSub: 'dosis a bebida obtenida',
    outStrength: 'Intensidad',
    outStrengthInRange: 'dentro del rango',
    outStrengthWeak: 'débil',
    outStrengthStrong: 'fuerte',
    eyAdviceUnder: 'Subextraído: muele más fino, sube la dosis o alarga el tiempo de contacto, luego vuelve a medir.',
    eyAdviceIdeal: 'Dentro del rango de rendimiento de extracción del 18-22% del Golden Cup Standard.',
    eyAdviceOver: 'Sobreextraído: muele más grueso, baja la dosis o acorta el tiempo de contacto, luego vuelve a medir.',
    tdsAdviceWeak: 'Más débil que el objetivo de intensidad del Golden Cup Standard para café filtrado: usa más café para la misma agua, o menos agua para el mismo café.',
    tdsAdviceIdeal: 'Dentro del objetivo de intensidad del 1,15-1,35% de TDS del Golden Cup Standard para café filtrado.',
    tdsAdviceStrong: 'Más fuerte que el objetivo de intensidad del Golden Cup Standard para café filtrado: usa menos café, o más agua.',
    footer: 'Rendimiento de extracción = (TDS% × peso de la bebida) ÷ peso de la dosis. Los rangos del 18-22% de rendimiento de extracción y del 1,15-1,35% de TDS son el Golden Cup Standard de la SCA para café filtrado; el espresso es mucho más concentrado, así que la intensidad solo se evalúa contra ese rango cuando el ratio se parece al de un café filtrado (1:8 o más suave). Funciona enteramente en tu navegador.',
  },
  de: {
    title: 'Berechne deine Extraktion',
    presetsAriaLabel: 'Rezeptvorlagen',
    presets: {
      espresso: 'Espresso · 1:2',
      pourOver: 'Handfilter · 1:16',
      batchDrip: 'Filterkaffeemaschine · 1:17',
      frenchPress: 'French Press · 1:15',
    },
    doseLabel: 'Einwaage (trockener Kaffee)',
    bevLabel: 'Getränkegewicht (gewonnene Flüssigkeit)',
    tdsLabel: 'TDS vom Refraktometer',
    outExtractionYield: 'Extraktionsausbeute',
    outInRange: 'im Bereich',
    outUnder: 'unterextrahiert',
    outOver: 'überextrahiert',
    outRatio: 'Verhältnis',
    outRatioSub: 'Einwaage zu gewonnenem Getränk',
    outStrength: 'Stärke',
    outStrengthInRange: 'im Bereich',
    outStrengthWeak: 'schwach',
    outStrengthStrong: 'stark',
    eyAdviceUnder: 'Unterextrahiert: feiner mahlen, die Einwaage erhöhen oder die Kontaktzeit verlängern, dann erneut messen.',
    eyAdviceIdeal: 'Im Bereich der 18-22% Extraktionsausbeute des Golden Cup Standard.',
    eyAdviceOver: 'Überextrahiert: gröber mahlen, die Einwaage senken oder die Kontaktzeit verkürzen, dann erneut messen.',
    tdsAdviceWeak: 'Schwächer als das Stärkeziel des Golden Cup Standard für Filterkaffee: mehr Kaffee bei gleicher Wassermenge verwenden, oder weniger Wasser bei gleicher Kaffeemenge.',
    tdsAdviceIdeal: 'Im Bereich des 1,15-1,35% TDS-Stärkeziels des Golden Cup Standard für Filterkaffee.',
    tdsAdviceStrong: 'Stärker als das Stärkeziel des Golden Cup Standard für Filterkaffee: weniger Kaffee verwenden, oder mehr Wasser.',
    footer: 'Extraktionsausbeute = (TDS% × Getränkegewicht) ÷ Einwaage. Die Bereiche von 18-22% Extraktionsausbeute und 1,15-1,35% TDS sind der Golden Cup Standard der SCA für Filterkaffee; Espresso ist weit konzentrierter, daher wird die Stärke nur gegen diesen Bereich bewertet, wenn das Verhältnis wie Filterkaffee aussieht (1:8 oder schwächer). Läuft vollständig in deinem Browser.',
  },
  fr: {
    title: 'Calculez votre extraction',
    presetsAriaLabel: 'Recettes prédéfinies',
    presets: {
      espresso: 'Espresso · 1:2',
      pourOver: 'Filtre manuel · 1:16',
      batchDrip: 'Cafetière filtre · 1:17',
      frenchPress: 'Cafetière à piston · 1:15',
    },
    doseLabel: 'Dose (café sec)',
    bevLabel: "Poids de la boisson (liquide obtenu)",
    tdsLabel: "TDS d'un réfractomètre",
    outExtractionYield: "Rendement d'extraction",
    outInRange: 'dans la plage',
    outUnder: 'sous-extrait',
    outOver: 'sur-extrait',
    outRatio: 'Ratio',
    outRatioSub: 'dose à boisson obtenue',
    outStrength: 'Intensité',
    outStrengthInRange: 'dans la plage',
    outStrengthWeak: 'faible',
    outStrengthStrong: 'forte',
    eyAdviceUnder: "Sous-extrait : moulez plus fin, augmentez la dose ou prolongez le temps de contact, puis remesurez.",
    eyAdviceIdeal: "Dans la plage de rendement d'extraction de 18-22 % du Golden Cup Standard.",
    eyAdviceOver: "Sur-extrait : moulez plus grossier, réduisez la dose ou raccourcissez le temps de contact, puis remesurez.",
    tdsAdviceWeak: "Plus faible que l'intensité cible du Golden Cup Standard pour le café filtre : utilisez plus de café pour la même eau, ou moins d'eau pour le même café.",
    tdsAdviceIdeal: 'Dans la plage cible de 1,15-1,35 % de TDS du Golden Cup Standard pour le café filtre.',
    tdsAdviceStrong: "Plus fort que l'intensité cible du Golden Cup Standard pour le café filtre : utilisez moins de café, ou plus d'eau.",
    footer: "Rendement d'extraction = (TDS % × poids de la boisson) ÷ poids de la dose. Les plages de 18-22 % de rendement d'extraction et de 1,15-1,35 % de TDS sont le Golden Cup Standard de la SCA pour le café filtre ; l'espresso est bien plus concentré, donc l'intensité n'est évaluée contre cette plage que lorsque le ratio ressemble à celui d'un café filtre (1:8 ou plus léger). Fonctionne entièrement dans votre navigateur.",
  },
};

export interface EspressoTroubleshooterStrings {
  pickerTitle: string;
  notExtractionLabel: string;
  likelyCauseLabel: string;
  tryThis: string;
  pickDifferent: string;
}

export const ESPRESSO_TROUBLESHOOTER_STRINGS: Record<Locale, EspressoTroubleshooterStrings> = {
  es: {
    pickerTitle: '¿Qué está haciendo tu shot?',
    notExtractionLabel: 'No es un problema de extracción',
    likelyCauseLabel: 'Causa probable',
    tryThis: 'Prueba esto:',
    pickDifferent: '← Elige otro síntoma',
  },
  de: {
    pickerTitle: 'Was macht dein Shot?',
    notExtractionLabel: 'Kein Extraktionsproblem',
    likelyCauseLabel: 'Wahrscheinliche Ursache',
    tryThis: 'Versuche das:',
    pickDifferent: '← Anderes Symptom wählen',
  },
  fr: {
    pickerTitle: 'Que fait votre shot ?',
    notExtractionLabel: "Pas un problème d'extraction",
    likelyCauseLabel: 'Cause probable',
    tryThis: 'Essayez ceci :',
    pickDifferent: '← Choisir un autre symptôme',
  },
};

export interface DescaleGeneratorStrings {
  stateLabel: string;
  lastDescaledLabel: string;
  waterHardnessLabel: string;
  seeMap: string;
  nextDescaleLabel: string;
  daysOverdue: (n: number) => string;
  daysUntil: (n: number) => string;
  typicalInterval: (min: number, max: number) => string;
  note: string;
  addToCalendar: string;
  copyLink: string;
  linkCopied: string;
  calendarEventTitle: string;
  calendarEventDetails: (state: string, classLower: string, min: number, max: number) => string;
}

export const DESCALE_GENERATOR_STRINGS: Record<Locale, DescaleGeneratorStrings> = {
  es: {
    stateLabel: 'Tu estado',
    lastDescaledLabel: 'Última descalcificación',
    waterHardnessLabel: 'Dureza del agua',
    seeMap: 'ver el mapa',
    nextDescaleLabel: 'Próxima descalcificación',
    daysOverdue: (n) => `${n} días de retraso`,
    daysUntil: (n) => `en ${n} días`,
    typicalInterval: (min, max) => `intervalo habitual de ${min}–${max} meses`,
    note:
      'Esto es una estimación de calendario basada en la dureza mediana del agua de tu estado, no un sustituto de la propia alerta de descalcificación integrada de tu máquina (si la tiene y está ajustada a tu dureza real) ni de síntomas como flujo lento, una máquina que tarda en calentar o un café de sabor plano, cualquiera de los cuales significa descalcificar ahora, sin importar la fecha.',
    addToCalendar: 'Añadir recordatorio a Google Calendar',
    copyLink: 'Copiar enlace',
    linkCopied: 'Enlace copiado',
    calendarEventTitle: 'Descalcificar la cafetera',
    calendarEventDetails: (state, classLower, min, max) =>
      `Según la dureza típica del agua de ${state} (${classLower}): descalcifica aproximadamente cada ${min}–${max} meses.`,
  },
  de: {
    stateLabel: 'Dein Bundesstaat',
    lastDescaledLabel: 'Zuletzt entkalkt',
    waterHardnessLabel: 'Wasserhärte',
    seeMap: 'Karte ansehen',
    nextDescaleLabel: 'Nächste Entkalkung',
    daysOverdue: (n) => `${n} Tage überfällig`,
    daysUntil: (n) => `in ${n} Tagen`,
    typicalInterval: (min, max) => `typisches Intervall ${min}–${max} Monate`,
    note:
      'Dies ist eine Kalenderschätzung aus der medianen Wasserhärte deines Bundesstaats, kein Ersatz für die eigene eingebaute Entkalkungswarnung deiner Maschine (falls vorhanden und auf deine tatsächliche Härte eingestellt) oder für Symptome wie langsamen Durchlauf, eine Maschine, die langsam aufheizt, oder flach schmeckenden Kaffee – jedes davon bedeutet: jetzt entkalken, unabhängig vom Datum.',
    addToCalendar: 'Erinnerung zu Google Kalender hinzufügen',
    copyLink: 'Link kopieren',
    linkCopied: 'Link kopiert',
    calendarEventTitle: 'Kaffeemaschine entkalken',
    calendarEventDetails: (state, classLower, min, max) =>
      `Basierend auf der typischen Wasserhärte von ${state} (${classLower}): etwa alle ${min}–${max} Monate entkalken.`,
  },
  fr: {
    stateLabel: 'Votre État',
    lastDescaledLabel: 'Dernier détartrage',
    waterHardnessLabel: "Dureté de l'eau",
    seeMap: 'voir la carte',
    nextDescaleLabel: 'Prochain détartrage',
    daysOverdue: (n) => `${n} jours de retard`,
    daysUntil: (n) => `dans ${n} jours`,
    typicalInterval: (min, max) => `intervalle habituel de ${min} à ${max} mois`,
    note:
      "Il s'agit d'une estimation calendaire basée sur la dureté médiane de l'eau de votre État, pas d'un substitut à l'alerte de détartrage intégrée de votre machine (si elle en a une et qu'elle est réglée sur votre dureté réelle) ni à des symptômes comme un débit lent, une machine lente à chauffer ou un café au goût plat, qui signifient tous détartrer maintenant, quelle que soit la date.",
    addToCalendar: 'Ajouter un rappel à Google Agenda',
    copyLink: 'Copier le lien',
    linkCopied: 'Lien copié',
    calendarEventTitle: 'Détartrer la machine à café',
    calendarEventDetails: (state, classLower, min, max) =>
      `D'après la dureté typique de l'eau de ${state} (${classLower}) : détartrez environ tous les ${min}–${max} mois.`,
  },
};

export interface BurrFinderStrings {
  burrTypeLabel: string;
  either: string;
  conical: string;
  flat: string;
  burrSizeLabel: string;
  pickSize: string;
  toleranceLabel: string;
  exactOnly: string;
  within1mm: string;
  within2mm: string;
  pickSizePrompt: string;
  noMatches: string;
  compatNote: string;
}

export const BURR_FINDER_STRINGS: Record<Locale, BurrFinderStrings> = {
  es: {
    burrTypeLabel: 'Tipo de muela',
    either: 'Cualquiera',
    conical: 'Cónica',
    flat: 'Plana',
    burrSizeLabel: 'Tamaño de muela',
    pickSize: 'Elige un tamaño…',
    toleranceLabel: 'Dentro de ± mm',
    exactOnly: 'Solo tamaño exacto',
    within1mm: '±1 mm',
    within2mm: '±2 mm',
    pickSizePrompt: 'Elige un tamaño arriba, o ve directo a un molinillo que ya tengas:',
    noMatches: 'Ningún molinillo en nuestro conjunto de datos coincide con ese tipo y tamaño dentro de la tolerancia elegida. Prueba a ampliarla a ±2 mm.',
    compatNote:
      'Coincidir solo en tamaño y tipo no garantiza que una muela encaje físicamente en otro molinillo: el patrón de tornillos, la forma del eje de transmisión y el portamuelas también tienen que coincidir, y eso no está en nuestro conjunto de datos. Comprueba siempre la pieza de repuesto oficial del fabricante antes de comprar.',
  },
  de: {
    burrTypeLabel: 'Mahlwerktyp',
    either: 'Beide',
    conical: 'Kegelmahlwerk',
    flat: 'Scheibenmahlwerk',
    burrSizeLabel: 'Mahlwerkgröße',
    pickSize: 'Größe wählen…',
    toleranceLabel: 'Innerhalb ± mm',
    exactOnly: 'Nur exakte Größe',
    within1mm: '±1 mm',
    within2mm: '±2 mm',
    pickSizePrompt: 'Wähle oben eine Größe, oder springe direkt zu einer Mühle, die du schon besitzt:',
    noMatches: 'Keine Mühle in unserem Datensatz entspricht diesem Typ und dieser Größe innerhalb der gewählten Toleranz. Versuche es mit ±2 mm.',
    compatNote:
      'Eine Übereinstimmung bei Größe und Typ allein garantiert nicht, dass ein Mahlwerk physisch in eine andere Mühle passt: Lochmuster, Antriebswellenform und Mahlwerkträger müssen ebenfalls passen, und das steht nicht in unserem Datensatz. Prüfe vor dem Kauf immer die offizielle Ersatzteilnummer des Herstellers.',
  },
  fr: {
    burrTypeLabel: 'Type de meule',
    either: "L'un ou l'autre",
    conical: 'Conique',
    flat: 'Plate',
    burrSizeLabel: 'Taille de meule',
    pickSize: 'Choisir une taille…',
    toleranceLabel: 'À ± mm près',
    exactOnly: 'Taille exacte uniquement',
    within1mm: '±1 mm',
    within2mm: '±2 mm',
    pickSizePrompt: "Choisissez une taille ci-dessus, ou allez directement à un moulin que vous possédez déjà :",
    noMatches: "Aucun moulin de notre base de données ne correspond à ce type et à cette taille dans la tolérance choisie. Essayez de l'élargir à ±2 mm.",
    compatNote:
      "Faire correspondre seulement la taille et le type ne garantit pas qu'une meule s'adaptera physiquement à un autre moulin : le schéma de vis, la forme de l'arbre d'entraînement et le porte-meule doivent aussi correspondre, et cela ne figure pas dans notre base de données. Vérifiez toujours la référence de pièce officielle du fabricant avant d'acheter.",
  },
};

export interface GiftFinderStrings {
  budgetLegend: string;
  recipientLegend: string;
  resultsHeading: string;
  pickBothPrompt: string;
  grindersSubheading: string;
  noGrinderMatch: string;
  notAGrinderSubheading: string;
  compareAllLink: string;
  startOver: string;
}

export const GIFT_FINDER_STRINGS: Record<Locale, GiftFinderStrings> = {
  es: {
    budgetLegend: '1. Presupuesto',
    recipientLegend: '2. ¿Para quién es?',
    resultsHeading: 'Ideas de regalo',
    pickBothPrompt: 'Elige un presupuesto y para quién es para ver ideas.',
    grindersSubheading: 'Molinillos en este rango',
    noGrinderMatch: 'Ningún molinillo de nuestro conjunto de datos encaja exactamente en ese presupuesto; mira las ideas sin molinillo abajo, o prueba un presupuesto más alto.',
    notAGrinderSubheading: 'No es un molinillo',
    compareAllLink: 'Compara todos los molinillos de nuestro conjunto de datos',
    startOver: '← Empezar de nuevo',
  },
  de: {
    budgetLegend: '1. Budget',
    recipientLegend: '2. Für wen ist es?',
    resultsHeading: 'Geschenkideen',
    pickBothPrompt: 'Wähle ein Budget und für wen es ist, um Ideen zu sehen.',
    grindersSubheading: 'Mühlen in diesem Bereich',
    noGrinderMatch: 'Keine Mühle in unserem Datensatz passt genau zu diesem Budget; sieh dir die Nicht-Mühle-Ideen unten an oder probiere ein höheres Budget.',
    notAGrinderSubheading: 'Keine Mühle',
    compareAllLink: 'Vergleiche jede Mühle in unserem Datensatz',
    startOver: '← Von vorn beginnen',
  },
  fr: {
    budgetLegend: '1. Budget',
    recipientLegend: "2. Pour qui est-ce ?",
    resultsHeading: 'Idées cadeaux',
    pickBothPrompt: "Choisissez un budget et pour qui c'est pour voir des idées.",
    grindersSubheading: 'Moulins dans cette fourchette',
    noGrinderMatch: "Aucun moulin de notre base de données ne correspond exactement à ce budget ; voyez les idées hors moulin ci-dessous, ou essayez un budget plus élevé.",
    notAGrinderSubheading: "Ce n'est pas un moulin",
    compareAllLink: 'Comparez tous les moulins de notre base de données',
    startOver: '← Recommencer',
  },
};

export interface GrinderQuizStrings {
  q1Legend: string;
  q1Hint: string;
  q2Legend: string;
  q3Legend: string;
  q4Legend: string;
  resultsHeading: string;
  pickMethodPrompt: string;
  noMatches: string;
  bestMatch: string;
  alsoConsider: string;
  compareLink: string;
}

export const GRINDER_QUIZ_STRINGS: Record<Locale, GrinderQuizStrings> = {
  es: {
    q1Legend: '1. ¿Qué preparas?',
    q1Hint: '(elige todas las que correspondan)',
    q2Legend: '2. Presupuesto para el molinillo',
    q3Legend: '3. ¿Manual o eléctrico?',
    q4Legend: '4. ¿Qué es lo más importante?',
    resultsHeading: 'Tus coincidencias',
    pickMethodPrompt: 'Elige al menos un método de preparación para ver coincidencias.',
    noMatches:
      'Nada en nuestro conjunto de datos encaja con las cuatro respuestas. Prueba un presupuesto más alto o "Cualquiera" para manual o eléctrico. El espresso descarta molinillos que no publican un rango de espresso.',
    bestMatch: 'Mejor coincidencia',
    alsoConsider: 'También considera',
    compareLink: 'Compara sus especificaciones con otros',
  },
  de: {
    q1Legend: '1. Was brühst du?',
    q1Hint: '(wähle alles Zutreffende)',
    q2Legend: '2. Budget für die Mühle',
    q3Legend: '3. Hand- oder Elektromühle?',
    q4Legend: '4. Was ist dir am wichtigsten?',
    resultsHeading: 'Deine Treffer',
    pickMethodPrompt: 'Wähle mindestens eine Brühmethode, um Treffer zu sehen.',
    noMatches:
      'Nichts in unserem Datensatz passt zu allen vier Antworten. Versuche ein höheres Budget oder "Beide" bei Hand- oder Elektromühle. Espresso schließt Mühlen aus, die keinen Espresso-Bereich veröffentlichen.',
    bestMatch: 'Bester Treffer',
    alsoConsider: 'Auch interessant',
    compareLink: 'Spezifikationen mit anderen vergleichen',
  },
  fr: {
    q1Legend: '1. Que préparez-vous ?',
    q1Hint: '(cochez tout ce qui s’applique)',
    q2Legend: '2. Budget pour le moulin',
    q3Legend: '3. Manuel ou électrique ?',
    q4Legend: "4. Qu'est-ce qui compte le plus ?",
    resultsHeading: 'Vos correspondances',
    pickMethodPrompt: 'Choisissez au moins une méthode d’infusion pour voir des correspondances.',
    noMatches:
      "Rien dans notre base de données ne correspond aux quatre réponses. Essayez un budget plus élevé ou « L'un ou l'autre » pour manuel ou électrique. L'espresso écarte les moulins qui ne publient pas de plage espresso.",
    bestMatch: 'Meilleure correspondance',
    alsoConsider: 'À considérer aussi',
    compareLink: 'Comparer ses spécifications avec d’autres',
  },
};

type Dict = Record<'en' | Locale, ChromeStrings>;

export const CHROME_STRINGS: Dict = {
  en: {
    skipToContent: 'Skip to content',
    home: 'Home',
    nav: { grinders: 'Compare grinders', grindChart: 'Grind size chart', ratioCalculator: 'Ratio calculator', allTools: 'All tools', guides: 'Guides' },
    footer: {
      toolsHeading: 'Tools',
      aboutHeading: 'About this site',
      blurb: 'Grinder data, grind settings and brew ratios, each one dated and open to correction.',
      reportError: 'Spotted an error? Tell us.',
      buyCoffee: 'Buy us a coffee?',
      affiliateDisclosure: 'As an Amazon Associate we earn from qualifying purchases. Some links on this site are affiliate links;',
      affiliateDisclosureLink: 'read the full disclosure',
      cookieSettings: 'Cookie settings',
    },
    byline: { by: 'By', maintainedBy: 'Maintained by', published: 'Published', updated: 'Updated', howWeTest: 'How we test' },
    articleFooter: {
      affiliateNote: 'Links to retailers may be affiliate links. They never change what we recommend.',
      affiliateDisclosureLink: 'Affiliate disclosure',
      foundMistake: 'Found a mistake?',
      sendCorrection: 'Send a correction',
    },
    feedback: { question: 'Was this page useful?', yes: 'Yes', no: 'No', thanks: 'Thanks.', tellUsMore: 'Tell us what to improve' },
    languageSwitcher: { label: 'Language' },
  },
  es: {
    skipToContent: 'Ir al contenido',
    home: 'Inicio',
    nav: { grinders: 'Comparar molinillos', grindChart: 'Tabla de molienda', ratioCalculator: 'Calculadora de ratio', allTools: 'Todas las herramientas', guides: 'Guías' },
    footer: {
      toolsHeading: 'Herramientas',
      aboutHeading: 'Sobre este sitio',
      blurb: 'Datos de molinillos, ajustes de molienda y ratios de preparación, cada uno fechado y abierto a corrección.',
      reportError: '¿Has visto un error? Avísanos.',
      buyCoffee: '¿Nos invitas a un café?',
      affiliateDisclosure: 'Como afiliados de Amazon, ganamos con las compras que cumplen los requisitos. Algunos enlaces de este sitio son de afiliado;',
      affiliateDisclosureLink: 'lee el aviso completo',
      cookieSettings: 'Configuración de cookies',
    },
    byline: { by: 'Por', maintainedBy: 'Mantenido por', published: 'Publicado', updated: 'Actualizado', howWeTest: 'Cómo probamos' },
    articleFooter: {
      affiliateNote: 'Los enlaces a tiendas pueden ser de afiliado. Nunca cambian lo que recomendamos.',
      affiliateDisclosureLink: 'Aviso de afiliados',
      foundMistake: '¿Encontraste un error?',
      sendCorrection: 'Envíanos una corrección',
    },
    feedback: { question: '¿Te resultó útil esta página?', yes: 'Sí', no: 'No', thanks: 'Gracias.', tellUsMore: 'Dinos qué mejorar' },
    languageSwitcher: { label: 'Idioma' },
  },
  de: {
    skipToContent: 'Zum Inhalt springen',
    home: 'Start',
    nav: { grinders: 'Mühlen vergleichen', grindChart: 'Mahlgrad-Tabelle', ratioCalculator: 'Verhältnisrechner', allTools: 'Alle Werkzeuge', guides: 'Anleitungen' },
    footer: {
      toolsHeading: 'Werkzeuge',
      aboutHeading: 'Über diese Seite',
      blurb: 'Mühlendaten, Mahlgrad-Einstellungen und Brührverhältnisse, jeweils datiert und offen für Korrekturen.',
      reportError: 'Fehler gefunden? Sag uns Bescheid.',
      buyCoffee: 'Spendiere uns einen Kaffee?',
      affiliateDisclosure: 'Als Amazon-Partner verdienen wir an qualifizierten Käufen. Einige Links auf dieser Seite sind Affiliate-Links;',
      affiliateDisclosureLink: 'vollständigen Hinweis lesen',
      cookieSettings: 'Cookie-Einstellungen',
    },
    byline: { by: 'Von', maintainedBy: 'Gepflegt von', published: 'Veröffentlicht', updated: 'Aktualisiert', howWeTest: 'Wie wir testen' },
    articleFooter: {
      affiliateNote: 'Links zu Händlern können Affiliate-Links sein. Sie ändern nie, was wir empfehlen.',
      affiliateDisclosureLink: 'Affiliate-Hinweis',
      foundMistake: 'Fehler gefunden?',
      sendCorrection: 'Korrektur senden',
    },
    feedback: { question: 'War diese Seite hilfreich?', yes: 'Ja', no: 'Nein', thanks: 'Danke.', tellUsMore: 'Sag uns, was wir verbessern können' },
    languageSwitcher: { label: 'Sprache' },
  },
  fr: {
    skipToContent: 'Aller au contenu',
    home: 'Accueil',
    nav: { grinders: 'Comparer les moulins', grindChart: 'Tableau de mouture', ratioCalculator: 'Calculateur de ratio', allTools: 'Tous les outils', guides: 'Guides' },
    footer: {
      toolsHeading: 'Outils',
      aboutHeading: 'À propos de ce site',
      blurb: 'Données sur les moulins, réglages de mouture et ratios de préparation, chacun daté et ouvert à correction.',
      reportError: 'Une erreur repérée ? Dites-le-nous.',
      buyCoffee: 'Nous offrir un café ?',
      affiliateDisclosure: "En tant que partenaire Amazon, nous touchons une commission sur les achats éligibles. Certains liens de ce site sont des liens d'affiliation ;",
      affiliateDisclosureLink: 'lire la déclaration complète',
      cookieSettings: 'Paramètres des cookies',
    },
    byline: { by: 'Par', maintainedBy: 'Maintenu par', published: 'Publié', updated: 'Mis à jour', howWeTest: 'Comment nous testons' },
    articleFooter: {
      affiliateNote: "Les liens vers les revendeurs peuvent être des liens d'affiliation. Ils ne changent jamais ce que nous recommandons.",
      affiliateDisclosureLink: "Déclaration d'affiliation",
      foundMistake: 'Une erreur repérée ?',
      sendCorrection: 'Envoyer une correction',
    },
    feedback: { question: 'Cette page vous a-t-elle été utile ?', yes: 'Oui', no: 'Non', thanks: 'Merci.', tellUsMore: 'Dites-nous quoi améliorer' },
    languageSwitcher: { label: 'Langue' },
  },
};

export interface WaterHardnessMapStrings {
  mapTitle: string;
  tooltip: (state: string, classification: string, mgL: number) => string;
  bandLabel: Record<HardnessClass, string>;
  caption: string;
}

export const WATER_HARDNESS_MAP_STRINGS: Record<Locale, WaterHardnessMapStrings> = {
  es: {
    mapTitle: 'Dureza del agua por estado de EE. UU.',
    tooltip: (state, classification, mgL) => `${state}: ${classification} (${mgL} mg/L)`,
    bandLabel: { Soft: 'Blanda', 'Moderately hard': 'Moderadamente dura', Hard: 'Dura', 'Very hard': 'Muy dura' },
    caption: 'Un punto esquemático por estado, posicionado por centroide aproximado, no una proyección cartográfica precisa. Pasa el cursor o toca un punto para ver su valor exacto.',
  },
  de: {
    mapTitle: 'Wasserhärte nach US-Bundesstaat',
    tooltip: (state, classification, mgL) => `${state}: ${classification} (${mgL} mg/L)`,
    bandLabel: { Soft: 'Weich', 'Moderately hard': 'Mittelhart', Hard: 'Hart', 'Very hard': 'Sehr hart' },
    caption: 'Ein schematischer Punkt pro Bundesstaat, positioniert nach ungefährem Zentroid, keine präzise kartografische Projektion. Fahre mit der Maus über einen Punkt oder tippe darauf, um den genauen Wert zu sehen.',
  },
  fr: {
    mapTitle: "Dureté de l'eau par État américain",
    tooltip: (state, classification, mgL) => `${state} : ${classification} (${mgL} mg/L)`,
    bandLabel: { Soft: 'Douce', 'Moderately hard': 'Moyennement dure', Hard: 'Dure', 'Very hard': 'Très dure' },
    caption: "Un point schématique par État, positionné selon un centroïde approximatif, et non une projection cartographique précise. Survolez ou touchez un point pour voir sa valeur exacte.",
  },
};

export interface CuppingDiagramStrings {
  svgTitle: string;
  svgDesc: string;
  steps: { title: string; detail: string; sections: { name: string; sense: string }[] }[];
  scoreHeading: string;
  scoreBody: [string, string, string];
  scoreSource: string;
  figcaption: string;
}

export const CUPPING_DIAGRAM_STRINGS: Record<Locale, CuppingDiagramStrings> = {
  es: {
    svgTitle: 'Cómo funciona una cata SCA, paso a paso',
    svgDesc:
      'Paso 1: oler los posos secos, que es la sección de fragancia. Paso 2: verter agua a 93 más o menos 3 grados Celsius hasta el borde, dejar la costra de 3 a 5 minutos, romperla y desnatarla; esto es la sección de aroma. Paso 3: desde unos 70 grados, sorber de una cuchara al menos tres veces mientras se enfría, evaluando sabor, regusto, acidez, dulzor, sensación en boca e impresión general. En las cinco tazas, el catador también anota la uniformidad y los defectos. En la evaluación afectiva, cada una de las ocho secciones se puntúa de 1 a 9; todo 9 da una puntuación de 100 y todo 5 da 79, restando 2 puntos por cada taza no uniforme y 4 por cada taza defectuosa.',
    steps: [
      {
        title: 'Oler los posos secos',
        detail: '8,25 g por cada 150 ml de taza, molido al momento',
        sections: [{ name: 'Fragancia', sense: 'olfato, por la nariz' }],
      },
      {
        title: 'Verter agua a 93 ± 3 °C hasta el borde',
        detail: 'dejar la costra 3–5 min, romperla, desnatarla',
        sections: [{ name: 'Aroma', sense: 'olfato, con la costra y al romperla' }],
      },
      {
        title: 'Sorber con una cuchara mientras se enfría',
        detail: 'desde unos 70 °C, al menos tres rondas',
        sections: [
          { name: 'Sabor', sense: 'gusto + olfato desde la boca' },
          { name: 'Regusto', sense: 'gusto + olfato, después del sorbo' },
          { name: 'Acidez', sense: 'gusto (agrio)' },
          { name: 'Dulzor', sense: 'gusto u olfato' },
          { name: 'Sensación en boca', sense: 'tacto' },
          { name: 'General', sense: 'la impresión de conjunto' },
        ],
      },
    ],
    scoreHeading: 'En las 5 tazas: uniformidad y defectos',
    scoreBody: ['Cada una de las 8 secciones se puntúa de 1 a 9', 'Todo 9 = 100 · todo 5 = 79', '−2 por taza no uniforme, −4 por taza defectuosa'],
    scoreSource: 'Normas SCA 102, 103 y 104 (2024)',
    figcaption:
      'Cómo transcurre una cata bajo las normas 2024 de la SCA, y qué término corresponde a cada paso. El recuadro de puntuación se aplica a la evaluación afectiva (de calidad); la evaluación descriptiva puntúa la intensidad en una escala de 0 a 15.',
  },
  de: {
    svgTitle: 'Wie ein SCA-Cupping Schritt für Schritt abläuft',
    svgDesc:
      'Schritt 1: den trockenen Kaffeesatz riechen, das ist die Fragrance-Sektion. Schritt 2: Wasser bei 93 plus/minus 3 Grad Celsius bis zum Rand aufgießen, die Kruste 3 bis 5 Minuten stehen lassen, aufbrechen und abschöpfen; das ist die Aroma-Sektion. Schritt 3: ab etwa 70 Grad mindestens dreimal vom Löffel schlürfen, während es abkühlt, und dabei Flavor, Nachgeschmack, Säure, Süße, Mundgefühl und Gesamteindruck bewerten. Über alle fünf Tassen hinweg notiert der Verkoster auch Einheitlichkeit und Fehler. In der affektiven Bewertung wird jede der acht Sektionen von 1 bis 9 bewertet; alle 9en ergeben eine Punktzahl von 100 und alle 5en 79, minus 2 Punkte pro uneinheitlicher Tasse und 4 pro fehlerhafter Tasse.',
    steps: [
      {
        title: 'Den trockenen Kaffeesatz riechen',
        detail: '8,25 g pro 150 ml Tasse, frisch gemahlen',
        sections: [{ name: 'Fragrance', sense: 'Geruch, durch die Nase' }],
      },
      {
        title: 'Wasser bei 93 ± 3 °C bis zum Rand aufgießen',
        detail: 'Kruste 3–5 Min stehen lassen, aufbrechen, abschöpfen',
        sections: [{ name: 'Aroma', sense: 'Geruch, bei der Kruste und beim Aufbrechen' }],
      },
      {
        title: 'Vom Löffel schlürfen, während es abkühlt',
        detail: 'ab etwa 70 °C, mindestens drei Runden',
        sections: [
          { name: 'Flavor', sense: 'Geschmack + Geruch aus dem Mund' },
          { name: 'Nachgeschmack', sense: 'Geschmack + Geruch, nach dem Schluck' },
          { name: 'Säure', sense: 'Geschmack (sauer)' },
          { name: 'Süße', sense: 'Geschmack oder Geruch' },
          { name: 'Mundgefühl', sense: 'Tastsinn' },
          { name: 'Gesamteindruck', sense: 'der Gesamteindruck' },
        ],
      },
    ],
    scoreHeading: 'Über 5 Tassen: Einheitlichkeit und Fehler',
    scoreBody: ['Jede der 8 Sektionen wird von 1 bis 9 bewertet', 'Alle 9en = 100 · alle 5en = 79', '−2 pro uneinheitlicher Tasse, −4 pro fehlerhafter Tasse'],
    scoreSource: 'SCA-Standards 102, 103 und 104 (2024)',
    figcaption:
      'Wie ein Cupping nach den SCA-Standards von 2024 abläuft, und welcher Begriff zu welchem Schritt gehört. Das Punktekästchen gilt für die affektive (Qualitäts-)Bewertung; die deskriptive Bewertung bewertet die Intensität stattdessen auf einer Skala von 0 bis 15.',
  },
  fr: {
    svgTitle: 'Comment se déroule un cupping SCA, étape par étape',
    svgDesc:
      "Étape 1 : sentir le marc sec, c'est la section fragrance. Étape 2 : verser l'eau à 93 plus ou moins 3 degrés Celsius jusqu'au bord, laisser la croûte 3 à 5 minutes, la rompre et l'écumer ; c'est la section arôme. Étape 3 : à partir d'environ 70 degrés, aspirer à la cuillère au moins trois fois en refroidissant, en évaluant la saveur, l'arrière-goût, l'acidité, la douceur, la sensation en bouche et l'impression générale. Sur les cinq tasses, le dégustateur note aussi l'uniformité et les défauts. Dans l'évaluation affective, chacune des huit sections est notée de 1 à 9 ; tous les 9 donnent un score de 100 et tous les 5 donnent 79, moins 2 points par tasse non uniforme et 4 par tasse défectueuse.",
    steps: [
      {
        title: 'Sentir le marc sec',
        detail: '8,25 g pour 150 ml de tasse, moulu sur le moment',
        sections: [{ name: 'Fragrance', sense: "odorat, par le nez" }],
      },
      {
        title: "Verser l'eau à 93 ± 3 °C jusqu'au bord",
        detail: 'laisser la croûte 3–5 min, la rompre, l’écumer',
        sections: [{ name: 'Arôme', sense: "odorat, à la croûte et en la rompant" }],
      },
      {
        title: 'Aspirer à la cuillère en refroidissant',
        detail: "à partir d'environ 70 °C, au moins trois tours",
        sections: [
          { name: 'Saveur', sense: 'goût + odorat depuis la bouche' },
          { name: 'Arrière-goût', sense: 'goût + odorat, après la gorgée' },
          { name: 'Acidité', sense: 'goût (acide)' },
          { name: 'Douceur', sense: 'goût ou odorat' },
          { name: 'Sensation en bouche', sense: 'toucher' },
          { name: 'Impression générale', sense: "l'impression d'ensemble" },
        ],
      },
    ],
    scoreHeading: 'Sur les 5 tasses : uniformité et défauts',
    scoreBody: ['Chacune des 8 sections est notée de 1 à 9', 'Tous les 9 = 100 · tous les 5 = 79', '−2 par tasse non uniforme, −4 par tasse défectueuse'],
    scoreSource: 'Normes SCA 102, 103 et 104 (2024)',
    figcaption:
      "Comment se déroule un cupping selon les normes 2024 de la SCA, et à quelle étape correspond chaque terme. L'encadré de notation s'applique à l'évaluation affective (qualité) ; l'évaluation descriptive note l'intensité sur une échelle de 0 à 15 à la place.",
  },
};

/**
 * GrinderTable.astro, AffiliateLink.astro and RegionSwitch.astro locale support (batch 30), added
 * to unblock espresso-vs-pour-over-grind and best-coffee-grinders. Same pattern as the other
 * component dictionaries above: an optional `locale?: Locale` prop, unset renders exactly as
 * before. Grinder names, brands, models, categories' raw dataset ids and `step_note`/`best_for`
 * free text stay in English throughout, per the standing convention (raw dataset fields are never
 * translated); only this component's own chrome (column headers, the fixed category/adjustment
 * label map, the score-criteria labels/blurbs, the "where to buy"/"no store link" text and the
 * score footnote) is translated here.
 */
export interface GrinderTableStrings {
  columns: {
    grinder: string;
    price: string;
    ukPrice: string;
    euPrice: string;
    type: string;
    burrs: string;
    espressoUm: string;
    filterUm: string;
    coarseUm: string;
    overall: string;
    whereToBuy: string;
  };
  notARatingNote: string;
  categoryLabel: Record<Grinder['category'], string>;
  adjustmentLabel: Record<Grinder['adjustment_type'], string>;
  noStoreLink: string;
  emptyDefault: string;
  scoreCriteria: Record<'coverage' | 'adjustment' | 'burrSize', { label: string; blurb: string }>;
  overallScoreLabel: string;
  scoreFootnote: { text: string; linkText: string };
  /** "of 5" as used in a cup-score aria-label, e.g. "Burr size: 4 {ofFive}". */
  ofFive: string;
}

export const GRINDER_TABLE_STRINGS: Record<Locale, GrinderTableStrings> = {
  es: {
    columns: {
      grinder: 'Molinillo',
      price: 'Precio',
      ukPrice: 'Precio en el Reino Unido',
      euPrice: 'Precio en la UE',
      type: 'Tipo',
      burrs: 'Muelas',
      espressoUm: 'Espresso µm',
      filterUm: 'Filtro µm',
      coarseUm: 'Grueso µm',
      overall: 'General',
      whereToBuy: 'Dónde comprar',
    },
    notARatingNote: 'no es una reseña',
    categoryLabel: { hand: 'Manual', 'single-dose': 'Dosis única', 'hopper-electric': 'Eléctrico con tolva' },
    adjustmentLabel: { stepless: 'Sin escalones', 'stepped-clicks': 'Con clics', 'numbered-dial': 'Dial numerado', hybrid: 'Híbrido' },
    noStoreLink: 'Aún sin enlace de tienda',
    emptyDefault: 'Ningún molinillo del conjunto de datos actual coincide con este grupo todavía.',
    scoreCriteria: {
      coverage: {
        label: 'Cobertura de rango de molienda',
        blurb: 'Cuántos de los objetivos por método de preparación de nuestra tabla de tamaños de molienda cubren los rangos de este molinillo.',
      },
      adjustment: {
        label: 'Precisión de ajuste',
        blurb:
          'Según el mecanismo: los molinillos sin escalones e híbridos pueden ajustarse entre posiciones fijas; los de dial numerado y de clics solo se mueven entre ellas.',
      },
      burrSize: {
        label: 'Tamaño de muela',
        blurb: 'Diámetro de muela en escala frente a la muela más pequeña y más grande de nuestro conjunto de datos.',
      },
    },
    overallScoreLabel: 'Puntuación general de ficha técnica',
    scoreFootnote: {
      text: 'La puntuación es una puntuación de ficha técnica de 0 a 5 calculada a partir de campos del conjunto de datos (cobertura de rango de molienda, mecanismo de ajuste, tamaño de muela). No es una reseña práctica.',
      linkText: 'Cómo la calculamos',
    },
    ofFive: 'de 5',
  },
  de: {
    columns: {
      grinder: 'Mühle',
      price: 'Preis',
      ukPrice: 'Preis in UK',
      euPrice: 'Preis in der EU',
      type: 'Typ',
      burrs: 'Mahlwerk',
      espressoUm: 'Espresso µm',
      filterUm: 'Filter µm',
      coarseUm: 'Grob µm',
      overall: 'Gesamt',
      whereToBuy: 'Wo kaufen',
    },
    notARatingNote: 'keine Rezension',
    categoryLabel: { hand: 'Handmühle', 'single-dose': 'Single-Dose', 'hopper-electric': 'Elektrisch mit Bohnenbehälter' },
    adjustmentLabel: { stepless: 'Stufenlos', 'stepped-clicks': 'Gestuft (Klicks)', 'numbered-dial': 'Nummerierter Drehregler', hybrid: 'Hybrid' },
    noStoreLink: 'Noch kein Shop-Link',
    emptyDefault: 'Keine Mühle im aktuellen Datensatz passt bisher zu dieser Gruppe.',
    scoreCriteria: {
      coverage: {
        label: 'Mahlbereichsabdeckung',
        blurb: 'Wie viele der Brühmethoden-Zielwerte aus unserer Mahlgrad-Tabelle die Bereiche dieser Mühle abdecken.',
      },
      adjustment: {
        label: 'Einstellpräzision',
        blurb:
          'Nach Mechanismus: Stufenlose und hybride Mühlen lassen sich zwischen festen Positionen einstellen; Mühlen mit nummeriertem Drehregler oder Klick-Stufen bewegen sich nur zwischen ihnen.',
      },
      burrSize: {
        label: 'Mahlwerksgröße',
        blurb: 'Mahlwerksdurchmesser skaliert gegen das kleinste und größte Mahlwerk in unserem Datensatz.',
      },
    },
    overallScoreLabel: 'Gesamter Spezifikations-Score',
    scoreFootnote: {
      text: 'Der Score ist ein aus Datensatzfeldern berechneter Spezifikations-Score von 0 bis 5 (Mahlbereichsabdeckung, Einstellmechanismus, Mahlwerksgröße). Er ist kein praktischer Test.',
      linkText: 'Wie wir ihn berechnen',
    },
    ofFive: 'von 5',
  },
  fr: {
    columns: {
      grinder: 'Moulin',
      price: 'Prix',
      ukPrice: 'Prix au Royaume-Uni',
      euPrice: 'Prix dans l’UE',
      type: 'Type',
      burrs: 'Meules',
      espressoUm: 'Espresso µm',
      filterUm: 'Filtre µm',
      coarseUm: 'Grossier µm',
      overall: 'Note globale',
      whereToBuy: 'Où acheter',
    },
    notARatingNote: "pas un avis",
    categoryLabel: { hand: 'Manuel', 'single-dose': 'Dose unique', 'hopper-electric': 'Électrique à trémie' },
    adjustmentLabel: { stepless: 'Sans crans', 'stepped-clicks': 'À crans', 'numbered-dial': 'Molette numérotée', hybrid: 'Hybride' },
    noStoreLink: 'Pas encore de lien boutique',
    emptyDefault: "Aucun moulin du jeu de données actuel ne correspond encore à ce groupe.",
    scoreCriteria: {
      coverage: {
        label: 'Couverture de la plage de mouture',
        blurb: "Combien des cibles par méthode d'infusion de notre tableau des tailles de mouture les plages de ce moulin couvrent.",
      },
      adjustment: {
        label: "Précision de réglage",
        blurb:
          "Selon le mécanisme : les moulins sans crans et hybrides peuvent se régler entre des positions fixes ; les moulins à molette numérotée et à crans ne se déplacent qu'entre elles.",
      },
      burrSize: {
        label: 'Taille des meules',
        blurb: "Diamètre des meules mis à l'échelle entre la plus petite et la plus grande meule de notre jeu de données.",
      },
    },
    overallScoreLabel: 'Note globale de fiche technique',
    scoreFootnote: {
      text: "La note est une note de fiche technique de 0 à 5 calculée à partir de champs du jeu de données (couverture de plage de mouture, mécanisme de réglage, taille des meules). Ce n'est pas un essai pratique.",
      linkText: 'Comment nous la calculons',
    },
    ofFive: 'sur 5',
  },
};

export interface AffiliateLinkStrings {
  mark: string;
  markTitle: string;
}

export const AFFILIATE_LINK_STRINGS: Record<Locale, AffiliateLinkStrings> = {
  es: {
    mark: '(afiliado)',
    markTitle: 'Es posible que ganemos una comisión si compras a través de este enlace. Nunca cambia lo que recomendamos.',
  },
  de: {
    mark: '(Partnerlink)',
    markTitle: 'Wir erhalten möglicherweise eine Provision, wenn du über diesen Link kaufst. Das ändert nie, was wir empfehlen.',
  },
  fr: {
    mark: '(affilié)',
    markTitle: 'Nous pouvons toucher une commission si vous achetez via ce lien. Cela ne change jamais ce que nous recommandons.',
  },
};

export interface RegionSwitchStrings {
  storeLinksAreFor: string;
  switchTo: string;
}

export const REGION_SWITCH_STRINGS: Record<Locale, RegionSwitchStrings> = {
  es: { storeLinksAreFor: 'Los enlaces de tienda son para', switchTo: 'Cambiar a' },
  de: { storeLinksAreFor: 'Shop-Links gelten für', switchTo: 'Wechseln zu' },
  fr: { storeLinksAreFor: 'Les liens boutique concernent', switchTo: 'Passer à' },
};

export interface GrinderZeroDiagramStrings {
  svgDesc: string;
  kissingPointLabel: string;
  kissingPointSub: string;
  backOff: string;
  backOffSub: string;
  workingRange: string;
  workingRangeSub: string;
  finer: string;
  coarser: string;
}

export const GRINDER_ZERO_DIAGRAM_STRINGS: Record<Locale, GrinderZeroDiagramStrings> = {
  es: {
    svgDesc:
      'Diagrama de la puesta a cero de un molinillo sin topes: gira hasta el punto de contacto donde las muelas se tocan, márcalo como cero, luego retrocede a un rango de trabajo',
    kissingPointLabel: 'Punto de contacto',
    kissingPointSub: '(las muelas se tocan) = 0',
    backOff: 'Retroceder',
    backOffSub: '~1 vuelta completa',
    workingRange: 'Rango de trabajo',
    workingRangeSub: 'fino ↔ grueso',
    finer: 'Más fino',
    coarser: 'Más grueso',
  },
  de: {
    svgDesc:
      'Diagramm zum Nullen eines stufenlosen Mahlwerks: bis zum Berührungspunkt drehen, an dem sich die Mahlscheiben berühren, als Null markieren, dann in den Arbeitsbereich zurückdrehen',
    kissingPointLabel: 'Berührungspunkt',
    kissingPointSub: '(Mahlscheiben berühren sich) = 0',
    backOff: 'Zurückdrehen',
    backOffSub: '~1 volle Umdrehung',
    workingRange: 'Arbeitsbereich',
    workingRangeSub: 'fein ↔ grob',
    finer: 'Feiner',
    coarser: 'Gröber',
  },
  fr: {
    svgDesc:
      "Diagramme de mise à zéro d'un moulin sans butée : tourner jusqu'au point de contact où les meules se touchent, le marquer comme zéro, puis reculer vers une plage de travail",
    kissingPointLabel: 'Point de contact',
    kissingPointSub: '(les meules se touchent) = 0',
    backOff: 'Reculer',
    backOffSub: '~1 tour complet',
    workingRange: 'Plage de travail',
    workingRangeSub: 'fin ↔ grossier',
    finer: 'Plus fin',
    coarser: 'Plus grossier',
  },
};

/**
 * EspressoDiagram.astro locale support, added to unblock what-is-espresso. Same pattern: an
 * optional `locale?: Locale` prop, unset renders exactly as before. The underlying WBC rule
 * numbers/units are not translated (they're the cited standard's own figures); the chrome and
 * section labels are.
 */
export interface EspressoDiagramStrings {
  svgTitle: string;
  svgDesc: string;
  brewingLabel: string;
  pressureValue: string;
  pressureLabel: string;
  tempValue: string;
  tempLabel: string;
  portafilterLabel: string;
  oneSide: [string, string, string];
  otherSide: [string, string, string];
  inCupLabel: string;
  cremaLabel: string;
  cremaSub: [string, string];
  volume: string;
  volumeSub: string;
  doseNote: [string, string];
  milkLabel: string;
  singleShot: [string, string];
  steamedMilk: [string, string];
  latteArt: [string, string, string];
  source: string;
}

export const ESPRESSO_DIAGRAM_STRINGS: Record<Locale, EspressoDiagramStrings> = {
  es: {
    svgTitle: 'Qué cuenta como un espresso según las reglas del Campeonato Mundial de Barismo 2026',
    svgDesc:
      'El agua a entre 90,5 y 96 grados Celsius (195 a 205 Fahrenheit) y entre 8,5 y 9,5 bar pasa por el café molido en un lado de un portafiltro doble, en una extracción continua. El resultado son unos 30 ml (1 onza líquida) de espresso, con crema presente y sin cortes en su cobertura. Las reglas no fijan la dosis. Una bebida con leche es un solo shot de ese espresso más leche vaporizada. Las alturas de las capas no están a escala.',
    brewingLabel: '1 · EXTRACCIÓN',
    pressureValue: '8,5–9,5 bar',
    pressureLabel: 'presión de extracción de la máquina',
    tempValue: '90,5–96 °C',
    tempLabel: 'temp. de extracción (195–205 °F)',
    portafilterLabel: 'portafiltro doble',
    oneSide: ['un lado,', 'una extracción', 'continua'],
    otherSide: ['el otro lado:', 'no forma parte', 'de este shot'],
    inCupLabel: '2 · EN LA TAZA',
    cremaLabel: 'Crema',
    cremaSub: ['presente, sin cortes', 'en la cobertura'],
    volume: '≈30 ml',
    volumeSub: '(aprox. 1 oz líquida)',
    doseNote: ['La dosis no está fija: «El espresso puede prepararse', 'con distintas cantidades de café».'],
    milkLabel: '3 · LA BEBIDA CON LECHE',
    singleShot: ['1 shot', 'simple'],
    steamedMilk: ['leche', 'vaporizada'],
    latteArt: ['arte latte o un', 'círculo blanco', 'central permitido'],
    source: 'Fuente: Reglas Oficiales WBC 2026, secciones 3.1–3.2. Las capas no están a escala.',
  },
  de: {
    svgTitle: 'Was nach den Regeln der World Barista Championship 2026 als Espresso zählt',
    svgDesc:
      'Wasser mit 90,5 bis 96 Grad Celsius (195 bis 205 Fahrenheit) und 8,5 bis 9,5 bar fließt in einer durchgehenden Extraktion durch gemahlenen Kaffee auf einer Seite eines doppelten Siebträgers. Das Ergebnis sind etwa 30 ml (1 Flüssigunze) Espresso mit vorhandener Crema ohne Unterbrechung. Die Dosierung ist nicht festgelegt. Ein Milchgetränk besteht aus einem einzelnen Shot dieses Espressos plus aufgeschäumter Milch. Die Schichthöhen sind nicht maßstabsgetreu.',
    brewingLabel: '1 · EXTRAKTION',
    pressureValue: '8,5–9,5 bar',
    pressureLabel: 'Brühdruck der Maschine',
    tempValue: '90,5–96 °C',
    tempLabel: 'Brühtemperatur (195–205 °F)',
    portafilterLabel: 'doppelter Siebträger',
    oneSide: ['eine Seite,', 'eine durchgehende', 'Extraktion'],
    otherSide: ['andere Seite:', 'nicht Teil', 'dieses Shots'],
    inCupLabel: '2 · IN DER TASSE',
    cremaLabel: 'Crema',
    cremaSub: ['vorhanden, ohne', 'Unterbrechung'],
    volume: '≈30 ml',
    volumeSub: '(ca. 1 fl oz)',
    doseNote: ['Die Dosierung ist nicht festgelegt: „Espresso kann mit', 'unterschiedlichen Kaffeemengen zubereitet werden."'],
    milkLabel: '3 · DAS MILCHGETRÄNK',
    singleShot: ['1 einzelner', 'Shot'],
    steamedMilk: ['aufgeschäumte', 'Milch'],
    latteArt: ['Latte Art oder ein', 'weißer zentraler', 'Kreis erlaubt'],
    source: 'Quelle: WBC Official Rules 2026, Abschnitte 3.1–3.2. Schichthöhen nicht maßstabsgetreu.',
  },
  fr: {
    svgTitle: "Ce qui compte comme un espresso selon les règles du Championnat du monde de barista 2026",
    svgDesc:
      "L'eau à 90,5–96 degrés Celsius (195–205 Fahrenheit) et 8,5–9,5 bar traverse le café moulu d'un côté d'un porte-filtre double, en une extraction continue. Le résultat est environ 30 ml (1 once liquide) d'espresso, avec de la crema présente et sans rupture dans sa couverture. Les règles ne fixent pas la dose. Une boisson lactée est un shot simple de cet espresso plus du lait vapeur. Les hauteurs des couches ne sont pas à l'échelle.",
    brewingLabel: '1 · EXTRACTION',
    pressureValue: '8,5–9,5 bar',
    pressureLabel: "pression d'extraction de la machine",
    tempValue: '90,5–96 °C',
    tempLabel: "température d'extraction (195–205 °F)",
    portafilterLabel: 'porte-filtre double',
    oneSide: ['un côté,', 'une extraction', 'continue'],
    otherSide: ['autre côté :', 'ne fait pas partie', 'de ce shot'],
    inCupLabel: '2 · DANS LA TASSE',
    cremaLabel: 'Crema',
    cremaSub: ['présente, sans rupture', 'de couverture'],
    volume: '≈30 ml',
    volumeSub: '(environ 1 once liquide)',
    doseNote: ["La dose n'est pas fixée : « L'espresso peut être préparé", 'avec différentes quantités de café ».'],
    milkLabel: '3 · LA BOISSON LACTÉE',
    singleShot: ['1 shot', 'simple'],
    steamedMilk: ['lait', 'vapeur'],
    latteArt: ['latte art ou un', 'cercle blanc', 'central autorisé'],
    source: 'Source : WBC Official Rules 2026, sections 3.1–3.2. Hauteurs des couches non à l\'échelle.',
  },
};

/**
 * RoastTimelineDiagram.astro locale support, added to unblock coffee-bean-and-roast-terms. Same
 * pattern. The academic citation (author names, journal, year) is not translated.
 */
export interface RoastTimelineDiagramStrings {
  svgTitle: string;
  svgDesc: string;
  heading1: string;
  body1: [string, string];
  heading2: string;
  body2: [string, string];
  startLabel: string;
  crackLabel: string;
  endLabel: string;
  figcaption: string;
}

export const ROAST_TIMELINE_DIAGRAM_STRINGS: Record<Locale, RoastTimelineDiagramStrings> = {
  es: {
    svgTitle: 'Las dos fases con nombre de un tueste de café',
    svgDesc:
      'Una línea de tiempo vertical con tres puntos: el inicio del tueste, el primer crack y el final del tueste. El segmento desde el inicio hasta el primer crack se llama «tiempo hasta el primer crack». El segmento desde el primer crack hasta el final del tueste se llama «tiempo de desarrollo». Fuente: Münchow, Alstrup, Steen y Giacalone, Beverages 6(2):29, 2020.',
    heading1: 'Tiempo hasta el primer crack',
    body1: ['Desde el inicio del tueste hasta el momento en que la presión', 'de vapor acumulada agrieta el grano.'],
    heading2: 'Tiempo de desarrollo',
    body2: ['Desde el primer crack hasta el final del', 'proceso de tueste.'],
    startLabel: 'Inicio del tueste',
    crackLabel: 'Primer crack',
    endLabel: 'Final del tueste',
    figcaption:
      'Las dos fases en las que suele dividirse un perfil de tueste. Ninguna fase tiene una duración fija: un tostador puede llegar al mismo color final con cualquier combinación de las dos, por lo que dos cafés con el mismo color de tueste aún pueden saber distinto.',
  },
  de: {
    svgTitle: 'Die zwei benannten Phasen einer Kaffeeröstung',
    svgDesc:
      'Eine vertikale Zeitlinie mit drei Punkten: Beginn der Röstung, erster Knack (First Crack) und Ende der Röstung. Der Abschnitt vom Beginn bis zum ersten Knack heißt „Zeit bis zum ersten Knack". Der Abschnitt vom ersten Knack bis zum Ende der Röstung heißt „Entwicklungszeit". Quelle: Münchow, Alstrup, Steen und Giacalone, Beverages 6(2):29, 2020.',
    heading1: 'Zeit bis zum ersten Knack',
    body1: ['Vom Beginn der Röstung bis zu dem Moment, in dem', 'angesammelter Dampfdruck die Bohne aufplatzen lässt.'],
    heading2: 'Entwicklungszeit',
    body2: ['Vom ersten Knack bis zum Ende des', 'Röstvorgangs.'],
    startLabel: 'Beginn der Röstung',
    crackLabel: 'Erster Knack',
    endLabel: 'Ende der Röstung',
    figcaption:
      'Die zwei Phasen, in die ein Röstprofil meist unterteilt wird. Keine der beiden Phasen hat eine feste Länge: Ein Röster kann dieselbe Endfarbe durch jede Kombination der beiden erreichen, weshalb zwei Kaffees mit derselben Röstfarbe trotzdem unterschiedlich schmecken können.',
  },
  fr: {
    svgTitle: "Les deux phases nommées d'une torréfaction de café",
    svgDesc:
      "Une chronologie verticale avec trois points : le début de la torréfaction, le premier crack et la fin de la torréfaction. Le segment du début au premier crack s'appelle « temps jusqu'au premier crack ». Le segment du premier crack à la fin de la torréfaction s'appelle « temps de développement ». Source : Münchow, Alstrup, Steen et Giacalone, Beverages 6(2):29, 2020.",
    heading1: 'Temps jusqu\'au premier crack',
    body1: ['Du début de la torréfaction jusqu\'au moment où la pression', 'de vapeur accumulée fait craquer le grain.'],
    heading2: 'Temps de développement',
    body2: ['Du premier crack jusqu\'à la fin du', 'processus de torréfaction.'],
    startLabel: 'Début de la torréfaction',
    crackLabel: 'Premier crack',
    endLabel: 'Fin de la torréfaction',
    figcaption:
      "Les deux phases dans lesquelles un profil de torréfaction est généralement divisé. Aucune des deux phases n'a une durée fixe : un torréfacteur peut atteindre la même couleur finale avec n'importe quelle combinaison des deux, ce qui explique pourquoi deux cafés de la même couleur de torréfaction peuvent quand même avoir un goût différent.",
  },
};

/**
 * GrinderFilter.svelte locale support, added as part of the /grinders/ Phase 2 effort (the
 * interactive comparison/filter tool on the /grinders/ hub). Reuses GRINDER_TABLE_STRINGS for the
 * fields the two components share (categoryLabel, adjustmentLabel, scoreCriteria, overallScoreLabel,
 * ofFive, columns.grinder) rather than duplicating them; everything below is net-new to this
 * component (filter legends, sort options, burr-type labels -- GrinderTable.astro doesn't filter by
 * burr type so GRINDER_TABLE_STRINGS never needed that pair -- and the comparison-panel/table chrome).
 * Same optional-locale-prop pattern: unset renders exactly as before.
 */
export interface GrinderFilterStrings {
  emptyDataset: { title: string; body: string };
  formAria: string;
  burrTypeLabel: { conical: string; flat: string };
  legends: {
    brewMethod: string;
    category: string;
    burrType: string;
    adjustment: string;
    maxPrice: string;
    minSpecScore: string;
  };
  anyMethod: string;
  maxPriceAria: string;
  anyScore: string;
  scoreOutput: (n: number) => string;
  specScoreNote: { text: string; linkText: string };
  clearFilters: string;
  resultsCount: (n: number, total: number) => string;
  sortLabel: string;
  sortOptions: {
    priceAsc: string;
    priceDesc: string;
    burrDesc: string;
    scoreDesc: string;
    coverageDesc: string;
    adjustmentDesc: string;
    burrSizeDesc: string;
    name: string;
  };
  sideBySide: string;
  specHeader: string;
  tableScrollAria: string;
  priceChecked: (date: string) => string;
  bestFor: string;
  adjustmentNotes: string;
  clearComparison: string;
  noResults: string;
  tableCaption: { micronText: string; microLinkText: string; scoreText: string; scoreLinkText: string };
  compareHidden: string;
  removeBtn: string;
  compareBtn: string;
}

export const GRINDER_FILTER_STRINGS: Record<Locale, GrinderFilterStrings> = {
  es: {
    emptyDataset: {
      title: 'El conjunto de datos de molinillos no está cargado en esta versión.',
      body: 'Añade data/grinders.json y reconstruye; esta herramienta lee cada molinillo directamente de ese archivo.',
    },
    formAria: 'Filtrar molinillos',
    burrTypeLabel: { conical: 'Cónicas', flat: 'Planas' },
    legends: {
      brewMethod: 'Método de preparación',
      category: 'Categoría',
      burrType: 'Tipo de muela',
      adjustment: 'Ajuste',
      maxPrice: 'Precio máximo:',
      minSpecScore: 'Puntuación mínima de ficha técnica',
    },
    anyMethod: 'Cualquier método',
    maxPriceAria: 'Precio máximo',
    anyScore: 'Cualquiera',
    scoreOutput: (n) => `${n}+`,
    specScoreNote: { text: 'Puntuaciones de ficha técnica, no reseñas.', linkText: 'Cómo las calculamos' },
    clearFilters: 'Borrar filtros',
    resultsCount: (n, total) => `${n} de ${total} molinillos`,
    sortLabel: 'Ordenar',
    sortOptions: {
      priceAsc: 'Precio, de menor a mayor',
      priceDesc: 'Precio, de mayor a menor',
      burrDesc: 'Tamaño de muela (mm), de mayor a menor',
      scoreDesc: 'Puntuación general, de mayor a menor',
      coverageDesc: 'Puntuación de cobertura de molienda, de mayor a menor',
      adjustmentDesc: 'Puntuación de precisión de ajuste, de mayor a menor',
      burrSizeDesc: 'Puntuación de tamaño de muela, de mayor a menor',
      name: 'Nombre',
    },
    sideBySide: 'Lado a lado',
    specHeader: 'Ficha',
    tableScrollAria: 'Tabla (se desplaza lateralmente en pantallas pequeñas)',
    priceChecked: (date) => `comprobado el ${date}`,
    bestFor: 'Recomendado para',
    adjustmentNotes: 'Notas de ajuste',
    clearComparison: 'Borrar comparación',
    noResults: 'Ningún molinillo coincide con todos esos filtros.',
    tableCaption: {
      micronText: 'Los rangos en micras (µm) son cubos aproximados e independientes para clasificar, no mediciones de laboratorio.',
      microLinkText: 'Por qué',
      scoreText: 'Las puntuaciones son puntuaciones de ficha técnica a partir de los datos, no una reseña.',
      scoreLinkText: 'Cómo las calculamos',
    },
    compareHidden: 'Comparar',
    removeBtn: 'Quitar',
    compareBtn: 'Comparar',
  },
  de: {
    emptyDataset: {
      title: 'Der Mühlen-Datensatz ist in diesem Build nicht geladen.',
      body: 'Füge data/grinders.json hinzu und baue neu; dieses Tool liest jede Mühle direkt aus dieser Datei.',
    },
    formAria: 'Mühlen filtern',
    burrTypeLabel: { conical: 'Konisch', flat: 'Flach' },
    legends: {
      brewMethod: 'Zubereitungsmethode',
      category: 'Kategorie',
      burrType: 'Mahlwerkstyp',
      adjustment: 'Einstellung',
      maxPrice: 'Höchstpreis:',
      minSpecScore: 'Mindest-Spezifikations-Score',
    },
    anyMethod: 'Beliebige Methode',
    maxPriceAria: 'Höchstpreis',
    anyScore: 'Beliebig',
    scoreOutput: (n) => `${n}+`,
    specScoreNote: { text: 'Spezifikations-Scores, keine Rezensionen.', linkText: 'Wie wir sie berechnen' },
    clearFilters: 'Filter zurücksetzen',
    resultsCount: (n, total) => `${n} von ${total} Mühlen`,
    sortLabel: 'Sortieren',
    sortOptions: {
      priceAsc: 'Preis, aufsteigend',
      priceDesc: 'Preis, absteigend',
      burrDesc: 'Mahlwerksgröße (mm), größte zuerst',
      scoreDesc: 'Gesamt-Score, höchster zuerst',
      coverageDesc: 'Mahlbereichsabdeckung, höchste zuerst',
      adjustmentDesc: 'Einstellpräzision, höchste zuerst',
      burrSizeDesc: 'Mahlwerksgröße-Score, höchster zuerst',
      name: 'Name',
    },
    sideBySide: 'Nebeneinander',
    specHeader: 'Spezifikation',
    tableScrollAria: 'Tabelle (lässt sich auf kleinen Bildschirmen seitlich scrollen)',
    priceChecked: (date) => `geprüft am ${date}`,
    bestFor: 'Geeignet für',
    adjustmentNotes: 'Einstellhinweise',
    clearComparison: 'Vergleich zurücksetzen',
    noResults: 'Keine Mühle erfüllt alle diese Filter.',
    tableCaption: {
      micronText: 'Mikrometer-Bereiche (µm) sind grobe, unabhängig eingeschätzte Buckets zum Sortieren, keine Labormessungen.',
      microLinkText: 'Warum',
      scoreText: 'Scores sind Spezifikations-Scores aus Datensatzfeldern, keine Rezension.',
      scoreLinkText: 'Wie wir sie berechnen',
    },
    compareHidden: 'Vergleichen',
    removeBtn: 'Entfernen',
    compareBtn: 'Vergleichen',
  },
  fr: {
    emptyDataset: {
      title: "Le jeu de données des moulins n'est pas chargé dans cette version.",
      body: 'Ajoutez data/grinders.json et reconstruisez ; cet outil lit chaque moulin directement depuis ce fichier.',
    },
    formAria: 'Filtrer les moulins',
    burrTypeLabel: { conical: 'Coniques', flat: 'Plates' },
    legends: {
      brewMethod: "Méthode d'infusion",
      category: 'Catégorie',
      burrType: 'Type de meules',
      adjustment: 'Réglage',
      maxPrice: 'Prix maximum :',
      minSpecScore: 'Note minimale de fiche technique',
    },
    anyMethod: 'Toute méthode',
    maxPriceAria: 'Prix maximum',
    anyScore: "N'importe laquelle",
    scoreOutput: (n) => `${n}+`,
    specScoreNote: { text: 'Notes de fiche technique, pas des avis.', linkText: 'Comment nous les calculons' },
    clearFilters: 'Effacer les filtres',
    resultsCount: (n, total) => `${n} sur ${total} moulins`,
    sortLabel: 'Trier',
    sortOptions: {
      priceAsc: 'Prix, du plus bas au plus haut',
      priceDesc: 'Prix, du plus haut au plus bas',
      burrDesc: 'Taille des meules (mm), la plus grande en premier',
      scoreDesc: 'Note globale, la plus haute en premier',
      coverageDesc: 'Note de couverture de mouture, la plus haute en premier',
      adjustmentDesc: 'Note de précision de réglage, la plus haute en premier',
      burrSizeDesc: 'Note de taille des meules, la plus haute en premier',
      name: 'Nom',
    },
    sideBySide: 'Côte à côte',
    specHeader: 'Fiche',
    tableScrollAria: 'Tableau (défile latéralement sur les petits écrans)',
    priceChecked: (date) => `vérifié le ${date}`,
    bestFor: 'Recommandé pour',
    adjustmentNotes: 'Notes de réglage',
    clearComparison: 'Effacer la comparaison',
    noResults: 'Aucun moulin ne correspond à tous ces filtres.',
    tableCaption: {
      micronText: 'Les plages en microns (µm) sont des catégories approximatives et évaluées indépendamment pour le tri, pas des mesures de laboratoire.',
      microLinkText: 'Pourquoi',
      scoreText: 'Les notes sont des notes de fiche technique calculées à partir des champs du jeu de données, pas un avis.',
      scoreLinkText: 'Comment nous les calculons',
    },
    compareHidden: 'Comparer',
    removeBtn: 'Retirer',
    compareBtn: 'Comparer',
  },
};

/**
 * src/pages/grinders/[id].astro locale support (/grinders/ Phase 2, slice 2). Covers the page's
 * templated prose: the CATEGORY/ADJUST descriptive phrases, the summary sentence, the four FAQ
 * pairs, best_for tag words, headings, table captions/labels, and the body paragraphs. Link text
 * is kept separate from its surrounding sentence fragments so the .astro template can still emit
 * real <a> elements (the dictionary never embeds markup). `listAnd` is the conjunction a locale's
 * list() helper joins the last two items with ("X, Y and Z" / "X, Y y Z" / "X, Y und Z" / "X, Y et
 * Z"). Same optional-locale-prop pattern as every other component: unset renders English, unchanged.
 */
export interface GrinderPageStrings {
  pageTitle: (name: string) => string;
  diagramTitle: (name: string) => string;
  categoryPhrase: Record<'hand' | 'single-dose' | 'hopper-electric', string>;
  /** Short head used mid-sentence (summary, similar-grinders list) -- the part before the first
   * comma/colon in adjustmentPhrase, kept separate so it doesn't have to be re-split per locale. */
  adjustmentShort: Record<'stepless' | 'stepped-clicks' | 'numbered-dial' | 'hybrid', string>;
  /** Full descriptive phrase, as used in the burrs-and-adjustment paragraph and the FAQ. */
  adjustmentPhrase: Record<'stepless' | 'stepped-clicks' | 'numbered-dial' | 'hybrid', string>;
  bestForTag: Record<string, string>;
  listAnd: string;
  shortVersionLabel: string;
  diagramNote: string;
  headings: {
    gridRanges: string;
    whichMethods: string;
    burrsAdjustment: string;
    specScores: string;
    price: string;
    similarGrinders: string;
  };
  rangesTable: { caption: string; range: string; finest: string; coarsest: string; notListed: string };
  /** The three range-table row labels ("Espresso"/"Filter"/"Coarse"), also used lowercase in the
   * "no X range" sentence -- so these are given already lowercase; capitalize for the row header. */
  rangeLabel: { espresso: string; filter: string; coarse: string };
  gridRangesAria: (name: string) => string;
  specScoresAria: (name: string) => string;
  summary: (p: {
    name: string;
    category: string;
    burrSizeMm: number;
    burrType: string;
    adjustmentShort: string;
    price: string;
    dateChecked: string;
    reachedCount: number;
    totalMethods: number;
    reachedList: string;
  }) => string;
  rangesParagraphMissing: (p: { missingList: string; name: string; plural: boolean }) => string;
  rangesParagraphAllThree: (name: string) => string;
  rangesLimitsText: string;
  howWeBuildThemLinkText: string;
  reachedText: (list: string) => string;
  notReachedText: (list: string) => string;
  methodPagesIntro: string;
  methodPagesLinkText: (name: string, method: string) => string;
  bestForIntro: (tags: string) => string;
  chartConverterBefore: string;
  chartConverterLinkText: string;
  burrsAdjustmentBefore: (p: { name: string; burrSizeMm: number; burrType: string }) => string;
  conicalVsFlatLinkText: string;
  burrsAdjustmentAfter: (adjustmentPhrase: string) => string;
  stepNoteIntro: string;
  specScoresIntro: (name: string) => string;
  howWeComputeLinkText: string;
  criteriaColHeader: string;
  scoreColHeader: string;
  overallLabel: string;
  pricePrefix: (p: { price: string; dateChecked: string }) => string;
  priceUkPrefix: string;
  priceEuPrefix: string;
  priceSuffix: (name: string) => string;
  howWeTestLinkText: string;
  similarGrindersIntro: (categoryPhrase: string | null) => string;
  altItemSeparator: string;
  closingBefore: string;
  compareLinkText: string;
  closingMiddle: string;
  quizLinkText: string;
  faq: {
    espressoQ: (name: string) => string;
    espressoYes: (p: { name: string; range: string; targetMin: number; targetMax: number }) => string;
    espressoNo: (name: string) => string;
    burrsQ: (name: string) => string;
    burrsA: (p: { burrSizeMm: number; burrType: string }) => string;
    steppedQ: (name: string) => string;
    steppedA: (adjustmentPhrase: string) => string;
    steppedNote: (note: string) => string;
    costQ: (name: string) => string;
    costA: (p: { price: string; dateChecked: string }) => string;
    costUk: (ukPrice: string) => string;
    costTail: string;
  };
}

export const GRINDER_PAGE_STRINGS: Record<Locale, GrinderPageStrings> = {
  es: {
    pageTitle: (name) => `${name}: rangos de molienda, muelas y ajuste`,
    diagramTitle: (name) => `Rangos de molienda del ${name}`,
    categoryPhrase: {
      hand: 'molinillo manual',
      'single-dose': 'molinillo eléctrico de dosis única',
      'hopper-electric': 'molinillo eléctrico con tolva',
    },
    adjustmentShort: {
      stepless: 'ajuste sin escalones',
      'stepped-clicks': 'ajuste con clics fijos',
      'numbered-dial': 'un dial numerado',
      hybrid: 'ajuste híbrido',
    },
    adjustmentPhrase: {
      stepless: 'ajuste sin escalones, sin clics fijos entre posiciones',
      'stepped-clicks': 'ajuste por clics, moviéndose entre posiciones fijas',
      'numbered-dial': 'un dial numerado',
      hybrid: 'ajuste híbrido: posiciones fijas con un ajuste más fino sin escalones dentro de cada una',
    },
    bestForTag: {
      aeropress: 'AeroPress',
      'all-purpose': 'todo uso',
      'batch-brew': 'lote grande',
      beginner: 'principiantes',
      budget: 'económico',
      'budget-enthusiast': 'aficionado con presupuesto ajustado',
      'budget-flat-burr': 'muelas planas económicas',
      cafe: 'cafetería',
      clarity: 'claridad en taza',
      drip: 'goteo',
      'dual-burr': 'doble muela',
      electric: 'eléctrico',
      enthusiast: 'aficionados',
      espresso: 'espresso',
      'fast-workflow': 'flujo de trabajo rápido',
      filter: 'filtro',
      'flat-burr-enthusiast': 'aficionado a muelas planas',
      'french-press': 'prensa francesa',
      'grind-by-weight': 'molienda por peso',
      'hand-grinder': 'molinillo manual',
      'home-barista': 'barista doméstico',
      'home-cafe': 'cafetería en casa',
      'milk-drinks': 'bebidas con leche',
      moddable: 'modificable',
      modular: 'modular',
      'moka-pot': 'cafetera moka',
      'pour-over': 'pour-over',
      precision: 'precisión',
      premium: 'gama alta',
      'single-dose': 'dosis única',
      travel: 'viajes',
      'turkish-to-cold-brew': 'desde café turco hasta cold brew',
      'variable-rpm': 'RPM variables',
    },
    listAnd: 'y',
    shortVersionLabel: 'Versión corta:',
    diagramNote:
      'Las barras de arriba son los rangos de este molinillo en nuestro conjunto de datos. Debajo está el objetivo de la tabla de tamaños de molienda para cada método de preparación: relleno donde uno de los rangos de este molinillo lo cubre, en contorno donde ninguno lo hace.',
    headings: {
      gridRanges: 'Rangos de molienda',
      whichMethods: 'Para qué métodos de preparación sirve',
      burrsAdjustment: 'Muelas y ajuste',
      specScores: 'Puntuaciones de ficha técnica',
      price: 'Precio',
      similarGrinders: 'Molinillos similares en nuestro conjunto de datos',
    },
    rangesTable: {
      caption: 'De nuestro conjunto de datos de molinillos. Aproximado, en micras (µm).',
      range: 'Rango',
      finest: 'Más fino',
      coarsest: 'Más grueso',
      notListed: 'No listado',
    },
    rangeLabel: { espresso: 'espresso', filter: 'filtro', coarse: 'grueso' },
    gridRangesAria: (name) => `Rangos de molienda de ${name} (se desplaza lateralmente en pantallas pequeñas)`,
    specScoresAria: (name) => `Puntuaciones de ficha técnica de ${name} (se desplaza lateralmente en pantallas pequeñas)`,
    summary: (p) =>
      `El ${p.name} es un ${p.category} con muelas de ${p.burrSizeMm} mm ${p.burrType} y ${p.adjustmentShort}. Nuestro conjunto de datos lo lista a ${p.price} (precio comprobado el ${p.dateChecked}). Sus rangos de molienda alcanzan ${p.reachedCount} de los ${p.totalMethods} objetivos por método de preparación de nuestra tabla de tamaños de molienda${p.reachedCount ? `: ${p.reachedList}` : ''}.`,
    rangesParagraphMissing: (p) =>
      `No listamos rango de ${p.missingList} para el ${p.name}, así que no lo consideramos apto para ${p.plural ? 'esos tipos' : 'ese tipo'} de preparación. `,
    rangesParagraphAllThree: (name) => `Listamos los tres rangos para el ${name}. `,
    rangesLimitsText:
      'Estos rangos son estimaciones razonadas a partir de las especificaciones publicadas del molinillo, su mecanismo de ajuste y ajustes ampliamente reportados, no lecturas de un instrumento. Una diferencia de 50 µm entre dos molinillos no significa que uno muela 50 µm más fino;',
    howWeBuildThemLinkText: 'cómo las construimos',
    reachedText: (list) => `Sus rangos cubren los objetivos de ${list}.`,
    notReachedText: (list) => `No alcanzan los objetivos de ${list}.`,
    methodPagesIntro: 'Dosis inicial, ratio y el rango de molienda a buscar, una página por método:',
    methodPagesLinkText: (name, method) => `${name} para ${method}`,
    bestForIntro: (tags) => `Nuestro conjunto de datos lo etiqueta como: ${tags}.`,
    chartConverterBefore: 'Para encontrar el ajuste equivalente en otro molinillo, usa el conversor de la',
    chartConverterLinkText: 'tabla de tamaños de molienda',
    burrsAdjustmentBefore: (p) => `El ${p.name} usa muelas de ${p.burrSizeMm} mm ${p.burrType} (nuestra guía sobre`,
    conicalVsFlatLinkText: 'muelas cónicas frente a planas',
    burrsAdjustmentAfter: (adjustmentPhrase) => `cubre lo que cambia la forma) y tiene ${adjustmentPhrase}.`,
    stepNoteIntro: 'Las notas de nuestro conjunto de datos sobre cómo ajusta:',
    specScoresIntro: (name) =>
      `Una puntuación de 0 a 5 en tres campos del conjunto de datos, no una reseña: no hemos probado el ${name} de forma práctica, así que esto no es una valoración de sabor ni de calidad de construcción.`,
    howWeComputeLinkText: 'Cómo las calculamos',
    criteriaColHeader: 'Criterio',
    scoreColHeader: 'Puntuación',
    overallLabel: 'General',
    pricePrefix: (p) => `${p.price}, comprobado el ${p.dateChecked}`,
    priceUkPrefix: '. Precio en el Reino Unido que encontramos: ',
    priceEuPrefix: '. Precio en la UE: ',
    priceSuffix: (name) =>
      `. No hemos publicado una reseña práctica del ${name}; todo en esta página viene de nuestro conjunto de datos, que`,
    howWeTestLinkText: 'cómo probamos',
    similarGrindersIntro: (categoryPhrase) =>
      categoryPhrase ? `Los más cercanos en precio entre otros ${categoryPhrase}:` : 'Los más cercanos en precio:',
    altItemSeparator: ', ',
    closingBefore: 'Compáralos todos lado a lado en el',
    compareLinkText: 'comparador de molinillos',
    closingMiddle: ', o responde cuatro preguntas en el',
    quizLinkText: 'cuestionario de molinillos',
    faq: {
      espressoQ: (name) => `¿Puede el ${name} moler para espresso?`,
      espressoYes: (p) =>
        `Nuestro conjunto de datos da al ${p.name} un rango de espresso de ${p.range}, que se solapa con el objetivo de espresso de la tabla de tamaños de molienda de ${p.targetMin}–${p.targetMax} µm. Los rangos son estimaciones para clasificar, no mediciones de laboratorio.`,
      espressoNo: (name) =>
        `Nuestro conjunto de datos no da al ${name} un rango de espresso, lo que significa que no lo listamos como apto para espresso.`,
      burrsQ: (name) => `¿Qué muelas tiene el ${name}?`,
      burrsA: (p) => `Muelas de ${p.burrSizeMm} mm ${p.burrType}, según nuestro conjunto de datos.`,
      steppedQ: (name) => `¿El ${name} es con clics o sin escalones?`,
      steppedA: (adjustmentPhrase) => `Nuestro conjunto de datos lo lista con ${adjustmentPhrase}.`,
      steppedNote: (note) => ` Nuestras notas sobre él: ${note}`,
      costQ: (name) => `¿Cuánto cuesta el ${name}?`,
      costA: (p) => `${p.price} la última vez que lo comprobamos, el ${p.dateChecked}.`,
      costUk: (ukPrice) => ` En el Reino Unido lo encontramos a ${ukPrice}.`,
      costTail: ' Los precios cambian; la página del vendedor es la actual.',
    },
  },
  de: {
    pageTitle: (name) => `${name}: Mahlbereiche, Mahlwerk und Einstellung`,
    diagramTitle: (name) => `Mahlbereiche der ${name}`,
    categoryPhrase: {
      hand: 'Handmühle',
      'single-dose': 'elektrische Single-Dose-Mühle',
      'hopper-electric': 'elektrische Mühle mit Bohnenbehälter',
    },
    adjustmentShort: {
      stepless: 'stufenloser Einstellung',
      'stepped-clicks': 'gestufter Einstellung mit festen Klicks',
      'numbered-dial': 'einem nummerierten Drehregler',
      hybrid: 'hybrider Einstellung',
    },
    adjustmentPhrase: {
      stepless: 'stufenloser Einstellung, ohne feste Klicks zwischen den Stufen',
      'stepped-clicks': 'gestufter Einstellung, die sich zwischen festen Stufen bewegt',
      'numbered-dial': 'einem nummerierten Drehregler',
      hybrid: 'hybrider Einstellung: feste Stufen mit einer feineren stufenlosen Feineinstellung innerhalb jeder Stufe',
    },
    bestForTag: {
      aeropress: 'AeroPress',
      'all-purpose': 'Allzweck',
      'batch-brew': 'Großansätze',
      beginner: 'Einsteiger',
      budget: 'günstig',
      'budget-enthusiast': 'Enthusiasten mit kleinem Budget',
      'budget-flat-burr': 'günstige Flachmahlwerke',
      cafe: 'Café-Betrieb',
      clarity: 'Klarheit in der Tasse',
      drip: 'Tropfkaffee',
      'dual-burr': 'Doppelmahlwerk',
      electric: 'elektrisch',
      enthusiast: 'Enthusiasten',
      espresso: 'Espresso',
      'fast-workflow': 'schneller Arbeitsablauf',
      filter: 'Filterkaffee',
      'flat-burr-enthusiast': 'Enthusiasten für Flachmahlwerke',
      'french-press': 'French Press',
      'grind-by-weight': 'Mahlen nach Gewicht',
      'hand-grinder': 'Handmühle',
      'home-barista': 'Barista zuhause',
      'home-cafe': 'Café-Flair zuhause',
      'milk-drinks': 'Milchgetränke',
      moddable: 'modifizierbar',
      modular: 'modular',
      'moka-pot': 'Mokkakanne',
      'pour-over': 'Pour-over',
      precision: 'Präzision',
      premium: 'Premium',
      'single-dose': 'Einzelportion',
      travel: 'Reisen',
      'turkish-to-cold-brew': 'von türkischem Kaffee bis Cold Brew',
      'variable-rpm': 'variable Drehzahl',
    },
    listAnd: 'und',
    shortVersionLabel: 'Kurzfassung:',
    diagramNote:
      'Die Balken oben sind die Mahlbereiche dieser Mühle in unserem Datensatz. Darunter steht der Zielwert der Mahlgrad-Tabelle für jede Brühmethode: gefüllt, wo einer der Bereiche dieser Mühle ihn abdeckt, umrandet, wo keiner das tut.',
    headings: {
      gridRanges: 'Mahlbereiche',
      whichMethods: 'Für welche Brühmethoden sie geeignet ist',
      burrsAdjustment: 'Mahlwerk und Einstellung',
      specScores: 'Spezifikations-Scores',
      price: 'Preis',
      similarGrinders: 'Ähnliche Mühlen in unserem Datensatz',
    },
    rangesTable: {
      caption: 'Aus unserem Mühlen-Datensatz. Ungefähr, in Mikrometern (µm).',
      range: 'Bereich',
      finest: 'Feinste',
      coarsest: 'Gröbste',
      notListed: 'Nicht gelistet',
    },
    rangeLabel: { espresso: 'Espresso', filter: 'Filter', coarse: 'Grob' },
    gridRangesAria: (name) => `Mahlbereiche von ${name} (lässt sich auf kleinen Bildschirmen seitlich scrollen)`,
    specScoresAria: (name) => `Spezifikations-Scores von ${name} (lässt sich auf kleinen Bildschirmen seitlich scrollen)`,
    summary: (p) =>
      `Die ${p.name} ist eine ${p.category} mit ${p.burrSizeMm} mm ${p.burrType}-Mahlwerk und ${p.adjustmentShort}. Unser Datensatz listet sie mit ${p.price} (Preis geprüft am ${p.dateChecked}). Ihre Mahlbereiche erreichen ${p.reachedCount} von ${p.totalMethods} Brühmethoden-Zielwerten unserer Mahlgrad-Tabelle${p.reachedCount ? `: ${p.reachedList}` : ''}.`,
    rangesParagraphMissing: (p) =>
      `Wir listen für die ${p.name} keinen ${p.missingList}-Bereich, daher stufen wir sie nicht als geeignet für ${p.plural ? 'diese Brüharten' : 'diese Brühart'} ein. `,
    rangesParagraphAllThree: (name) => `Wir listen alle drei Bereiche für die ${name}. `,
    rangesLimitsText:
      'Diese Bereiche sind begründete Schätzungen anhand der veröffentlichten Spezifikationen der Mühle, ihres Einstellmechanismus und vielfach berichteter Einstellungen, keine Messwerte eines Instruments. Ein Unterschied von 50 µm zwischen zwei Mühlen bedeutet nicht, dass eine 50 µm feiner mahlt;',
    howWeBuildThemLinkText: 'wie wir sie erstellen',
    reachedText: (list) => `Ihre Bereiche decken die Zielwerte für ${list} ab.`,
    notReachedText: (list) => `Sie erreichen die Zielwerte für ${list} nicht.`,
    methodPagesIntro: 'Startdosis, Verhältnis und der anzustrebende Mahlbereich, eine Seite pro Methode:',
    methodPagesLinkText: (name, method) => `${name} für ${method}`,
    bestForIntro: (tags) => `Unser Datensatz markiert sie als: ${tags}.`,
    chartConverterBefore: 'Um die passende Einstellung an einer anderen Mühle zu finden, nutze den Umrechner der',
    chartConverterLinkText: 'Mahlgrad-Tabelle',
    burrsAdjustmentBefore: (p) => `Die ${p.name} verwendet ein ${p.burrSizeMm} mm ${p.burrType}-Mahlwerk (unser Ratgeber zu`,
    conicalVsFlatLinkText: 'konischen vs. flachen Mahlwerken',
    burrsAdjustmentAfter: (adjustmentPhrase) => `erklärt, was die Form ändert) und hat ${adjustmentPhrase}.`,
    stepNoteIntro: 'Unsere Datensatz-Notizen dazu, wie sie eingestellt wird:',
    specScoresIntro: (name) =>
      `Ein Score von 0 bis 5 anhand dreier Datensatzfelder, keine Rezension: Wir haben die ${name} nicht im praktischen Test geprüft, daher ist dies keine Bewertung von Geschmack oder Verarbeitungsqualität.`,
    howWeComputeLinkText: 'Wie wir sie berechnen',
    criteriaColHeader: 'Kriterium',
    scoreColHeader: 'Score',
    overallLabel: 'Gesamt',
    pricePrefix: (p) => `${p.price}, geprüft am ${p.dateChecked}`,
    priceUkPrefix: '. UK-Preis, den wir gefunden haben: ',
    priceEuPrefix: '. EU-Preis: ',
    priceSuffix: (name) =>
      `. Wir haben noch keinen praktischen Test der ${name} veröffentlicht; alles auf dieser Seite stammt aus unserem Datensatz, den`,
    howWeTestLinkText: 'wie wir testen',
    similarGrindersIntro: (categoryPhrase) =>
      categoryPhrase ? `Preislich am nächsten unter anderen ${categoryPhrase}n:` : 'Preislich am nächsten:',
    altItemSeparator: ', ',
    closingBefore: 'Vergleiche alle nebeneinander im',
    compareLinkText: 'Mühlenvergleich',
    closingMiddle: ', oder beantworte vier Fragen im',
    quizLinkText: 'Mühlen-Quiz',
    faq: {
      espressoQ: (name) => `Kann die ${name} für Espresso mahlen?`,
      espressoYes: (p) =>
        `Unser Datensatz gibt der ${p.name} einen Espresso-Bereich von ${p.range}, der sich mit dem Espresso-Zielwert der Mahlgrad-Tabelle von ${p.targetMin}–${p.targetMax} µm überschneidet. Die Bereiche sind Schätzungen zur Einordnung, keine Labormessungen.`,
      espressoNo: (name) =>
        `Unser Datensatz gibt der ${name} keinen Espresso-Bereich, das heißt, wir listen sie nicht als für Espresso geeignet.`,
      burrsQ: (name) => `Welches Mahlwerk hat die ${name}?`,
      burrsA: (p) => `${p.burrSizeMm} mm ${p.burrType}-Mahlwerk, laut unserem Datensatz.`,
      steppedQ: (name) => `Ist die ${name} gestuft oder stufenlos?`,
      steppedA: (adjustmentPhrase) => `Unser Datensatz listet sie mit ${adjustmentPhrase}.`,
      steppedNote: (note) => ` Unsere Notizen dazu: ${note}`,
      costQ: (name) => `Was kostet die ${name}?`,
      costA: (p) => `${p.price} bei unserer letzten Prüfung am ${p.dateChecked}.`,
      costUk: (ukPrice) => ` In Großbritannien haben wir sie für ${ukPrice} gefunden.`,
      costTail: ' Preise ändern sich; die aktuelle Seite ist die des Händlers.',
    },
  },
  fr: {
    pageTitle: (name) => `${name} : plages de mouture, meules et réglage`,
    diagramTitle: (name) => `Plages de mouture du ${name}`,
    categoryPhrase: {
      hand: 'moulin manuel',
      'single-dose': 'moulin électrique à dose unique',
      'hopper-electric': 'moulin électrique à trémie',
    },
    adjustmentShort: {
      stepless: 'réglage sans crans',
      'stepped-clicks': 'réglage à crans fixes',
      'numbered-dial': 'une molette numérotée',
      hybrid: 'réglage hybride',
    },
    adjustmentPhrase: {
      stepless: 'réglage sans crans, sans positions fixes entre les réglages',
      'stepped-clicks': 'réglage à crans, se déplaçant entre des positions fixes',
      'numbered-dial': 'une molette numérotée',
      hybrid: 'réglage hybride : des positions fixes avec un réglage plus fin sans crans à l’intérieur de chacune',
    },
    bestForTag: {
      aeropress: 'AeroPress',
      'all-purpose': 'tout usage',
      'batch-brew': 'grandes quantités',
      beginner: 'débutants',
      budget: 'petit budget',
      'budget-enthusiast': 'passionné à petit budget',
      'budget-flat-burr': 'meules plates économiques',
      cafe: 'café (commerce)',
      clarity: 'clarté en tasse',
      drip: 'filtre goutte-à-goutte',
      'dual-burr': 'double meule',
      electric: 'électrique',
      enthusiast: 'passionnés',
      espresso: 'espresso',
      'fast-workflow': 'flux de travail rapide',
      filter: 'filtre',
      'flat-burr-enthusiast': 'passionné de meules plates',
      'french-press': 'presse française',
      'grind-by-weight': 'mouture au poids',
      'hand-grinder': 'moulin manuel',
      'home-barista': 'barista à la maison',
      'home-cafe': 'café à la maison',
      'milk-drinks': 'boissons lactées',
      moddable: 'modifiable',
      modular: 'modulaire',
      'moka-pot': 'cafetière moka',
      'pour-over': 'pour-over',
      precision: 'précision',
      premium: 'haut de gamme',
      'single-dose': 'dose unique',
      travel: 'voyage',
      'turkish-to-cold-brew': 'du café turc au cold brew',
      'variable-rpm': 'vitesse de rotation variable',
    },
    listAnd: 'et',
    shortVersionLabel: 'Version courte :',
    diagramNote:
      "Les barres du haut sont les plages de ce moulin dans notre jeu de données. En dessous se trouve la cible du tableau des tailles de mouture pour chaque méthode d'infusion : remplie là où l'une des plages de ce moulin la recouvre, en contour là où aucune ne le fait.",
    headings: {
      gridRanges: 'Plages de mouture',
      whichMethods: "Pour quelles méthodes d'infusion il convient",
      burrsAdjustment: 'Meules et réglage',
      specScores: 'Notes de fiche technique',
      price: 'Prix',
      similarGrinders: 'Moulins similaires dans notre jeu de données',
    },
    rangesTable: {
      caption: 'Issu de notre jeu de données de moulins. Approximatif, en microns (µm).',
      range: 'Plage',
      finest: 'Plus fin',
      coarsest: 'Plus grossier',
      notListed: 'Non répertorié',
    },
    rangeLabel: { espresso: 'espresso', filter: 'filtre', coarse: 'grossière' },
    gridRangesAria: (name) => `Plages de mouture de ${name} (défile latéralement sur les petits écrans)`,
    specScoresAria: (name) => `Notes de fiche technique de ${name} (défile latéralement sur les petits écrans)`,
    summary: (p) =>
      `Le ${p.name} est un ${p.category} avec des meules de ${p.burrSizeMm} mm ${p.burrType} et un ${p.adjustmentShort}. Notre jeu de données l'indique à ${p.price} (prix vérifié le ${p.dateChecked}). Ses plages de mouture atteignent ${p.reachedCount} des ${p.totalMethods} cibles par méthode d'infusion de notre tableau des tailles de mouture${p.reachedCount ? `: ${p.reachedList}` : ''}.`,
    rangesParagraphMissing: (p) =>
      `Nous ne répertorions aucune plage de ${p.missingList} pour le ${p.name}, nous ne le considérons donc pas adapté à ${p.plural ? 'ces types' : 'ce type'} d'infusion. `,
    rangesParagraphAllThree: (name) => `Nous répertorions les trois plages pour le ${name}. `,
    rangesLimitsText:
      "Ces plages sont des estimations raisonnées à partir des spécifications publiées du moulin, de son mécanisme de réglage et de réglages largement rapportés, pas des relevés d'un instrument. Un écart de 50 µm entre deux moulins ne signifie pas que l'un moud 50 µm plus fin ;",
    howWeBuildThemLinkText: 'comment nous les établissons',
    reachedText: (list) => `Ses plages recouvrent les cibles de ${list}.`,
    notReachedText: (list) => `Elles n'atteignent pas les cibles de ${list}.`,
    methodPagesIntro: 'Dose de départ, ratio et plage de mouture visée, une page par méthode :',
    methodPagesLinkText: (name, method) => `${name} pour ${method}`,
    bestForIntro: (tags) => `Notre jeu de données le classe comme : ${tags}.`,
    chartConverterBefore: 'Pour trouver le réglage équivalent sur un autre moulin, utilisez le convertisseur du',
    chartConverterLinkText: 'tableau des tailles de mouture',
    burrsAdjustmentBefore: (p) => `Le ${p.name} utilise des meules de ${p.burrSizeMm} mm ${p.burrType} (notre guide sur les`,
    conicalVsFlatLinkText: 'meules coniques et plates',
    burrsAdjustmentAfter: (adjustmentPhrase) => `explique ce que la forme change) et dispose d'un ${adjustmentPhrase}.`,
    stepNoteIntro: 'Les notes de notre jeu de données sur son réglage :',
    specScoresIntro: (name) =>
      `Une note de 0 à 5 sur trois champs du jeu de données, pas un avis : nous n'avons pas testé le ${name} en pratique, ce n'est donc pas une évaluation du goût ni de la qualité de fabrication.`,
    howWeComputeLinkText: 'Comment nous les calculons',
    criteriaColHeader: 'Critère',
    scoreColHeader: 'Note',
    overallLabel: 'Globale',
    pricePrefix: (p) => `${p.price}, vérifié le ${p.dateChecked}`,
    priceUkPrefix: '. Prix au Royaume-Uni que nous avons trouvé : ',
    priceEuPrefix: '. Prix dans l’UE : ',
    priceSuffix: (name) =>
      `. Nous n'avons pas publié d'avis pratique sur le ${name} ; tout sur cette page provient de notre jeu de données, que`,
    howWeTestLinkText: 'comment nous testons',
    similarGrindersIntro: (categoryPhrase) =>
      categoryPhrase ? `Les plus proches en prix parmi les autres ${categoryPhrase}s :` : 'Les plus proches en prix :',
    altItemSeparator: ', ',
    closingBefore: 'Comparez-les tous côte à côte sur le',
    compareLinkText: 'comparateur de moulins',
    closingMiddle: ', ou répondez à quatre questions dans le',
    quizLinkText: 'quiz des moulins',
    faq: {
      espressoQ: (name) => `Le ${name} peut-il moudre pour l'espresso ?`,
      espressoYes: (p) =>
        `Notre jeu de données donne au ${p.name} une plage espresso de ${p.range}, qui recouvre la cible espresso du tableau des tailles de mouture de ${p.targetMin}–${p.targetMax} µm. Les plages sont des estimations de classement, pas des mesures de laboratoire.`,
      espressoNo: (name) =>
        `Notre jeu de données ne donne pas de plage espresso au ${name}, ce qui signifie que nous ne le répertorions pas comme adapté à l'espresso.`,
      burrsQ: (name) => `Quelles meules a le ${name} ?`,
      burrsA: (p) => `Des meules de ${p.burrSizeMm} mm ${p.burrType}, selon notre jeu de données.`,
      steppedQ: (name) => `Le ${name} est-il à crans ou sans crans ?`,
      steppedA: (adjustmentPhrase) => `Notre jeu de données l'indique avec un ${adjustmentPhrase}.`,
      steppedNote: (note) => ` Nos notes à son sujet : ${note}`,
      costQ: (name) => `Combien coûte le ${name} ?`,
      costA: (p) => `${p.price} lors de notre dernière vérification, le ${p.dateChecked}.`,
      costUk: (ukPrice) => ` Au Royaume-Uni, nous l'avons trouvé à ${ukPrice}.`,
      costTail: " Les prix changent ; la page du vendeur fait foi.",
    },
  },
};

/**
 * src/pages/grinders/[id]/[method].astro locale support (/grinders/ Phase 2, slice 4). Covers the
 * grinder x brew-method combo page's templated prose: title, summary, three FAQ pairs, the howTo
 * schema step texts, headings, table captions/labels, and cross-link paragraphs. Reuses
 * GRINDER_PAGE_STRINGS.rangeLabel (espresso/filter/coarse, already lowercase) for `m.band` rather
 * than duplicating it, and BREW_METHOD_I18N for the method's own name/grindLabel/note via the
 * page's existing methodMid-style helpers. Link text stays separate from surrounding prose so the
 * template still emits real <a> elements. Same optional-locale-prop pattern: unset renders English.
 */
export interface GrinderComboPageStrings {
  title: (name: string, methodMid: string) => string;
  tempText: (min: number, max: number) => string;
  /** Just "at X-Y°F" (no leading comma or "water"), for the howTo step text. */
  tempAt: (min: number, max: number) => string;
  shortVersionLabel: string;
  summaryWithRange: (p: { name: string; bandLabel: string; range: string; methodMid: string; target: string; doseG: number; waterG: number; ratioLabel: string; tempText: string; time: string }) => string;
  summaryNoRange: (p: { name: string; bandLabel: string; methodMid: string; doseG: number; waterG: number; ratioLabel: string; tempText: string; time: string }) => string;
  headings: {
    startingPoint: (methodMid: string) => string;
    gridRange: string;
    otherMethods: (name: string) => string;
    otherGrinders: (methodMid: string) => string;
  };
  startingPointCaption: (p: { methodMid: string; name: string }) => string;
  startingPointTable: { coffee: string; water: string; ratio: string; waterTemp: string; time: string };
  openCalculatorLinkText: string;
  gridRangeTable: { caption: string; rangeColHeader: (bandLabel: string) => string; targetColHeader: (methodName: string) => string; notPublished: string };
  rangeNoteText: string;
  faq: {
    gradeQ: (p: { name: string; methodMid: string }) => string;
    gradeYes: (p: { name: string; bandLabel: string; range: string; methodMid: string; target: string }) => string;
    gradeNo: (p: { name: string; methodMid: string }) => string;
    ratioQ: (methodMid: string) => string;
    ratioABefore: (p: { doseG: number; waterG: number; ratioLabel: string; methodMid: string }) => string;
    calculatorLinkText: string;
    costQ: (name: string) => string;
    costA: (p: { price: string; dateChecked: string }) => string;
    costUk: (ukPrice: string) => string;
    costTail: string;
  };
  siblingLinkText: (name: string, method: string) => string;
  othersIntro: (methodMid: string) => string;
  backToFullPageLinkText: (name: string) => string;
  seeChartLinkText: string;
  howTo: {
    setGrindRange: (p: { name: string; bandLabel: string; range: string; methodMid: string }) => string;
    setGrindNoRange: (p: { name: string; grindLabel: string }) => string;
    dose: (doseG: number) => string;
    addWater: (p: { waterG: number; tempText: string; ratioLabel: string }) => string;
    brew: (time: string) => string;
    stepNames: { setGrind: string; dose: string; addWater: string; brew: string };
  };
}

export const GRINDER_COMBO_PAGE_STRINGS: Record<Locale, GrinderComboPageStrings> = {
  es: {
    title: (name, methodMid) => `${name} para ${methodMid}: ajuste de molienda, ratio y dosis`,
    tempText: (min, max) => `, agua a ${min}–${max}°F`,
    tempAt: (min, max) => ` a ${min}–${max}°F`,
    shortVersionLabel: 'Versión corta:',
    summaryWithRange: (p) =>
      `Nuestro conjunto de datos da al ${p.name} un rango de ${p.bandLabel} de ${p.range}, que se solapa con el objetivo de ${p.methodMid} de ${p.target}. Un punto de partida típico para ${p.methodMid} es ${p.doseG} g de café por ${p.waterG} g de agua (${p.ratioLabel})${p.tempText}, durante unos ${p.time}.`,
    summaryNoRange: (p) =>
      `Nuestro conjunto de datos no da al ${p.name} un rango publicado de ${p.bandLabel}, por eso aparece aquí a través de uno de sus otros rangos. Un punto de partida típico para ${p.methodMid} es ${p.doseG} g de café por ${p.waterG} g de agua (${p.ratioLabel})${p.tempText}, durante unos ${p.time}.`,
    headings: {
      startingPoint: (methodMid) => `Punto de partida para ${methodMid}`,
      gridRange: 'Rango de molienda',
      otherMethods: (name) => `El ${name} para otros métodos de preparación`,
      otherGrinders: (methodMid) => `Otros molinillos para ${methodMid}`,
    },
    startingPointCaption: (p) => `Un punto de partida para ${p.methodMid}, no específico del ${p.name}. Ajusta al gusto.`,
    startingPointTable: { coffee: 'Café', water: 'Agua', ratio: 'Ratio', waterTemp: 'Temperatura del agua', time: 'Tiempo' },
    openCalculatorLinkText: 'Abrir esto en la calculadora de ratio →',
    gridRangeTable: {
      caption: 'De nuestro conjunto de datos de molinillos. Aproximado, en micras (µm).',
      rangeColHeader: (bandLabel) => `Rango ${bandLabel}`,
      targetColHeader: (methodName) => `Objetivo de ${methodName}`,
      notPublished: 'No publicado',
    },
    rangeNoteText: 'Los rangos son estimaciones para clasificar molinillos frente a métodos de preparación, no mediciones de laboratorio.',
    faq: {
      gradeQ: (p) => `¿Qué ajuste de molienda debo usar en el ${p.name} para ${p.methodMid}?`,
      gradeYes: (p) =>
        `Nuestro conjunto de datos da al ${p.name} un rango de ${p.bandLabel} de ${p.range}, que se solapa con el rango objetivo de ${p.methodMid} de ${p.target} en nuestra tabla de tamaños de molienda. Empieza en el medio de ese solape y ajusta al gusto: la posición exacta del dial varía según el aparato y no es algo que nuestro conjunto de datos asocie a un número de micras.`,
      gradeNo: (p) =>
        `Nuestro conjunto de datos no da al ${p.name} un rango publicado para ${p.methodMid}; alcanza este método a través de uno de sus otros rangos. Consulta la página propia del molinillo para ver sus tres rangos.`,
      ratioQ: (methodMid) => `¿Con qué ratio y dosis debo empezar para ${methodMid}?`,
      ratioABefore: (p) => `${p.doseG} g de café por ${p.waterG} g de agua, un ratio de ${p.ratioLabel}: el punto de partida típico de ${p.methodMid}, no específico de este molinillo. Ábrelo ya rellenado en la`,
      calculatorLinkText: 'calculadora de ratio',
      costQ: (name) => `¿Cuánto cuesta el ${name}?`,
      costA: (p) => `${p.price} la última vez que lo comprobamos, el ${p.dateChecked}.`,
      costUk: (ukPrice) => ` En el Reino Unido lo encontramos a ${ukPrice}.`,
      costTail: ' Los precios cambian; la página del vendedor es la actual.',
    },
    siblingLinkText: (name, method) => `${name} para ${method}`,
    othersIntro: (methodMid) => `Todos los demás molinillos de nuestro conjunto de datos cuyo rango alcanza ${methodMid}, del más barato al más caro.`,
    backToFullPageLinkText: (name) => `← Página completa del ${name} (los tres rangos, muelas, ajuste, precio)`,
    seeChartLinkText: 'Ver todos los métodos de preparación en la tabla de tamaños de molienda →',
    howTo: {
      setGrindRange: (p) => `Ajusta el ${p.name} dentro de su rango de ${p.bandLabel} (${p.range}), hacia el medio de donde se solapa con el objetivo de ${p.methodMid}.`,
      setGrindNoRange: (p) => `Ajusta el ${p.name} a una molienda ${p.grindLabel}.`,
      dose: (doseG) => `Pesa ${doseG} g de café.`,
      addWater: (p) => `Añade ${p.waterG} g de agua${p.tempText} (un ratio de ${p.ratioLabel}).`,
      brew: (time) => `Prepara durante unos ${time}, luego prueba y ajusta la molienda más fina o más gruesa la próxima vez.`,
      stepNames: { setGrind: 'Ajustar la molienda', dose: 'Dosificar', addWater: 'Añadir agua', brew: 'Preparar' },
    },
  },
  de: {
    title: (name, methodMid) => `${name} für ${methodMid}: Mahlgradeinstellung, Verhältnis und Dosis`,
    tempText: (min, max) => `, Wasser bei ${min}–${max}°F`,
    tempAt: (min, max) => ` bei ${min}–${max}°F`,
    shortVersionLabel: 'Kurzfassung:',
    summaryWithRange: (p) =>
      `Unser Datensatz gibt der ${p.name} einen ${p.bandLabel}-Bereich von ${p.range}, der sich mit dem ${p.methodMid}-Zielwert von ${p.target} überschneidet. Ein typischer Startpunkt für ${p.methodMid} sind ${p.doseG} g Kaffee auf ${p.waterG} g Wasser (${p.ratioLabel})${p.tempText}, für etwa ${p.time}.`,
    summaryNoRange: (p) =>
      `Unser Datensatz gibt der ${p.name} keinen veröffentlichten ${p.bandLabel}-Bereich, daher steht sie hier über einen ihrer anderen Bereiche. Ein typischer Startpunkt für ${p.methodMid} sind ${p.doseG} g Kaffee auf ${p.waterG} g Wasser (${p.ratioLabel})${p.tempText}, für etwa ${p.time}.`,
    headings: {
      startingPoint: (methodMid) => `Startpunkt für ${methodMid}`,
      gridRange: 'Mahlbereich',
      otherMethods: (name) => `Die ${name} für andere Brühmethoden`,
      otherGrinders: (methodMid) => `Andere Mühlen für ${methodMid}`,
    },
    startingPointCaption: (p) => `Ein Startpunkt für ${p.methodMid}, nicht spezifisch für die ${p.name}. Nach Geschmack anpassen.`,
    startingPointTable: { coffee: 'Kaffee', water: 'Wasser', ratio: 'Verhältnis', waterTemp: 'Wassertemperatur', time: 'Zeit' },
    openCalculatorLinkText: 'In der Verhältnis-Rechner öffnen →',
    gridRangeTable: {
      caption: 'Aus unserem Mühlen-Datensatz. Ungefähr, in Mikrometern (µm).',
      rangeColHeader: (bandLabel) => `${bandLabel}-Bereich`,
      targetColHeader: (methodName) => `${methodName}-Zielwert`,
      notPublished: 'Nicht veröffentlicht',
    },
    rangeNoteText: 'Bereiche sind Schätzungen, um Mühlen gegen Brühmethoden einzuordnen, keine Labormessungen.',
    faq: {
      gradeQ: (p) => `Welche Mahlgradeinstellung sollte ich bei der ${p.name} für ${p.methodMid} verwenden?`,
      gradeYes: (p) =>
        `Unser Datensatz gibt der ${p.name} einen ${p.bandLabel}-Bereich von ${p.range}, der sich mit dem Zielbereich von ${p.methodMid} von ${p.target} in unserer Mahlgrad-Tabelle überschneidet. Starte in der Mitte dieser Überschneidung und passe nach Geschmack an -- die genaue Reglerposition variiert je nach Gerät und wird in unserem Datensatz keiner Mikrometerzahl zugeordnet.`,
      gradeNo: (p) =>
        `Unser Datensatz gibt der ${p.name} keinen veröffentlichten Bereich für ${p.methodMid}; sie erreicht diese Methode über einen ihrer anderen Bereiche. Die eigene Seite der Mühle zeigt alle drei ihrer Bereiche.`,
      ratioQ: (methodMid) => `Mit welchem Verhältnis und welcher Dosis sollte ich bei ${methodMid} starten?`,
      ratioABefore: (p) => `${p.doseG} g Kaffee auf ${p.waterG} g Wasser, ein Verhältnis von ${p.ratioLabel} -- der typische Startpunkt für ${p.methodMid}, nicht spezifisch für diese Mühle. Öffne ihn vorausgefüllt im`,
      calculatorLinkText: 'Verhältnis-Rechner',
      costQ: (name) => `Was kostet die ${name}?`,
      costA: (p) => `${p.price} bei unserer letzten Prüfung am ${p.dateChecked}.`,
      costUk: (ukPrice) => ` In Großbritannien haben wir sie für ${ukPrice} gefunden.`,
      costTail: ' Preise ändern sich; die aktuelle Seite ist die des Händlers.',
    },
    siblingLinkText: (name, method) => `${name} für ${method}`,
    othersIntro: (methodMid) => `Jede andere Mühle in unserem Datensatz, deren Bereich ${methodMid} erreicht, günstigste zuerst.`,
    backToFullPageLinkText: (name) => `← Vollständige ${name}-Seite (alle drei Bereiche, Mahlwerk, Einstellung, Preis)`,
    seeChartLinkText: 'Alle Brühmethoden in der Mahlgrad-Tabelle ansehen →',
    howTo: {
      setGrindRange: (p) => `Stelle die ${p.name} innerhalb ihres ${p.bandLabel}-Bereichs ein (${p.range}), zur Mitte hin, wo sie sich mit dem Zielwert von ${p.methodMid} überschneidet.`,
      setGrindNoRange: (p) => `Stelle die ${p.name} auf einen ${p.grindLabel} Mahlgrad ein.`,
      dose: (doseG) => `Wiege ${doseG} g Kaffee ab.`,
      addWater: (p) => `Gib ${p.waterG} g Wasser${p.tempText} hinzu (ein Verhältnis von ${p.ratioLabel}).`,
      brew: (time) => `Brühe etwa ${time}, probiere dann und stelle den Mahlgrad das nächste Mal feiner oder gröber ein.`,
      stepNames: { setGrind: 'Mahlgrad einstellen', dose: 'Dosieren', addWater: 'Wasser hinzufügen', brew: 'Brühen' },
    },
  },
  fr: {
    title: (name, methodMid) => `${name} pour ${methodMid} : réglage de mouture, ratio et dose`,
    tempText: (min, max) => `, eau à ${min}–${max}°F`,
    tempAt: (min, max) => ` à ${min}–${max}°F`,
    shortVersionLabel: 'Version courte :',
    summaryWithRange: (p) =>
      `Notre jeu de données donne au ${p.name} une plage ${p.bandLabel} de ${p.range}, qui recouvre la cible de ${p.methodMid} de ${p.target}. Un point de départ typique pour ${p.methodMid} est ${p.doseG} g de café pour ${p.waterG} g d'eau (${p.ratioLabel})${p.tempText}, pendant environ ${p.time}.`,
    summaryNoRange: (p) =>
      `Notre jeu de données ne donne pas de plage ${p.bandLabel} publiée au ${p.name}, c'est pourquoi il apparaît ici via l'une de ses autres plages. Un point de départ typique pour ${p.methodMid} est ${p.doseG} g de café pour ${p.waterG} g d'eau (${p.ratioLabel})${p.tempText}, pendant environ ${p.time}.`,
    headings: {
      startingPoint: (methodMid) => `Point de départ pour ${methodMid}`,
      gridRange: 'Plage de mouture',
      otherMethods: (name) => `Le ${name} pour d'autres méthodes d'infusion`,
      otherGrinders: (methodMid) => `Autres moulins pour ${methodMid}`,
    },
    startingPointCaption: (p) => `Un point de départ pour ${p.methodMid}, non spécifique au ${p.name}. Ajustez au goût.`,
    startingPointTable: { coffee: 'Café', water: 'Eau', ratio: 'Ratio', waterTemp: "Température de l'eau", time: 'Temps' },
    openCalculatorLinkText: 'Ouvrir dans le calculateur de ratio →',
    gridRangeTable: {
      caption: 'Issu de notre jeu de données de moulins. Approximatif, en microns (µm).',
      rangeColHeader: (bandLabel) => `Plage ${bandLabel}`,
      targetColHeader: (methodName) => `Cible ${methodName}`,
      notPublished: 'Non publié',
    },
    rangeNoteText: "Les plages sont des estimations pour classer les moulins par méthode d'infusion, pas des mesures de laboratoire.",
    faq: {
      gradeQ: (p) => `Quel réglage de mouture dois-je utiliser sur le ${p.name} pour ${p.methodMid} ?`,
      gradeYes: (p) =>
        `Notre jeu de données donne au ${p.name} une plage ${p.bandLabel} de ${p.range}, qui recouvre la plage cible de ${p.methodMid} de ${p.target} sur notre tableau des tailles de mouture. Commencez au milieu de ce recouvrement et ajustez au goût : la position exacte de la molette varie selon l'appareil et n'est pas associée à un nombre de microns dans notre jeu de données.`,
      gradeNo: (p) =>
        `Notre jeu de données ne donne pas de plage publiée au ${p.name} pour ${p.methodMid} ; il atteint cette méthode via l'une de ses autres plages. Voir la page propre du moulin pour ses trois plages.`,
      ratioQ: (methodMid) => `Avec quel ratio et quelle dose dois-je commencer pour ${methodMid} ?`,
      ratioABefore: (p) => `${p.doseG} g de café pour ${p.waterG} g d'eau, un ratio de ${p.ratioLabel} : le point de départ typique de ${p.methodMid}, non spécifique à ce moulin. Ouvrez-le pré-rempli dans le`,
      calculatorLinkText: 'calculateur de ratio',
      costQ: (name) => `Combien coûte le ${name} ?`,
      costA: (p) => `${p.price} lors de notre dernière vérification, le ${p.dateChecked}.`,
      costUk: (ukPrice) => ` Au Royaume-Uni, nous l'avons trouvé à ${ukPrice}.`,
      costTail: " Les prix changent ; la page du vendeur fait foi.",
    },
    siblingLinkText: (name, method) => `${name} pour ${method}`,
    othersIntro: (methodMid) => `Tous les autres moulins de notre jeu de données dont la plage atteint ${methodMid}, du moins cher au plus cher.`,
    backToFullPageLinkText: (name) => `← Page complète du ${name} (les trois plages, meules, réglage, prix)`,
    seeChartLinkText: "Voir toutes les méthodes d'infusion sur le tableau des tailles de mouture →",
    howTo: {
      setGrindRange: (p) => `Réglez le ${p.name} dans sa plage ${p.bandLabel} (${p.range}), vers le milieu de son recouvrement avec la cible de ${p.methodMid}.`,
      setGrindNoRange: (p) => `Réglez le ${p.name} sur une mouture ${p.grindLabel}.`,
      dose: (doseG) => `Pesez ${doseG} g de café.`,
      addWater: (p) => `Ajoutez ${p.waterG} g d'eau${p.tempText} (un ratio de ${p.ratioLabel}).`,
      brew: (time) => `Infusez pendant environ ${time}, puis goûtez et ajustez la mouture plus fine ou plus grossière la prochaine fois.`,
      stepNames: { setGrind: 'Régler la mouture', dose: 'Doser', addWater: "Ajouter l'eau", brew: 'Infuser' },
    },
  },
};

/** Translated prose for the /grinders/ hub page (src/pages/grinders/index.astro and its
 * locale-prefixed siblings). The interactive filter's own strings live in GRINDER_FILTER_STRINGS /
 * GRINDER_TABLE_STRINGS; this covers only the surrounding page copy. */
export interface GrinderHubStrings {
  eyebrow: string;
  title: string;
  description: string;
  heroAlt: string;
  lede: string;
  pricesLastChecked: (date: string) => string;
  quizPrompt: string;
  quizLinkText: string;
  readingTheTable: string;
  category: { label: string; text: string };
  burrs: { label: string; text: string; guideLinkText: string };
  micronRanges: { label: string; text: string; howWeTestLinkText: string };
  price: { label: string; text: string };
  nextIntro: string;
  nextGrindChartLinkText: string;
  nextBestGrindersLinkText: string;
  nextSubmitLinkText: string;
}

export const GRINDER_HUB_STRINGS: Record<Locale, GrinderHubStrings> = {
  es: {
    eyebrow: 'Herramienta',
    title: 'Comparador de molinillos de café',
    description: 'Filtra y compara molinillos de café por categoría, tipo de muelas, ajuste, precio y método de preparación. Cada entrada está fechada y documentada.',
    heroAlt: 'Ilustración abstracta de molinillos de distintos tamaños colocados para comparar lado a lado',
    lede: 'Acota la lista según cómo preparas tu café y cuánto quieres gastar, y luego marca hasta tres molinillos para compararlos lado a lado.',
    pricesLastChecked: (date) => ` Precios revisados por última vez el ${date}.`,
    quizPrompt: '¿No sabes qué filtrar? ',
    quizLinkText: 'Haz el test de 30 segundos para encontrar molinillo',
    readingTheTable: 'Cómo leer la tabla',
    category: {
      label: 'Categoría.',
      text: 'Los molinillos manuales se giran con la mano y son la vía más barata hacia un buen juego de muelas. Los eléctricos de dosis única están pensados para moler exactamente lo que pesas, dejando poco café dentro. Los eléctricos con tolva guardan una bolsa de granos y son ideales para hogares que preparan varias tazas al día.',
    },
    burrs: {
      label: 'Muelas.',
      text: 'Cónicas y planas son las dos geometrías de muelas. Ninguna es mejor en general; producen distribuciones distintas de tamaños de partícula. Nuestra',
      guideLinkText: 'guía de muelas cónicas frente a planas',
    },
    micronRanges: {
      label: 'Rangos en micras.',
      text: 'Un guion significa que el molinillo no es adecuado para ese rango, por ejemplo un molinillo de nivel básico que no muele lo bastante fino para espresso. Los números son categorías aproximadas para filtrar, calculadas por separado para cada molinillo en lugar de medidas con un solo instrumento, así que una diferencia de 50 µm entre dos molinillos no es significativa.',
      howWeTestLinkText: 'Más sobre cómo llegamos a estas cifras',
    },
    price: {
      label: 'Precio.',
      text: 'El precio que encontramos en la fecha indicada. Los precios cambian, así que confirma con la tienda antes de comprar.',
    },
    nextIntro: 'Siguiente paso: encuentra tu ajuste en la ',
    nextGrindChartLinkText: 'tabla de tamaño de molienda',
    nextBestGrindersLinkText: 'lee nuestra guía de los mejores molinillos de café',
    nextSubmitLinkText: 'cuéntanos sobre un molinillo que nos falte',
  },
  de: {
    eyebrow: 'Werkzeug',
    title: 'Kaffeemühlen-Vergleich',
    description: 'Filtere und vergleiche Kaffeemühlen nach Kategorie, Mahlwerkstyp, Einstellung, Preis und Brühmethode. Jeder Eintrag ist datiert und belegt.',
    heroAlt: 'Abstrakte Illustration von unterschiedlich großen Mühlen, zum direkten Vergleich nebeneinander angeordnet',
    lede: 'Grenze die Liste danach ein, wie du brühst und wie viel du ausgeben möchtest, und hake dann bis zu drei Mühlen zum direkten Vergleich an.',
    pricesLastChecked: (date) => ` Preise zuletzt geprüft am ${date}.`,
    quizPrompt: 'Nicht sicher, wonach du filtern sollst? ',
    quizLinkText: 'Mach das 30-Sekunden-Mühlen-Quiz',
    readingTheTable: 'Die Tabelle lesen',
    category: {
      label: 'Kategorie.',
      text: 'Handmühlen werden mit der Hand gekurbelt und sind der günstigste Weg zu einem guten Mahlwerk. Single-Dose-Elektromühlen sind darauf ausgelegt, genau die abgewogene Menge zu mahlen, mit wenig Kaffee, der innen zurückbleibt. Trichtermühlen fassen eine Tüte Bohnen und eignen sich für Haushalte, die mehrere Tassen am Tag brühen.',
    },
    burrs: {
      label: 'Mahlwerk.',
      text: 'Konisch und flach sind die beiden Mahlwerksgeometrien. Keines ist grundsätzlich besser; sie erzeugen unterschiedliche Verteilungen der Partikelgrößen. Unser',
      guideLinkText: 'Leitfaden zu konischen vs. flachen Mahlwerken',
    },
    micronRanges: {
      label: 'Mikrometerbereiche.',
      text: 'Ein Strich bedeutet, dass die Mühle für diesen Bereich nicht geeignet ist, etwa eine Einsteigermühle, die nicht fein genug für Espresso mahlt. Die Zahlen sind grobe Kategorien zum Filtern, für jede Mühle einzeln eingeschätzt statt mit einem einzigen Messgerät erfasst, daher ist ein Unterschied von 50 µm zwischen zwei Mühlen nicht aussagekräftig.',
      howWeTestLinkText: 'Mehr dazu, wie wir auf diese Zahlen kommen',
    },
    price: {
      label: 'Preis.',
      text: 'Der Preis, den wir am angegebenen Datum gefunden haben. Preise ändern sich, prüfe also vor dem Kauf beim Händler nach.',
    },
    nextIntro: 'Als Nächstes: finde deine Einstellung in der ',
    nextGrindChartLinkText: 'Mahlgrad-Tabelle',
    nextBestGrindersLinkText: 'lies unseren Leitfaden zu den besten Kaffeemühlen',
    nextSubmitLinkText: 'sag uns Bescheid, wenn eine Mühle bei uns fehlt',
  },
  fr: {
    eyebrow: 'Outil',
    title: 'Comparateur de moulins à café',
    description: 'Filtrez et comparez les moulins à café par catégorie, type de meules, réglage, prix et méthode d’infusion. Chaque entrée est datée et sourcée.',
    heroAlt: 'Illustration abstraite de moulins de tailles différentes disposés pour une comparaison côte à côte',
    lede: 'Affinez la liste selon votre méthode d’infusion et votre budget, puis cochez jusqu’à trois moulins pour les comparer côte à côte.',
    pricesLastChecked: (date) => ` Prix vérifiés pour la dernière fois le ${date}.`,
    quizPrompt: 'Vous ne savez pas quoi filtrer ? ',
    quizLinkText: 'Faites le quiz de 30 secondes pour trouver un moulin',
    readingTheTable: 'Comment lire le tableau',
    category: {
      label: 'Catégorie.',
      text: 'Les moulins manuels se manient à la main et sont la voie la moins chère vers un bon jeu de meules. Les moulins électriques à dose unique sont conçus pour moudre exactement ce que vous pesez, en laissant peu de café à l’intérieur. Les moulins à trémie contiennent un sac de grains et conviennent aux foyers qui préparent plusieurs tasses par jour.',
    },
    burrs: {
      label: 'Meules.',
      text: 'Coniques et plates sont les deux géométries de meules. Aucune n’est meilleure dans l’absolu ; elles produisent des répartitions différentes de tailles de particules. Notre',
      guideLinkText: 'guide meules coniques contre plates',
    },
    micronRanges: {
      label: 'Plages en microns.',
      text: 'Un tiret signifie que le moulin ne convient pas à cette plage, par exemple un moulin d’entrée de gamme qui ne moud pas assez fin pour l’espresso. Les chiffres sont des catégories approximatives pour le filtrage, évaluées séparément pour chaque moulin plutôt que mesurées avec un seul instrument, donc un écart de 50 µm entre deux moulins n’est pas significatif.',
      howWeTestLinkText: 'Plus de détails sur la façon dont nous obtenons ces chiffres',
    },
    price: {
      label: 'Prix.',
      text: 'Le prix que nous avons trouvé à la date indiquée. Les prix changent, vérifiez donc chez le revendeur avant d’acheter.',
    },
    nextIntro: 'Ensuite : trouvez votre réglage sur le ',
    nextGrindChartLinkText: 'tableau des tailles de mouture',
    nextBestGrindersLinkText: 'lisez notre guide des meilleurs moulins à café',
    nextSubmitLinkText: 'parlez-nous d’un moulin qui nous manque',
  },
};

/** Translated strings for the inline SVG on /grinders/{id}/ (GrinderRangeDiagram.astro, wrapped in
 * DiagramFigure -- DiagramFigure's own title bar text is GRINDER_PAGE_STRINGS.diagramTitle(); this
 * covers only the SVG's internal a11y <title>/<desc> and on-chart labels). Reuses
 * GRINDER_PAGE_STRINGS.rangeLabel for the espresso/filter/coarse band words (capitalized here for
 * row labels) and BREW_METHOD_I18N for each brew method's own name, same as the rest of the
 * /grinders/ page family. */
export interface GrinderRangeDiagramStrings {
  svgTitle: (name: string) => string;
  descRange: (label: string, r: { min: number; max: number } | null) => string;
  noneInDataset: string;
  descTarget: (name: string, min: number, max: number, withinReach: boolean) => string;
  withinReach: string;
  outsideRanges: string;
  burrsLabel: (mm: number, burrType: string) => string;
  noRangeInDataset: (label: string) => string;
  brewMethodTargetsHeading: string;
}

export const GRINDER_RANGE_DIAGRAM_STRINGS: Record<Locale, GrinderRangeDiagramStrings> = {
  es: {
    svgTitle: (name) => `${name}: rangos de molienda en nuestros datos frente a los objetivos por método de preparación`,
    descRange: (label, r) => `Rango de ${label}: ${r ? `${r.min} a ${r.max} µm` : 'ninguno en nuestros datos'}`,
    noneInDataset: 'ninguno en nuestros datos',
    descTarget: (name, min, max, withinReach) => `Objetivo de ${name} ${min} a ${max} µm: ${withinReach ? 'dentro del alcance' : 'fuera de sus rangos'}`,
    withinReach: 'dentro del alcance',
    outsideRanges: 'fuera de sus rangos',
    burrsLabel: (mm, burrType) => `${mm} mm muelas ${burrType}`,
    noRangeInDataset: (label) => `sin rango de ${label.toLowerCase()} en nuestros datos`,
    brewMethodTargetsHeading: 'OBJETIVOS POR MÉTODO (TABLA DE TAMAÑO DE MOLIENDA)',
  },
  de: {
    svgTitle: (name) => `${name}: Mahlbereiche in unseren Daten im Vergleich zu den Zielwerten je Brühmethode`,
    descRange: (label, r) => `${label}-Bereich: ${r ? `${r.min} bis ${r.max} µm` : 'keiner in unseren Daten'}`,
    noneInDataset: 'keiner in unseren Daten',
    descTarget: (name, min, max, withinReach) => `${name}-Zielwert ${min} bis ${max} µm: ${withinReach ? 'erreichbar' : 'außerhalb der Bereiche'}`,
    withinReach: 'erreichbar',
    outsideRanges: 'außerhalb der Bereiche',
    burrsLabel: (mm, burrType) => `${mm} mm ${burrType}-Mahlwerk`,
    noRangeInDataset: (label) => `kein ${label}-Bereich in unseren Daten`,
    brewMethodTargetsHeading: 'ZIELWERTE JE BRÜHMETHODE (MAHLGRAD-TABELLE)',
  },
  fr: {
    svgTitle: (name) => `${name} : plages de mouture dans nos données par rapport aux cibles par méthode d’infusion`,
    descRange: (label, r) => `Plage ${label} : ${r ? `${r.min} à ${r.max} µm` : 'aucune dans nos données'}`,
    noneInDataset: 'aucune dans nos données',
    descTarget: (name, min, max, withinReach) => `Cible ${name} ${min} à ${max} µm : ${withinReach ? 'à portée' : 'hors de ses plages'}`,
    withinReach: 'à portée',
    outsideRanges: 'hors de ses plages',
    burrsLabel: (mm, burrType) => `${mm} mm meules ${burrType}`,
    noRangeInDataset: (label) => `aucune plage ${label.toLowerCase()} dans nos données`,
    brewMethodTargetsHeading: 'CIBLES PAR MÉTHODE (TABLEAU DE TAILLE DE MOUTURE)',
  },
};

export interface RecipeTimerStrings {
  heading: string;
  pause: string;
  startBrewing: string;
  resume: string;
  reset: string;
  now: string;
  nextAt: (at: string, timeLeft: string) => string;
  thenWhenReady: (text: string) => string;
  introNote: (recipe: string) => string;
}

export const RECIPE_TIMER_STRINGS: Record<Locale, RecipeTimerStrings> = {
  es: {
    heading: 'Prepara con el cronómetro',
    pause: 'Pausar',
    startBrewing: 'Empezar',
    resume: 'Reanudar',
    reset: 'Reiniciar',
    now: 'Ahora:',
    nextAt: (at, timeLeft) => `Siguiente a los ${at}, en ${timeLeft}`,
    thenWhenReady: (text) => `Después, cuando esté listo: ${text}`,
    introNote: (recipe) => `Inicia el cronómetro al empezar el primer vertido. Sigue los tiempos propios de ${recipe} y mantiene la pantalla encendida mientras funciona.`,
  },
  de: {
    heading: 'Mit dem Timer brühen',
    pause: 'Pause',
    startBrewing: 'Starten',
    resume: 'Fortsetzen',
    reset: 'Zurücksetzen',
    now: 'Jetzt:',
    nextAt: (at, timeLeft) => `Nächster Schritt bei ${at}, in ${timeLeft}`,
    thenWhenReady: (text) => `Danach, sobald bereit: ${text}`,
    introNote: (recipe) => `Starte den Timer, sobald du den ersten Aufguss beginnst. Er folgt den eigenen Zeiten von ${recipe} und hält den Bildschirm währenddessen an.`,
  },
  fr: {
    heading: 'Préparer avec le minuteur',
    pause: 'Pause',
    startBrewing: 'Démarrer',
    resume: 'Reprendre',
    reset: 'Réinitialiser',
    now: 'Maintenant :',
    nextAt: (at, timeLeft) => `Prochaine étape à ${at}, dans ${timeLeft}`,
    thenWhenReady: (text) => `Ensuite, une fois prêt : ${text}`,
    introNote: (recipe) => `Démarrez le minuteur dès le premier versement. Il suit les temps propres à ${recipe} et garde l’écran allumé pendant qu’il tourne.`,
  },
};

export interface FlavorBrewFinderStrings {
  flavorLegend: string;
  tasteLegend: string;
  brewMethodLabel: string;
  recommendedOption: (name: string) => string;
  alsoSuitsOption: (name: string) => string;
  coffeeLabel: string;
  notSuitedNote: (methodName: string, flavorLabel: string, picks: string) => string;
  outWater: string;
  ratioSub: (n: number) => string;
  outTemperature: string;
  roomTempOrCold: string;
  outGrind: string;
  chartLinkWord: string;
  brightSweetNote: string;
  copyLinkBtn: string;
  readyAtHeading: string;
  readyAtSentence: (hours: number, time: string) => string;
  steepNote: string;
  yourGrinderHeading: string;
  grinderLabel: string;
  whereInRange: { fine: string; coarse: string; finerMid: string; coarserMid: string; middle: string };
  grindRangeSentence: (whereLabel: string, bandLabel: string, min: number, max: number, clicks: number | null) => string;
  grindOutOfRangeNote: string;
  grindNoRangeSentence: (bandLabel: string, methodName: string) => string;
  gridChartLinkText: string;
}

export const FLAVOR_BREW_FINDER_STRINGS: Record<Locale, FlavorBrewFinderStrings> = {
  es: {
    flavorLegend: '1. ¿Qué sabor buscas?',
    tasteLegend: '2. ¿Cómo te gusta?',
    brewMethodLabel: 'Método de preparación',
    recommendedOption: (name) => `${name} (recomendado para este sabor)`,
    alsoSuitsOption: (name) => `${name} (también va bien con este sabor)`,
    coffeeLabel: 'Café',
    notSuitedNote: (methodName, flavorLabel, picks) =>
      `${methodName} no es uno de nuestros métodos recomendados para ${flavorLabel.toLowerCase()}, pero los números siguen sus propios rangos publicados. Nuestros métodos recomendados para este sabor: ${picks}.`,
    outWater: 'Agua',
    ratioSub: (n) => `Ratio 1:${n}`,
    outTemperature: 'Temperatura',
    roomTempOrCold: 'Temperatura ambiente o frío',
    outGrind: 'Molienda',
    chartLinkWord: 'tabla',
    brightSweetNote:
      'Brillante tira hacia el extremo más caliente, ligero y grueso del propio rango de este método, para más claridad; dulce tira hacia su extremo más frío, fuerte y fino, para más cuerpo. Son puntos de partida razonados a partir de los rangos publicados del método, no una medición de laboratorio. Ajusta al gusto.',
    copyLinkBtn: 'Copiar enlace a esta receta',
    readyAtHeading: 'Listo a las',
    readyAtSentence: (hours, time) => `Deja reposar unas ${hours} horas, lo que lo deja listo alrededor de las ${time}.`,
    steepNote: 'Deja reposar a temperatura ambiente o en la nevera; un reposo más corto da un resultado más brillante y claro, uno más largo, más pleno y dulce.',
    yourGrinderHeading: 'Tu molinillo',
    grinderLabel: 'Molinillo',
    whereInRange: { fine: 'el extremo fino', coarse: 'el extremo grueso', finerMid: 'el lado más fino de la mitad', coarserMid: 'el lado más grueso de la mitad', middle: 'la mitad' },
    grindRangeSentence: (whereLabel, bandLabel, min, max, clicks) =>
      `Empieza alrededor de ${whereLabel} de su ${bandLabel.toLowerCase()} (${min}–${max} µm)${clicks != null ? `, unos ${clicks} clics desde su ajuste más fino en ese rango` : ''}.`,
    grindOutOfRangeNote: 'Este objetivo queda fuera de lo que cubre ese rango; lo hemos redondeado a su extremo más cercano.',
    grindNoRangeSentence: (bandLabel, methodName) => `Este molinillo no publica un ${bandLabel.toLowerCase()}, así que no podemos indicar un ajuste para ${methodName.toLowerCase()}.`,
    gridChartLinkText: 'Tabla completa de tamaño de molienda y conversor entre molinillos',
  },
  de: {
    flavorLegend: '1. Welchen Geschmack möchtest du?',
    tasteLegend: '2. Wie magst du ihn?',
    brewMethodLabel: 'Brühmethode',
    recommendedOption: (name) => `${name} (empfohlen für diesen Geschmack)`,
    alsoSuitsOption: (name) => `${name} (passt auch zu diesem Geschmack)`,
    coffeeLabel: 'Kaffee',
    notSuitedNote: (methodName, flavorLabel, picks) =>
      `${methodName} ist nicht unsere Empfehlung für ${flavorLabel.toLowerCase()}, aber die Zahlen unten folgen trotzdem den eigenen veröffentlichten Bereichen dieser Methode. Unsere Empfehlungen für diesen Geschmack: ${picks}.`,
    outWater: 'Wasser',
    ratioSub: (n) => `Verhältnis 1:${n}`,
    outTemperature: 'Temperatur',
    roomTempOrCold: 'Raumtemperatur oder kalt',
    outGrind: 'Mahlgrad',
    chartLinkWord: 'Tabelle',
    brightSweetNote:
      'Spritzig zieht zum heißeren, leichteren, gröberen Ende des eigenen Bereichs dieser Methode für mehr Klarheit; süß zieht zu ihrem kühleren, stärkeren, feineren Ende für mehr Körper. Das sind begründete Ausgangswerte aus den veröffentlichten Bereichen der Methode, keine Labormessung. Nach Geschmack anpassen.',
    copyLinkBtn: 'Link zu diesem Rezept kopieren',
    readyAtHeading: 'Fertig um',
    readyAtSentence: (hours, time) => `Etwa ${hours} Stunden ziehen lassen, dann ist es gegen ${time} fertig.`,
    steepNote: 'Bei Raumtemperatur oder im Kühlschrank ziehen lassen; kürzer ergibt ein klareres, helleres Ergebnis, länger ein volleres, süßeres.',
    yourGrinderHeading: 'Deine Mühle',
    grinderLabel: 'Mühle',
    whereInRange: { fine: 'das feine Ende', coarse: 'das grobe Ende', finerMid: 'die feinere Mitte', coarserMid: 'die gröbere Mitte', middle: 'die Mitte' },
    grindRangeSentence: (whereLabel, bandLabel, min, max, clicks) =>
      `Beginne etwa bei ${whereLabel} ihres ${bandLabel} (${min}–${max} µm)${clicks != null ? `, etwa ${clicks} Klicks von der feinsten Einstellung in diesem Bereich` : ''}.`,
    grindOutOfRangeNote: 'Dieser Zielwert liegt außerhalb dessen, was dieser Bereich abdeckt; wir haben ihn auf das nächste Ende gerundet.',
    grindNoRangeSentence: (bandLabel, methodName) => `Diese Mühle veröffentlicht keinen ${bandLabel}, daher können wir für ${methodName.toLowerCase()} keine Einstellung angeben.`,
    gridChartLinkText: 'Vollständige Mahlgrad-Tabelle und Mühlen-Umrechner',
  },
  fr: {
    flavorLegend: '1. Quel goût recherchez-vous ?',
    tasteLegend: '2. Comment l’aimez-vous ?',
    brewMethodLabel: 'Méthode d’infusion',
    recommendedOption: (name) => `${name} (recommandé pour ce goût)`,
    alsoSuitsOption: (name) => `${name} (convient aussi à ce goût)`,
    coffeeLabel: 'Café',
    notSuitedNote: (methodName, flavorLabel, picks) =>
      `${methodName} ne fait pas partie de nos choix pour ${flavorLabel.toLowerCase()}, mais les chiffres ci-dessous suivent quand même ses propres plages publiées. Nos choix pour ce goût : ${picks}.`,
    outWater: 'Eau',
    ratioSub: (n) => `Ratio 1:${n}`,
    outTemperature: 'Température',
    roomTempOrCold: 'Température ambiante ou froid',
    outGrind: 'Mouture',
    chartLinkWord: 'tableau',
    brightSweetNote:
      'Vif tire vers l’extrémité plus chaude, plus légère et plus grossière de la propre plage de cette méthode, pour plus de clarté ; doux tire vers son extrémité plus fraîche, plus forte et plus fine, pour plus de corps. Ce sont des points de départ raisonnés à partir des plages publiées de la méthode, pas une mesure de laboratoire. Ajustez au goût.',
    copyLinkBtn: 'Copier le lien vers cette recette',
    readyAtHeading: 'Prêt à',
    readyAtSentence: (hours, time) => `Laissez infuser environ ${hours} heures, ce qui le rend prêt vers ${time}.`,
    steepNote: 'Laissez infuser à température ambiante ou au réfrigérateur ; une infusion plus courte donne un résultat plus vif et plus clair, plus longue, plus plein et plus doux.',
    yourGrinderHeading: 'Votre moulin',
    grinderLabel: 'Moulin',
    whereInRange: { fine: 'l’extrémité fine', coarse: 'l’extrémité grossière', finerMid: 'le côté plus fin du milieu', coarserMid: 'le côté plus grossier du milieu', middle: 'le milieu' },
    grindRangeSentence: (whereLabel, bandLabel, min, max, clicks) =>
      `Commencez autour de ${whereLabel} de sa ${bandLabel.toLowerCase()} (${min}–${max} µm)${clicks != null ? `, à peu près ${clicks} clics depuis son réglage le plus fin dans cette plage` : ''}.`,
    grindOutOfRangeNote: 'Cette cible se situe hors de ce que couvre cette plage ; nous l’avons arrondie à son extrémité la plus proche.',
    grindNoRangeSentence: (bandLabel, methodName) => `Ce moulin ne publie pas de ${bandLabel.toLowerCase()}, nous ne pouvons donc pas indiquer de réglage pour ${methodName.toLowerCase()}.`,
    gridChartLinkText: 'Tableau complet de taille de mouture et convertisseur entre moulins',
  },
};
