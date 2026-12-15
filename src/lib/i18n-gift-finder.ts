/**
 * Per-locale overrides for gift-finder.ts's budget/recipient labels and the 8 hand-written
 * non-grinder gift ideas (keyed by id, falling back to English for any id missing from a locale's
 * map), plus labels for the three grinder categories shared with the rest of the site's tools.
 */
import type { Locale } from './i18n';
import type { Budget, Recipient } from './gift-finder';
import type { Category } from './grinder-schema';

export const BUDGET_I18N: Record<Locale, Record<Budget, string>> = {
  es: {
    'under-50': 'Menos de 50 $',
    '50-150': '50 a 150 $',
    '150-350': '150 a 350 $',
    '350-plus': '350 $ o más',
  },
  de: {
    'under-50': 'Unter 50 $',
    '50-150': '50 bis 150 $',
    '150-350': '150 bis 350 $',
    '350-plus': '350 $ und mehr',
  },
  fr: {
    'under-50': 'Moins de 50 $',
    '50-150': '50 à 150 $',
    '150-350': '150 à 350 $',
    '350-plus': '350 $ et plus',
  },
};

export const RECIPIENT_I18N: Record<Locale, Record<Recipient, { label: string; hint: string }>> = {
  es: {
    'new-to-good-coffee': { label: 'Se está iniciando en el buen café', hint: 'Ahora toma café preenvasado o de cápsulas' },
    'already-serious': { label: 'Ya tiene un molinillo que le encanta', hint: 'Necesita una mejora o un accesorio, no un primer molinillo' },
    'minimalist-traveler': { label: 'Minimalista o viajero frecuente', hint: 'Cocina pequeña, equipaje de mano o kit de acampada' },
    'treat-them': { label: 'Un capricho, el presupuesto no es el límite', hint: 'Busca lo mejor de lo que encaje' },
  },
  de: {
    'new-to-good-coffee': { label: 'Entdeckt gerade erst guten Kaffee', hint: 'Trinkt derzeit vorgemahlenen Kaffee oder Kapseln' },
    'already-serious': { label: 'Hat schon eine Mühle, die er/sie liebt', hint: 'Braucht ein Upgrade oder Zubehör, keine erste Mühle' },
    'minimalist-traveler': { label: 'Minimalist oder Vielreisender', hint: 'Kleine Küche, Handgepäck oder Camping-Ausrüstung' },
    'treat-them': { label: 'Eine Freude machen, Budget spielt keine Rolle', hint: 'Sucht das Beste, was passt' },
  },
  fr: {
    'new-to-good-coffee': { label: 'Découvre tout juste le bon café', hint: 'Boit actuellement du café prémoulu ou en dosettes' },
    'already-serious': { label: "A déjà un moulin qu'il/elle adore", hint: 'A besoin d’une amélioration ou d’un accessoire, pas d’un premier moulin' },
    'minimalist-traveler': { label: 'Minimaliste ou grand voyageur', hint: 'Petite cuisine, bagage à main ou kit de camping' },
    'treat-them': { label: 'Faire plaisir, le budget n’est pas un problème', hint: 'Cherche ce qui se fait de mieux dans la gamme' },
  },
};

export const NON_GRINDER_GIFT_I18N: Record<Locale, Record<string, { name: string; note: string }>> = {
  es: {
    scale: {
      name: 'Una báscula digital de café (resolución de 0,1 g)',
      note: 'La mejora más barata hacia una taza mejor y más repetible; combina con nuestra calculadora de ratio.',
    },
    canister: {
      name: 'Un bote de almacenamiento hermético con válvula unidireccional',
      note: 'Deja que los granos tostados liberen CO2 sin dejar entrar aire, lo que los mantiene frescos más tiempo.',
    },
    kettle: {
      name: 'Una tetera de cuello de cisne',
      note: 'Un vertido fino y controlable importa más para el pour-over que casi cualquier otro accesorio individual.',
    },
    subscription: {
      name: 'Una suscripción a un tostador de especialidad',
      note: 'Varios meses de granos frescos con fecha de tueste; busca uno que indique la fecha de tueste en la bolsa.',
    },
    'manual-espresso': {
      name: 'Una cafetera manual de espresso o afín a la moka para cocinas pequeñas',
      note: 'Una cafetera de palanca o tipo moka da concentración estilo espresso sin el tamaño de una máquina completa.',
    },
    'wdt-kit': {
      name: 'Una herramienta WDT y un kit de preparación de la pastilla',
      note: 'La distribución con aguja y un tamper de precisión importan más a la consistencia del shot de lo que la mayoría espera por el precio.',
    },
    'single-boiler': {
      name: 'Una máquina de espresso de caldera única',
      note: 'El punto en el que una máquina de verdad, no solo un molinillo, se convierte en el mejor regalo para alguien serio con el espresso.',
    },
    course: {
      name: 'Un curso profesional de cata o barista',
      note: 'Un regalo de experiencia en vez de equipo, para alguien que ya tiene el equipo y quiere la habilidad.',
    },
  },
  de: {
    scale: {
      name: 'Eine digitale Kaffeewaage (0,1 g Auflösung)',
      note: 'Das günstigste Einzel-Upgrade zu einer besseren, wiederholbaren Tasse; passt zu unserem Ratio-Rechner.',
    },
    canister: {
      name: 'Ein luftdichter Aufbewahrungsbehälter mit Einwegventil',
      note: 'Lässt gerösteten Bohnen CO2 entweichen, ohne Luft hereinzulassen, was sie länger frisch hält.',
    },
    kettle: {
      name: 'Ein Schwanenhalskessel',
      note: 'Ein dünner, kontrollierbarer Guss ist für Pour-over wichtiger als fast jedes andere einzelne Zubehörteil.',
    },
    subscription: {
      name: 'Ein Abo bei einer Spezialitätenrösterei',
      note: 'Mehrere Monate frischer, röstdatierter Bohnen; achte auf eines, das ein Röstdatum auf der Tüte angibt.',
    },
    'manual-espresso': {
      name: 'Ein manueller Espresso- oder mokaähnlicher Bereiter für kleine Küchen',
      note: 'Ein Hebel- oder Moka-ähnlicher Bereiter liefert espressoartige Konzentration ohne den Platzbedarf einer vollen Maschine.',
    },
    'wdt-kit': {
      name: 'Ein WDT-Werkzeug und Puck-Vorbereitungs-Set',
      note: 'Nadelverteilung und ein Präzisionstamper beeinflussen die Shot-Konsistenz stärker, als die meisten für den Preis erwarten.',
    },
    'single-boiler': {
      name: 'Eine Espressomaschine mit einem Boiler',
      note: 'Der Punkt, an dem eine echte Maschine, nicht nur eine Mühle, das bessere Geschenk für jemanden wird, der Espresso ernst nimmt.',
    },
    course: {
      name: 'Ein professioneller Cupping- oder Barista-Kurs',
      note: 'Ein Erlebnisgeschenk statt Ausrüstung, für jemanden, der die Ausrüstung schon hat und die Fähigkeit möchte.',
    },
  },
  fr: {
    scale: {
      name: 'Une balance à café numérique (résolution de 0,1 g)',
      note: "L'amélioration la moins chère vers une tasse meilleure et plus reproductible ; se marie avec notre calculateur de ratio.",
    },
    canister: {
      name: 'Un récipient de conservation hermétique à valve unidirectionnelle',
      note: "Laisse les grains torréfiés dégazer le CO2 sans laisser entrer l'air, ce qui les garde frais plus longtemps.",
    },
    kettle: {
      name: 'Une bouilloire à col de cygne',
      note: "Un versement fin et maîtrisé compte plus pour le pour-over que presque tout autre accessoire à lui seul.",
    },
    subscription: {
      name: 'Un abonnement chez un torréfacteur spécialisé',
      note: "Plusieurs mois de grains frais et datés de torréfaction ; cherchez-en un qui indique la date de torréfaction sur le sachet.",
    },
    'manual-espresso': {
      name: 'Une machine à espresso manuelle ou de type moka pour petites cuisines',
      note: "Une machine à levier ou de type moka donne une concentration façon espresso sans l'encombrement d'une machine complète.",
    },
    'wdt-kit': {
      name: 'Un outil WDT et un kit de préparation de la galette',
      note: "La distribution à l'aiguille et un tamper de précision comptent plus pour la régularité du shot que la plupart ne l'imaginent pour ce prix.",
    },
    'single-boiler': {
      name: 'Une machine à espresso à chaudière unique',
      note: "Le point où une vraie machine, pas seulement un moulin, devient le meilleur cadeau pour quelqu'un de sérieux sur l'espresso.",
    },
    course: {
      name: 'Un cours professionnel de cupping ou de barista',
      note: "Un cadeau d'expérience plutôt que de matériel, pour quelqu'un qui possède déjà l'équipement et veut la compétence.",
    },
  },
};

export const CATEGORY_I18N: Record<Locale, Record<Category, string>> = {
  es: { hand: 'manual', 'single-dose': 'monodosis', 'hopper-electric': 'eléctrico con tolva' },
  de: { hand: 'Handmühle', 'single-dose': 'Single-Dose', 'hopper-electric': 'elektrisch mit Bohnenbehälter' },
  fr: { hand: 'manuel', 'single-dose': 'single dose', 'hopper-electric': 'électrique à trémie' },
};
