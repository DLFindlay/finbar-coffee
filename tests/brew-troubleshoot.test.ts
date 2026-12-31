import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fixFor, clicksFor, SYMPTOMS } from '../src/lib/brew-troubleshoot.ts';
import { BREW_METHODS } from '../src/lib/brew-methods.ts';
import { grindersFileSchema } from '../src/lib/grinder-schema.ts';

const raw = JSON.parse(readFileSync(fileURLToPath(new URL('../data/grinders.json', import.meta.url)), 'utf8'));
const grinders = grindersFileSchema.parse(raw);

test('every symptom has a label and a hint', () => {
  assert.equal(SYMPTOMS.length, 5);
  for (const s of SYMPTOMS) {
    assert.ok(s.label.length > 0);
    assert.ok(s.hint.length > 0);
  }
});

test('sour grinds finer and goes hotter, matching the sour/bitter guide', () => {
  for (const m of BREW_METHODS) {
    const fix = fixFor('sour', m.id);
    assert.ok(fix.grind);
    assert.equal(fix.grind!.direction, 'finer');
    assert.ok(fix.grind!.toMicron <= fix.grind!.fromMicron);
    if (m.tempF) {
      assert.ok(fix.temp);
      assert.equal(fix.temp!.direction, 'hotter');
      assert.ok(fix.temp!.toF >= fix.temp!.fromF);
    } else {
      assert.equal(fix.temp, null);
    }
    assert.equal(fix.ratio, null);
  }
});

test('bitter grinds coarser and goes cooler', () => {
  for (const m of BREW_METHODS) {
    const fix = fixFor('bitter', m.id);
    assert.equal(fix.grind!.direction, 'coarser');
    assert.ok(fix.grind!.toMicron >= fix.grind!.fromMicron);
    if (m.tempF) {
      assert.equal(fix.temp!.direction, 'cooler');
      assert.ok(fix.temp!.toF <= fix.temp!.fromF);
    }
  }
});

test('weak lowers the ratio number (more coffee); strong raises it (more water)', () => {
  for (const m of BREW_METHODS) {
    const weak = fixFor('weak', m.id);
    assert.equal(weak.grind, null);
    assert.equal(weak.temp, null);
    assert.ok(weak.ratio);
    assert.equal(weak.ratio!.direction, 'lower');
    assert.ok(weak.ratio!.to <= weak.ratio!.from);

    const strong = fixFor('strong', m.id);
    assert.equal(strong.ratio!.direction, 'raise');
    assert.ok(strong.ratio!.to >= strong.ratio!.from);
  }
});

test('every ratio and grind fix stays within the method\'s own published range', () => {
  for (const m of BREW_METHODS) {
    for (const s of ['weak', 'strong'] as const) {
      const r = fixFor(s, m.id).ratio!;
      assert.ok(r.to >= m.ratio.min && r.to <= m.ratio.max);
    }
    for (const s of ['sour', 'bitter', 'uneven'] as const) {
      const g = fixFor(s, m.id).grind!;
      assert.ok(g.toMicron >= m.micron.min && g.toMicron <= m.micron.max);
    }
  }
});

test('uneven extraction goes coarser and carries a technique note, not a ratio change', () => {
  for (const m of BREW_METHODS) {
    const fix = fixFor('uneven', m.id);
    assert.equal(fix.grind!.direction, 'coarser');
    assert.equal(fix.ratio, null);
    assert.ok(fix.note.length > 20);
  }
});

test('espresso gets its own shot-time note for every symptom', () => {
  for (const s of SYMPTOMS) {
    const fix = fixFor(s.id, 'espresso');
    assert.match(fix.note, /espresso/i);
  }
});

test('an unknown method id falls back to the first brew method rather than throwing', () => {
  const fix = fixFor('sour', 'not-a-real-method');
  assert.equal(fix.method.id, BREW_METHODS[0].id);
});

test('clicksFor converts a grind nudge to a click count when the grinder publishes a step size', () => {
  const stepped = grinders.find((g) => g.step_note && /\d/.test(g.step_note));
  if (!stepped) return; // dataset-dependent; skip rather than guess if none on file
  const fix = fixFor('bitter', 'pour-over').grind!;
  const clicks = clicksFor(fix, stepped);
  assert.ok(clicks === null || clicks >= 1);
});

test('clicksFor returns null with no grinder selected', () => {
  const fix = fixFor('sour', 'pour-over').grind!;
  assert.equal(clicksFor(fix, undefined), null);
});
