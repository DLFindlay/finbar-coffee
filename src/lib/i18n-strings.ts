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
