/**
 * Per-locale overrides for espresso-symptoms.ts's symptom data (label, cause, fix, detail, and now
 * symptom -- added in batch 18 when /guides/espresso-troubleshooting/ itself was translated, since
 * its table is the one place that field is rendered). The `mechanical` flag isn't duplicated here.
 * A symptom id missing from a locale's map falls back to the English string, so a newly added
 * symptom never breaks a translated page.
 */
import type { Locale } from './i18n';

export interface EspressoSymptomText {
  label: string;
  /** Takes the espresso brew method's `time` range (locale-neutral numerals, not translated). */
  symptom: (time: string) => string;
  cause: string;
  fix: string;
  detail: string;
}

export const ESPRESSO_SYMPTOM_I18N: Record<Locale, Record<string, EspressoSymptomText>> = {
  es: {
    'fast-sour': {
      label: 'El shot sale demasiado rápido, sabe ácido o fino',
      symptom: (time) => `El shot termina bastante antes de ${time}, sabe ácido o fino`,
      cause: 'Subextracción: molienda demasiado gruesa para la dosis/cesta',
      fix: 'Muele más fino, manteniendo fijos la dosis y el resultado objetivo',
      detail:
        'Un shot rápido de sabor ácido y fino es una subextracción clásica: el agua pasó por la pastilla demasiado rápido para extraer suficiente de los posos. Muele más fino en pasos pequeños y vuelve a sacar un shot con la misma dosis y resultado objetivo antes de cambiar cualquier otra cosa.',
    },
    'slow-bitter': {
      label: 'El shot sale demasiado lento o se detiene, sabe amargo o áspero',
      symptom: (time) => `El shot se alarga más de ${time} o se detiene antes de alcanzar el peso objetivo`,
      cause: 'Sobreextracción: molienda demasiado fina',
      fix: 'Muele más grueso, manteniendo fijos la dosis y el resultado objetivo',
      detail:
        'Un shot lento o detenido de sabor amargo, áspero o seco es sobreextracción: el agua pasó demasiado tiempo en contacto con los posos, extrayendo compuestos que saben mal pasado cierto punto. Muele más grueso en pasos pequeños, manteniendo iguales la dosis y el resultado objetivo.',
    },
    'no-crema': {
      label: 'Crema fina, pálida o ausente',
      symptom: () => 'Crema fina, pálida o ausente',
      cause: 'Granos no frescos (CO2 ya liberado), molienda demasiado gruesa, o máquina vieja o de baja presión',
      fix: 'Revisa primero la fecha de tueste; si los granos están frescos, muele más fino y revisa la presión de la máquina',
      detail:
        'Revisa la fecha de tueste antes de tocar el molinillo. La crema viene en gran parte del CO2 que liberan los granos, y los granos que ya pasaron su punto óptimo de frescura simplemente tienen menos para dar; ningún cambio de molienda arregla granos no frescos. Si los granos están realmente frescos y la crema sigue siendo fina, una molienda demasiado gruesa o una máquina que no alcanza la presión completa son lo siguiente a revisar.',
    },
    channeling: {
      label: 'El chorro salpica, se divide o corre de forma irregular',
      symptom: () => 'El shot salpica, sale a chorros o el flujo se divide de forma irregular desde el portafiltro',
      cause: 'Canalización: el agua abre un camino en la pastilla en vez de fluir de forma uniforme',
      fix: 'Revisa el nivel del apisonado y la distribución antes de cambiar la molienda',
      detail:
        'Esto es canalización: el agua encuentra un camino fácil a través de un hueco o punto débil de la pastilla en vez de fluir por ella de forma uniforme, a menudo con sabor ácido y amargo a la vez porque distintas partes de la misma pastilla se sobre y subextrajeron al mismo tiempo. Viene de cómo se preparó la pastilla (nivel de apisonado, distribución, huecos contra la pared de la cesta), no del ajuste de molienda, así que revisa eso antes de cambiar la molienda.',
    },
    inconsistent: {
      label: 'Sabe distinto de un shot a otro, con los mismos ajustes',
      symptom: () => 'Sabe distinto de un shot a otro con el mismo ajuste',
      cause: 'Dosis, apisonado o distribución inconsistentes, no el ajuste de molienda en sí',
      fix: 'Pesa la dosis con precisión; estandariza la técnica de distribución y apisonado',
      detail:
        'Si el ajuste de molienda y la receta realmente no cambiaron, la variación de un shot a otro suele venir de la técnica: dosis pesada sin precisión, distribución desigual antes de apisonar, o un apisonado que cae con ángulo o fuerza distintos cada vez. Pesa la dosis al décimo de gramo y estandariza la distribución y el apisonado antes de sospechar del molinillo.',
    },
    static: {
      label: 'Los posos se apelmazan o se pegan antes de apisonar',
      symptom: () => 'Los posos se apelmazan o se pegan al portafiltro/embudo antes de apisonar',
      cause: 'Electricidad estática de la molienda, no un problema de extracción',
      fix: 'Una gota de agua en los granos antes de moler (la técnica Ross Droplet) neutraliza la estática',
      detail:
        'Esto es electricidad estática del propio proceso de molienda, no un problema de extracción, y no indica nada sobre tu ajuste de molienda. Un rastro de agua en los granos antes de moler, la técnica Ross Droplet (RDT), neutraliza la carga y detiene el apelmazamiento y el desorden.',
    },
  },
  de: {
    'fast-sour': {
      label: 'Shot läuft zu schnell, schmeckt sauer oder dünn',
      symptom: (time) => `Shot ist deutlich vor ${time} fertig, schmeckt sauer oder dünn`,
      cause: 'Unterextraktion: Mahlgrad zu grob für Einwaage/Siebkorb',
      fix: 'Feiner mahlen, Einwaage und Zielausbeute dabei unverändert lassen',
      detail:
        'Ein schneller, sauer und dünn schmeckender Shot ist klassische Unterextraktion: Wasser floss zu schnell durch den Puck, um genug aus dem Kaffeemehl zu lösen. In kleinen Schritten feiner mahlen und mit gleicher Einwaage und Zielausbeute erneut beziehen, bevor etwas anderes geändert wird.',
    },
    'slow-bitter': {
      label: 'Shot läuft zu langsam oder stockt, schmeckt bitter oder scharf',
      symptom: (time) => `Shot läuft länger als ${time} oder stockt, bevor das Zielgewicht erreicht ist`,
      cause: 'Überextraktion: Mahlgrad zu fein',
      fix: 'Gröber mahlen, Einwaage und Zielausbeute dabei unverändert lassen',
      detail:
        'Ein langsamer oder stockender Shot, der bitter, scharf oder trocken schmeckt, ist Überextraktion: Wasser war zu lange in Kontakt mit dem Kaffeemehl und löste Stoffe heraus, die ab einem gewissen Punkt unangenehm schmecken. In kleinen Schritten gröber mahlen, bei gleicher Einwaage und Zielausbeute.',
    },
    'no-crema': {
      label: 'Dünne, blasse oder fehlende Crema',
      symptom: () => 'Dünne, blasse oder fehlende Crema',
      cause: 'Altbackene Bohnen (CO2 entwichen), zu grober Mahlgrad, oder alte/druckschwache Maschine',
      fix: 'Zuerst das Röstdatum prüfen; sind die Bohnen frisch, feiner mahlen und den Maschinendruck prüfen',
      detail:
        'Prüfe das Röstdatum, bevor du am Mahlwerk drehst. Crema entsteht größtenteils aus dem CO2, das die Bohnen abgeben, und Bohnen jenseits ihrer Frischespitze haben schlicht weniger davon übrig; keine Mahlgrad-Änderung repariert altbackene Bohnen. Sind die Bohnen wirklich frisch und die Crema trotzdem dünn, sind ein zu grober Mahlgrad oder eine Maschine, die nicht den vollen Druck erreicht, als Nächstes zu prüfen.',
    },
    channeling: {
      label: 'Strahl spritzt, teilt sich oder läuft ungleichmäßig',
      symptom: () => 'Shot spritzt, stößt oder der Strahl teilt sich ungleichmäßig aus dem Siebträger',
      cause: 'Channeling: Wasser schneidet sich einen Weg durch den Puck, statt gleichmäßig zu fließen',
      fix: 'Tamping-Ebene und Verteilung prüfen, bevor der Mahlgrad geändert wird',
      detail:
        'Das ist Channeling: Wasser findet einen leichten Weg durch eine Lücke oder Schwachstelle im Puck, statt gleichmäßig hindurchzufließen, oft gleichzeitig sauer und bitter schmeckend, weil unterschiedliche Teile desselben Pucks zugleich über- und unterextrahiert wurden. Es kommt von der Vorbereitung des Pucks (Tamping-Ebene, Verteilung, Lücken an der Siebkorbwand), nicht vom Mahlgrad, also das zuerst prüfen, bevor der Mahlgrad geändert wird.',
    },
    inconsistent: {
      label: 'Schmeckt von Shot zu Shot unterschiedlich, bei gleichen Einstellungen',
      symptom: () => 'Schmeckt von Shot zu Shot unterschiedlich bei identischer Einstellung',
      cause: 'Uneinheitliche Einwaage, Tamping oder Verteilung, nicht der Mahlgrad selbst',
      fix: 'Einwaage präzise abwiegen; Verteilungs- und Tamping-Technik vereinheitlichen',
      detail:
        'Bleiben Mahlgrad und Rezept wirklich unverändert, kommt die Schwankung von Shot zu Shot meist von der Technik: ungenau abgewogene Einwaage, ungleichmäßige Verteilung vor dem Tampen, oder ein Tamping, das jedes Mal in anderem Winkel oder mit anderer Kraft landet. Einwaage auf ein Zehntel Gramm genau abwiegen und Verteilung und Tamping vereinheitlichen, bevor das Mahlwerk in Verdacht gerät.',
    },
    static: {
      label: 'Kaffeemehl klumpt oder klebt vor dem Tampen',
      symptom: () => 'Kaffeemehl klumpt oder klebt vor dem Tampen am Siebträger/Trichter',
      cause: 'Statische Elektrizität vom Mahlen, kein Extraktionsproblem',
      fix: 'Ein Spritzer Wasser auf die Bohnen vor dem Mahlen (die Ross-Droplet-Technik) neutralisiert die Statik',
      detail:
        'Das ist statische Elektrizität vom Mahlvorgang selbst, kein Extraktionsproblem, und sagt nichts über den Mahlgrad aus. Ein Spritzer Wasser auf die Bohnen vor dem Mahlen, die Ross Droplet Technique (RDT), neutralisiert die Ladung und stoppt das Klumpen und die Sauerei.',
    },
  },
  fr: {
    'fast-sour': {
      label: 'Le shot coule trop vite, goût acide ou fade',
      symptom: (time) => `Le shot finit bien avant ${time}, goût acide ou fade`,
      cause: 'Sous-extraction : mouture trop grossière pour la dose/le panier',
      fix: 'Moulez plus fin, en gardant la dose et le rendement cible fixes',
      detail:
        "Un shot rapide au goût acide et fade est une sous-extraction classique : l'eau a traversé la galette trop vite pour extraire assez des grains moulus. Moulez plus fin par petits paliers et retirez un shot à la même dose et au même rendement cible avant de changer autre chose.",
    },
    'slow-bitter': {
      label: 'Le shot coule trop lentement ou se bloque, goût amer ou dur',
      symptom: (time) => `Le shot dépasse ${time} ou se bloque avant d'atteindre le poids cible`,
      cause: 'Sur-extraction : mouture trop fine',
      fix: 'Moulez plus grossier, en gardant la dose et le rendement cible fixes',
      detail:
        "Un shot lent ou bloqué au goût amer, dur ou sec est une sur-extraction : l'eau est restée trop longtemps en contact avec la mouture, extrayant des composés au goût désagréable passé un certain point. Moulez plus grossier par petits paliers, en gardant la dose et le rendement cible identiques.",
    },
    'no-crema': {
      label: 'Crème fine, pâle ou absente',
      symptom: () => 'Crème fine, pâle ou absente',
      cause: 'Grains pas frais (CO2 dégagé), mouture trop grossière, ou machine ancienne/à basse pression',
      fix: "Vérifiez d'abord la date de torréfaction ; si les grains sont frais, moulez plus fin et vérifiez la pression de la machine",
      detail:
        "Vérifiez la date de torréfaction avant de toucher au moulin. La crème vient en grande partie du CO2 que dégagent les grains, et des grains passé leur pic de fraîcheur en ont simplement moins à donner ; aucun changement de mouture ne répare des grains pas frais. Si les grains sont vraiment frais et que la crème reste fine, une mouture trop grossière ou une machine n'atteignant pas sa pleine pression sont les points suivants à vérifier.",
    },
    channeling: {
      label: 'Le jet gicle, se divise ou coule de façon irrégulière',
      symptom: () => "Le shot gicle, crachote ou le jet se divise de façon irrégulière depuis le porte-filtre",
      cause: "Chenalage : l'eau se fraie un chemin dans la galette au lieu de s'écouler uniformément",
      fix: 'Vérifiez le niveau de tassage et la distribution avant de changer la mouture',
      detail:
        "C'est du chenalage : l'eau trouve un chemin facile à travers un creux ou un point faible de la galette au lieu de s'écouler uniformément, avec souvent un goût acide et amer à la fois car différentes parties de la même galette ont été sur- et sous-extraites en même temps. Cela vient de la préparation de la galette (niveau de tassage, distribution, espaces contre la paroi du panier), pas du réglage de mouture, donc vérifiez cela avant de changer la mouture.",
    },
    inconsistent: {
      label: "Goût différent d'un shot à l'autre, mêmes réglages",
      symptom: () => "Goût différent d'un shot à l'autre avec le même réglage",
      cause: 'Dose, tassage ou distribution incohérents, pas le réglage de mouture lui-même',
      fix: 'Pesez la dose avec précision ; normalisez la technique de distribution et de tassage',
      detail:
        "Si le réglage de mouture et la recette sont vraiment inchangés, la variation d'un shot à l'autre vient généralement de la technique : dose pesée approximativement, distribution inégale avant le tassage, ou un tassage qui tombe à un angle ou avec une force différente à chaque fois. Pesez la dose au dixième de gramme près et normalisez la distribution et le tassage avant de soupçonner le moulin.",
    },
    static: {
      label: 'La mouture s’agglutine ou colle avant le tassage',
      symptom: () => "La mouture s'agglutine ou colle au porte-filtre/entonnoir avant le tassage",
      cause: "Électricité statique due à la mouture, pas un problème d'extraction",
      fix: "Une trace d'eau sur les grains avant la mouture (la technique Ross Droplet) neutralise la statique",
      detail:
        "C'est de l'électricité statique due au processus de mouture lui-même, pas un problème d'extraction, et cela n'indique rien sur votre réglage de mouture. Une trace d'eau sur les grains avant la mouture, la Ross Droplet Technique (RDT), neutralise la charge et arrête l'agglutination et le désordre.",
    },
  },
};
