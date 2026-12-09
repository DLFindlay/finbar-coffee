/**
 * Espresso symptom-to-fix data, shared by the espresso-troubleshooting guide's table and the
 * espresso-troubleshooter tool's symptom-picker, so the two can't drift apart. `mechanical: true`
 * marks a symptom that isn't an extraction problem at all (channeling, static), so the tool can
 * steer away from "just change the grind" advice for those.
 */
import { METHOD_BY_ID } from './brew-methods';

const esp = METHOD_BY_ID.espresso;

export interface EspressoSymptom {
  id: string;
  /** Short label for a picker button. */
  label: string;
  /** Fuller symptom description, as used in the guide's table. */
  symptom: string;
  cause: string;
  fix: string;
  /** Longer explanation shown once a symptom is picked. */
  detail: string;
  mechanical?: boolean;
}

export const ESPRESSO_SYMPTOMS: EspressoSymptom[] = [
  {
    id: 'fast-sour',
    label: 'Shot runs too fast, tastes sour or thin',
    symptom: `Shot finishes well under ${esp.time}, tastes sour or thin`,
    cause: 'Under-extraction: grind too coarse for the dose/basket',
    fix: 'Grind finer, keeping dose and target yield fixed',
    detail:
      'A fast, sour, thin-tasting shot is classic under-extraction: water moved through the puck too quickly to pull enough out of the grounds. Grind finer in small steps and re-pull at the same dose and target yield before changing anything else.',
  },
  {
    id: 'slow-bitter',
    label: 'Shot runs too slow or stalls, tastes bitter or harsh',
    symptom: `Shot runs past ${esp.time} or stalls before reaching target weight`,
    cause: 'Over-extraction: grind too fine',
    fix: 'Grind coarser, keeping dose and target yield fixed',
    detail:
      'A slow or stalled shot that tastes bitter, harsh or dry is over-extraction: water spent too long in contact with the grounds, pulling out compounds that taste unpleasant past a certain point. Grind coarser in small steps, keeping dose and target yield the same.',
  },
  {
    id: 'no-crema',
    label: 'Thin, pale or missing crema',
    symptom: 'Thin, pale or absent crema',
    cause: 'Stale beans (off-gassed CO2), too-coarse grind, or old/low-pressure machine',
    fix: 'Check roast date first; if beans are fresh, grind finer and check machine pressure',
    detail:
      'Check the roast date before touching the grinder. Crema comes largely from CO2 the beans off-gas, and beans past their peak freshness simply have less of it left to give; no grind change fixes stale beans. If the beans are genuinely fresh and crema is still thin, a too-coarse grind or a machine not reaching full pressure are the next things to check.',
  },
  {
    id: 'channeling',
    label: 'Stream sprays, splits or runs unevenly',
    symptom: 'Shot sprays, spurts or the stream splits unevenly from the portafilter',
    cause: 'Channeling: water cutting a path through the puck instead of flowing evenly',
    fix: 'Check tamp level and distribution before changing grind',
    detail:
      'This is channeling: water finding an easy path through a gap or weak spot in the puck instead of flowing through it evenly, often tasting sour and bitter at once because different parts of the same puck over- and under-extracted together. It comes from how the puck was prepared (tamp level, distribution, gaps against the basket wall), not from the grind setting, so check those before changing grind.',
    mechanical: true,
  },
  {
    id: 'inconsistent',
    label: 'Tastes different shot to shot, same settings',
    symptom: 'Tastes different shot to shot at the identical setting',
    cause: 'Inconsistent dose, tamp, or distribution, not the grind setting itself',
    fix: 'Weigh dose precisely; standardize distribution and tamp technique',
    detail:
      'If the grind setting and recipe are genuinely unchanged, shot-to-shot variation usually comes from technique: dose weighed loosely, uneven distribution before tamping, or a tamp that lands at a different angle or force each time. Weigh dose to the tenth of a gram and standardize distribution and tamp before suspecting the grinder.',
    mechanical: true,
  },
  {
    id: 'static',
    label: 'Grounds clump or stick before tamping',
    symptom: 'Grounds clump or stick to the portafilter/funnel before tamping',
    cause: 'Static electricity from grinding, not an extraction problem',
    fix: 'A trace of water on the beans before grinding (the Ross Droplet Technique) neutralizes the static',
    detail:
      "This is static electricity from the grinding process itself, not an extraction problem, and it doesn't indicate anything about your grind setting. A trace of water on the beans before grinding, the Ross Droplet Technique (RDT), neutralizes the charge and stops the clumping and mess.",
    mechanical: true,
  },
];
