/**
 * Per-locale overrides for water-hardness.ts's US state names and hardness classification labels.
 * US state names are mostly identical across es/de/fr, but a handful have a distinct localized form
 * (e.g. "Nueva York", "Neu-Mexiko", "Californie"). A state missing from a locale's map falls back to
 * its English name, so this never needs to be exhaustive to stay correct.
 */
import type { Locale } from './i18n';
import type { HardnessClass } from './water-hardness';

export const STATE_NAME_I18N: Record<Locale, Record<string, string>> = {
  es: {
    California: 'California',
    'New York': 'Nueva York',
    'New Jersey': 'Nueva Jersey',
    'New Mexico': 'Nuevo México',
    'New Hampshire': 'Nuevo Hampshire',
    Louisiana: 'Luisiana',
    Pennsylvania: 'Pensilvania',
    'North Carolina': 'Carolina del Norte',
    'South Carolina': 'Carolina del Sur',
    'North Dakota': 'Dakota del Norte',
    'South Dakota': 'Dakota del Sur',
    'West Virginia': 'Virginia Occidental',
    'District of Columbia': 'Distrito de Columbia',
  },
  de: {
    California: 'Kalifornien',
    'New York': 'New York',
    'New Jersey': 'New Jersey',
    'New Mexico': 'Neumexiko',
    'New Hampshire': 'New Hampshire',
    Louisiana: 'Louisiana',
    Pennsylvania: 'Pennsylvania',
    'North Carolina': 'North Carolina',
    'South Carolina': 'South Carolina',
    'North Dakota': 'North Dakota',
    'South Dakota': 'South Dakota',
    'West Virginia': 'West Virginia',
    Virginia: 'Virginia',
    'District of Columbia': 'District of Columbia',
  },
  fr: {
    California: 'Californie',
    'New York': 'New York',
    'New Jersey': 'New Jersey',
    'New Mexico': 'Nouveau-Mexique',
    'New Hampshire': 'New Hampshire',
    Louisiana: 'Louisiane',
    Pennsylvania: 'Pennsylvanie',
    'North Carolina': 'Caroline du Nord',
    'South Carolina': 'Caroline du Sud',
    'North Dakota': 'Dakota du Nord',
    'South Dakota': 'Dakota du Sud',
    'West Virginia': 'Virginie-Occidentale',
    Virginia: 'Virginie',
    'District of Columbia': 'District de Columbia',
  },
};

export function stateNameFor(locale: Locale | undefined, state: string): string {
  return (locale && STATE_NAME_I18N[locale][state]) || state;
}

export const HARDNESS_CLASS_I18N: Record<Locale, Record<HardnessClass, string>> = {
  es: {
    Soft: 'Blanda',
    'Moderately hard': 'Moderadamente dura',
    Hard: 'Dura',
    'Very hard': 'Muy dura',
  },
  de: {
    Soft: 'Weich',
    'Moderately hard': 'Mittelhart',
    Hard: 'Hart',
    'Very hard': 'Sehr hart',
  },
  fr: {
    Soft: 'Douce',
    'Moderately hard': 'Moyennement dure',
    Hard: 'Dure',
    'Very hard': 'Très dure',
  },
};
