/**
 * Flavor-brew recommendation tests. Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  recommend,
  brewSteps,
  readyAt,
  flashBrew,
  coolingMinutes,
  boilingPointF,
  grindSuggestion,
  FLAVOR_GROUPS,
  TASTES,
  midTimeSec,
} from '../src/lib/flavor-brew.ts';
import { BREW_METHODS, METHOD_BY_ID } from '../src/lib/brew-methods.ts';
import { grindersFileSchema } from '../src/lib/grinder-schema.ts';

// Parsed the same way src/lib/grinders.ts parses it at build time, so micron ranges are real
// { min, max } objects (the raw JSON stores them as [min, max] tuples).
const raw = JSON.parse(readFileSync(new URL('../data/grinders.json', import.meta.url), 'utf8'));
const grinders = grindersFileSchema.parse(raw);

test('every flavor group names a real brew method, best match first', () => {
  for (const g of FLAVOR_GROUPS) {
    assert.ok(g.methods.length > 0, `${g.id} lists no methods`);
    for (const m of g.methods) assert.ok(METHOD_BY_ID[m], `${g.id} references unknown method ${m}`);
  }
});

test('bright and sweet move ratio, temp and grind in opposite directions from balanced', () => {
  for (const g of FLAVOR_GROUPS) {
    const methodId = g.methods[0];
    const bright = recommend(g.id, 'bright', methodId);
    const balanced = recommend(g.id, 'balanced', methodId);
    const sweet = recommend(g.id, 'sweet', methodId);
    assert.ok(bright.ratio >= balanced.ratio, `${g.id}/${methodId}: bright ratio should be leaner`);
    assert.ok(sweet.ratio <= balanced.ratio, `${g.id}/${methodId}: sweet ratio should be stronger`);
    assert.ok((bright.microns ?? 0) >= (sweet.microns ?? 0), `${g.id}/${methodId}: bright should be coarser than sweet`);
    if (bright.tempF != null) assert.ok(bright.tempF >= sweet.tempF!, `${g.id}/${methodId}: bright should be hotter than sweet`);
  }
});

test('an overridden method is respected and flagged as not well-suited when outside the flavor list', () => {
  const r = recommend('citrus', 'balanced', 'moka-pot');
  assert.equal(r.method.id, 'moka-pot');
  assert.equal(r.wellSuited, false);
  const r2 = recommend('citrus', 'balanced', 'pour-over');
  assert.equal(r2.wellSuited, true);
});

test('a custom dose carries through to water', () => {
  const r = recommend('cocoa', 'balanced', 'french-press', 25);
  assert.equal(r.doseG, 25);
  assert.equal(r.waterG, Math.round(25 * r.ratio));
});

test('brewSteps produces an ordered, non-empty schedule for every timed method', () => {
  for (const m of BREW_METHODS) {
    if (m.id === 'cold-brew') continue;
    const r = recommend('caramel', 'balanced', m.id);
    const steps = brewSteps(r);
    assert.ok(steps.length >= 2, `${m.id}: too few steps`);
    assert.equal(steps[0].at, '0:00');
    const seconds = steps.map((s) => {
      const [mm, ss] = s.at!.split(':').map(Number);
      return mm * 60 + ss;
    });
    for (let i = 1; i < seconds.length; i++) assert.ok(seconds[i] >= seconds[i - 1], `${m.id}: step ${i} out of order`);
  }
});

test('cold brew gets a ready-at clock time, not a seconds schedule, scaled by taste', () => {
  const brightR = recommend('earthy', 'bright', 'cold-brew');
  const sweetR = recommend('earthy', 'sweet', 'cold-brew');
  const from = new Date('2026-01-01T00:00:00Z');
  const bright = readyAt(brightR, from)!;
  const sweet = readyAt(sweetR, from)!;
  assert.ok(bright.hours >= 12 && bright.hours <= 24);
  assert.ok(sweet.hours >= bright.hours);
  assert.equal(readyAt(recommend('caramel', 'balanced', 'drip'), from), null);
});

test('flash brew keeps the final serving at the recommendation ratio', () => {
  const r = recommend('tropical', 'bright', 'pour-over', 20);
  const fb = flashBrew(r, 33);
  assert.equal(fb.finalG, Math.round(r.doseG * r.ratio));
  assert.equal(fb.iceG + fb.hotWaterG, fb.finalG);
  assert.ok(fb.iceG > 0 && fb.hotWaterG > 0);
});

test('boiling point drops with elevation', () => {
  assert.equal(boilingPointF(0), 212);
  assert.ok(boilingPointF(5000) < boilingPointF(0));
});

test('cooling takes longer for a bigger volume and for an insulated carafe', () => {
  const smallOpen = coolingMinutes(500, 200, 'open-kettle')!;
  const bigOpen = coolingMinutes(2000, 200, 'open-kettle')!;
  const carafe = coolingMinutes(500, 200, 'insulated-carafe')!;
  assert.ok(bigOpen > smallOpen);
  assert.ok(carafe > smallOpen);
  assert.equal(coolingMinutes(500, 70.5, 'open-kettle'), null);
});

test('grind suggestion stays within the grinder\u2019s own published range', () => {
  const r = recommend('citrus', 'bright', 'pour-over');
  for (const g of grinders) {
    const s = grindSuggestion(g, r);
    if (s.range) {
      assert.ok(s.position! >= 0 && s.position! <= 100, `${g.id}: position out of 0-100`);
    } else {
      assert.equal(s.position, null);
    }
  }
});

test('midTimeSec parses every method\u2019s own time string', () => {
  for (const m of BREW_METHODS) assert.ok(midTimeSec(m) > 0, `${m.id}: non-positive mid time`);
});

test('every taste has a label', () => {
  assert.equal(TASTES.length, 3);
  for (const t of TASTES) assert.ok(t.label.length > 0);
});
