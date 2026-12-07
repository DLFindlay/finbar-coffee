/**
 * Quiz-scoring tests, run against the real dataset so a data change that breaks a recommendation
 * fails CI. Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  matchGrinders,
  answersToQuery,
  answersFromQuery,
  micronsPerStep,
  BUDGETS,
  type Answers,
  type MatchGrinder,
} from '../src/lib/grinder-match.ts';

const all = JSON.parse(readFileSync(new URL('../data/grinders.json', import.meta.url), 'utf8')) as MatchGrinder[];
const combos: Answers[] = [];
for (const methods of [['espresso'], ['pour-over'], ['french-press'], ['espresso', 'pour-over'], ['aeropress'], ['drip'], ['moka-pot'], ['cold-brew']] as Answers['methods'][])
  for (const budget of BUDGETS.map((b) => b.id))
    for (const kind of ['hand', 'electric', 'either'] as const)
      for (const priority of ['value', 'consistency', 'workflow'] as const) combos.push({ methods, budget, kind, priority });

test('every result respects budget, kind and espresso capability', () => {
  for (const a of combos) {
    const max = BUDGETS.find((b) => b.id === a.budget)!.max;
    for (const { grinder: g } of matchGrinders(all, a)) {
      assert.ok(g.price_usd <= max, `${g.id} over budget for ${answersToQuery(a)}`);
      if (a.kind === 'hand') assert.equal(g.category, 'hand');
      if (a.kind === 'electric') assert.notEqual(g.category, 'hand');
      if (a.methods.includes('espresso')) assert.ok(g.espresso_um, `${g.id} has no espresso range`);
    }
  }
});

test('common answers always get at least one recommendation', () => {
  const common: Answers[] = [
    { methods: ['pour-over'], budget: '100-250', kind: 'either', priority: 'value' },
    { methods: ['espresso'], budget: '250-500', kind: 'electric', priority: 'consistency' },
    { methods: ['espresso'], budget: '100-250', kind: 'hand', priority: 'consistency' },
    { methods: ['french-press'], budget: 'under-100', kind: 'either', priority: 'value' },
    { methods: ['drip'], budget: '100-250', kind: 'electric', priority: 'workflow' },
  ];
  for (const a of common) assert.ok(matchGrinders(all, a).length > 0, `no match for ${answersToQuery(a)}`);
});

test('every reason ends with a dated price', () => {
  const r = matchGrinders(all, { methods: ['pour-over'], budget: 'any', kind: 'either', priority: 'value' });
  for (const m of r) assert.match(m.reasons.at(-1)!, /price checked \d{4}-\d{2}-\d{2}/);
});

test('answers survive a round trip through the URL', () => {
  const a: Answers = { methods: ['espresso', 'pour-over'], budget: '250-500', kind: 'electric', priority: 'workflow' };
  assert.deepEqual(answersFromQuery(answersToQuery(a)), a);
  assert.equal(answersFromQuery('m=nonsense&b=any&k=hand&p=value'), null);
});

test('step notes parse', () => {
  assert.equal(micronsPerStep('12.5 microns per click (200 total clicks)'), 12.5);
  assert.equal(micronsPerStep(undefined), null);
});
