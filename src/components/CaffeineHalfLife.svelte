<script lang="ts">
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { ML_PER_FL_OZ } from '../lib/units';
  import { DRINKS, DRINK_BY_ID, type DrinkSize } from '../lib/caffeine';
  import {
    PRESETS,
    TYPICAL_HALF_LIFE_H,
    SLIDER_RANGE_H,
    SLEEP_MARKER_MG,
    SLEEP_GAP_H,
    HALF_LIFE_SOURCES,
    remaining,
    hoursToReach,
    toDayMinutes,
    fromDayMinutes,
  } from '../lib/caffeine-half-life';
  import { onMount } from 'svelte';
  import { readParams, writeParams, num } from '../lib/url-state';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { CAFFEINE_HALF_LIFE_STRINGS, CAFFEINE_CURFEW_STRINGS } from '../lib/i18n-strings';
  import {
    CAFFEINE_DRINK_I18N,
    CAFFEINE_GROUP_I18N,
    CAFFEINE_ESPRESSO_SIZE_LABELS,
    CAFFEINE_HALF_LIFE_PRESET_I18N,
  } from '../lib/i18n-caffeine';

  let { locale }: { locale?: Locale } = $props();
  const t = $derived(locale ? CAFFEINE_HALF_LIFE_STRINGS[locale] : undefined);
  const tc = $derived(locale ? CAFFEINE_CURFEW_STRINGS[locale] : undefined);

  interface Row {
    key: number;
    drinkId: string;
    size: number;
    time: string;
  }

  let next = 2;
  let rows: Row[] = $state([{ key: 1, drinkId: 'brewed', size: 1, time: '14:00' }]);
  let bedtime = $state('22:30');
  let halfLife = $state(TYPICAL_HALF_LIFE_H);

  const us = $derived($units === 'us');
  const groups = [...new Set(DRINKS.map((d) => d.group))];
  const preset = $derived(PRESETS.find((p) => p.hours === halfLife));

  const doseOf = (r: Row) => DRINK_BY_ID[r.drinkId].sizes[r.size]?.mg ?? 0;
  const bedMin = $derived(toDayMinutes(bedtime));
  const drinks = $derived(rows.map((r) => ({ r, mg: doseOf(r), at: toDayMinutes(r.time) })));
  const levelAt = (min: number) => drinks.reduce((t, d) => t + remaining(d.mg, (min - d.at) / 60, halfLife), 0);
  const atBed = $derived(levelAt(bedMin));
  const peak = $derived(Math.max(0, ...drinks.map((d) => levelAt(d.at))));
  /** First minute after the last drink when the total is under the marker. */
  const belowAt = $derived.by(() => {
    const last = Math.max(...drinks.map((d) => d.at));
    for (let m = last; m < last + 48 * 60; m += 5) if (levelAt(m) < SLEEP_MARKER_MG) return m;
    return null;
  });
  const lastCall = $derived(fromDayMinutes(bedMin - SLEEP_GAP_H * 60));

  /** Clock time in the reader's convention: 12-hour for US units, 24-hour for metric. */
  function clock(mins: number): string {
    const t = fromDayMinutes(mins);
    if (!us) return t;
    const [h, m] = t.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
  const mg = (n: number) => `${Math.round(n)} mg`;
  const hrs = (h: number) => (h === Math.round(h) ? `${h} h` : `${h.toFixed(1)} h`);

  function sizeLabel(drinkId: string, s: DrinkSize, index: number, isUs: boolean): string {
    if (s.label) {
      const localized = locale && drinkId === 'espresso' ? CAFFEINE_ESPRESSO_SIZE_LABELS[locale][index] : undefined;
      return localized ?? s.label;
    }
    if (s.ml == null) return '';
    return isUs ? `${Math.round(s.ml / ML_PER_FL_OZ)} fl oz` : `${Math.round(s.ml / 5) * 5} ml`;
  }

  const drinkName = (d: { id: string; name: string }) => (locale ? (CAFFEINE_DRINK_I18N[locale][d.id]?.name ?? d.name) : d.name);
  const groupName = (g: string) => (locale ? (CAFFEINE_GROUP_I18N[locale][g] ?? g) : g);
  const presetText = (p: (typeof PRESETS)[number]) => (locale ? CAFFEINE_HALF_LIFE_PRESET_I18N[locale][p.id] : undefined);

  /** Latest time this one drink could be had and still be under the marker by bedtime. */
  function latestFor(r: Row): string | null {
    const h = hoursToReach(doseOf(r), SLEEP_MARKER_MG, halfLife);
    return h === 0 ? null : clock(bedMin - h * 60);
  }

  // Chart: from an hour before the first drink to 8 hours after bedtime.
  const W = 640;
  const H = 220;
  const PAD = { l: 44, r: 12, t: 12, b: 28 };
  const x0 = $derived(Math.min(...drinks.map((d) => d.at), bedMin) - 60);
  const x1 = $derived(Math.max(bedMin, ...drinks.map((d) => d.at)) + 8 * 60);
  const yMax = $derived(Math.max(SLEEP_MARKER_MG * 1.2, peak * 1.1));
  const sx = (m: number) => PAD.l + ((m - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
  const sy = (v: number) => H - PAD.b - (v / yMax) * (H - PAD.t - PAD.b);
  const path = $derived.by(() => {
    const pts: string[] = [];
    for (let m = x0; m <= x1; m += 10) pts.push(`${pts.length ? 'L' : 'M'}${sx(m).toFixed(1)},${sy(levelAt(m)).toFixed(1)}`);
    return pts.join(' ');
  });
  const ticks = $derived.by(() => {
    const out: number[] = [];
    const step = x1 - x0 > 20 * 60 ? 240 : 180;
    for (let m = Math.ceil(x0 / step) * step; m <= x1; m += step) out.push(m);
    return out;
  });

  const logUse = debounce(() => {
    track('caffeine_half_life_use', {
      at_bedtime_mg: Math.round(atBed),
      half_life_h: halfLife,
      preset: preset?.id ?? 'custom',
      drinks: rows.length,
      unit_system: $units,
    });
  });

  function setDrink(r: Row, id: string) {
    r.drinkId = id;
    r.size = DRINK_BY_ID[id].defaultSize;
    logUse();
  }
  function addRow() {
    rows.push({ key: next++, drinkId: 'espresso', size: 1, time: '10:00' });
    logUse();
  }
  function removeRow(key: number) {
    rows = rows.filter((r) => r.key !== key);
    logUse();
  }

  // Drinks live in the URL as d=drinkId.sizeIndex.HHMM,... plus bed=HHMM and hl=hours.
  let urlReady = $state(false);
  const hhmm = (t: string) => /^\d{4}$/.test(t) && Number(t.slice(0, 2)) < 24 && Number(t.slice(2)) < 60 ? `${t.slice(0, 2)}:${t.slice(2)}` : null;
  onMount(() => {
    const p = readParams();
    if (p) {
      const parsed = (p.get('d') ?? '')
        .split(',')
        .map((t) => t.split('.'))
        .filter(([id, size, t]) => DRINK_BY_ID[id] && DRINK_BY_ID[id].sizes[Number(size)] && hhmm(t ?? ''))
        .slice(0, 20)
        .map(([id, size, t]) => ({ key: next++, drinkId: id, size: Number(size), time: hhmm(t)! }));
      if (parsed.length) rows = parsed;
      bedtime = hhmm(p.get('bed') ?? '') ?? bedtime;
      halfLife = num(p, 'hl', SLIDER_RANGE_H.min, SLIDER_RANGE_H.max) ?? halfLife;
    }
    urlReady = true;
  });
  $effect(() => {
    if (urlReady)
      writeParams({ d: rows.map((r) => `${r.drinkId}.${r.size}.${r.time.replace(':', '')}`).join(','), bed: bedtime.replace(':', ''), hl: halfLife });
  });
</script>

<div class="hl card">
  <div class="hl__top">
    <h2 class="hl__title">{t?.title ?? 'Your drinks and bedtime'}</h2>
    <UnitToggle source="caffeine_half_life" {locale} />
  </div>

  <ol class="rows">
    {#each rows as r (r.key)}
      {@const d = DRINK_BY_ID[r.drinkId]}
      {@const latest = latestFor(r)}
      <li class="row">
        <label class="field field--drink">
          <span>{t?.drinkLabel ?? 'Drink'}</span>
          <select value={r.drinkId} onchange={(e) => setDrink(r, e.currentTarget.value)}>
            {#each groups as g}
              <optgroup label={groupName(g)}>
                {#each DRINKS.filter((x) => x.group === g) as x}<option value={x.id}>{drinkName(x)}</option>{/each}
              </optgroup>
            {/each}
          </select>
        </label>
        <label class="field field--size">
          <span>{t?.sizeLabel ?? 'Size'}</span>
          <select value={r.size} onchange={(e) => { r.size = Number(e.currentTarget.value); logUse(); }}>
            {#each d.sizes as sz, i}<option value={i}>{sizeLabel(r.drinkId, sz, i, us)}</option>{/each}
          </select>
        </label>
        <label class="field field--time">
          <span>{t?.timeLabel ?? 'Time'}</span>
          <input type="time" value={r.time} oninput={(e) => { if (e.currentTarget.value) { r.time = e.currentTarget.value; logUse(); } }} />
        </label>
        {#if rows.length > 1}
          <button class="row__rm" type="button" onclick={() => removeRow(r.key)} aria-label={t ? t.removeAria(drinkName(d)) : `Remove ${d.name}`}>×</button>
        {/if}
        <p class="row__note small muted">
          {#if t}
            {t.rowNote(mg(doseOf(r)), mg(remaining(doseOf(r), (bedMin - toDayMinutes(r.time)) / 60, halfLife)))}
            {#if latest} {t.rowNoteLatest(latest, SLEEP_MARKER_MG)}{/if}
          {:else}
            ≈ {mg(doseOf(r))} when drunk, {mg(remaining(doseOf(r), (bedMin - toDayMinutes(r.time)) / 60, halfLife))} left at bedtime.
            {#if latest}On its own it would need to be drunk by {latest} to be under {SLEEP_MARKER_MG} mg at bedtime.{/if}
          {/if}
        </p>
      </li>
    {/each}
  </ol>
  <button class="btn add" type="button" onclick={addRow}>{t?.addDrink ?? '+ Add another drink'}</button>

  <div class="settings">
    <label class="field field--time">
      <span>{t?.bedtimeLabel ?? 'Bedtime'}</span>
      <input type="time" value={bedtime} oninput={(e) => { if (e.currentTarget.value) { bedtime = e.currentTarget.value; logUse(); } }} />
    </label>
    <label class="field field--hl">
      <span>{tc?.halfLifePrefix ?? 'Caffeine half-life:'} <strong>{hrs(halfLife)}</strong>{preset ? ` (${presetText(preset)?.shortLabel ?? preset.label.split(',')[0].toLowerCase()})` : ''}</span>
      <input type="range" min={SLIDER_RANGE_H.min} max={SLIDER_RANGE_H.max} step="0.5" value={halfLife}
        oninput={(e) => { halfLife = Number(e.currentTarget.value); logUse(); }} aria-describedby="hl-note" />
    </label>
    <div class="presets" role="group" aria-label={tc?.presetsAria ?? 'Half-life presets'}>
      {#each PRESETS as p}
        <button type="button" class="chip" aria-pressed={halfLife === p.hours} onclick={() => { halfLife = p.hours; logUse(); }}>{presetText(p)?.label ?? p.label}</button>
      {/each}
    </div>
    <p id="hl-note" class="small muted">
      {(preset ? presetText(preset)?.note ?? preset.note : tc?.customValue ?? 'Custom value.')} {tc?.sourceLabel ?? 'Source:'}
      <a href={HALF_LIFE_SOURCES[preset?.source ?? 'efsa'].url} rel="noopener">{preset?.source === 'statpearls' ? 'NIH StatPearls' : 'EFSA 2015'}</a>.
    </p>
  </div>

  <div class="result" class:over={atBed >= SLEEP_MARKER_MG} aria-live="polite">
    <span class="result__label">{t?.resultLabel(clock(bedMin)) ?? `Still in your system at bedtime (${clock(bedMin)})`}</span>
    <strong class="result__mg">{mg(atBed)}</strong>
    <span class="result__line">
      {#if belowAt !== null && belowAt <= bedMin}
        {t?.underMg(SLEEP_MARKER_MG, clock(belowAt)) ?? `Under ${SLEEP_MARKER_MG} mg from about ${clock(belowAt)}.`}
      {:else if belowAt !== null}
        {t?.doesntDrop(SLEEP_MARKER_MG, clock(belowAt), hrs(Math.round(((belowAt - bedMin) / 60) * 2) / 2)) ?? `Doesn’t drop under ${SLEEP_MARKER_MG} mg until about ${clock(belowAt)}, ${hrs(Math.round(((belowAt - bedMin) / 60) * 2) / 2)} after bedtime.`}
      {/if}
      {t?.sixHourNote(clock(toDayMinutes(lastCall))) ?? `The 6-hour sleep-hygiene guideline puts last call at ${clock(toDayMinutes(lastCall))}.`}
    </span>
  </div>

  <figure class="chart">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t?.chartAria(mg(peak), mg(atBed)) ?? `Caffeine level over time: ${mg(peak)} at peak, ${mg(atBed)} at bedtime`}>
      <line class="axis" x1={PAD.l} x2={W - PAD.r} y1={sy(0)} y2={sy(0)} />
      <line class="marker" x1={PAD.l} x2={W - PAD.r} y1={sy(SLEEP_MARKER_MG)} y2={sy(SLEEP_MARKER_MG)} />
      <text class="lbl" x={PAD.l + 4} y={sy(SLEEP_MARKER_MG) - 5}>{SLEEP_MARKER_MG} mg</text>
      <line class="bed" x1={sx(bedMin)} x2={sx(bedMin)} y1={PAD.t} y2={sy(0)} />
      <text class="lbl" x={sx(bedMin) + 4} y={PAD.t + 10}>{t?.bedtimeChartLabel ?? 'Bedtime'}</text>
      <path class="curve" d={path} />
      {#each ticks as tk}
        <text class="tick" x={sx(tk)} y={H - 8} text-anchor="middle">{clock(tk).replace(':00', '')}</text>
      {/each}
      <text class="tick" x={PAD.l - 6} y={sy(0)} text-anchor="end">0</text>
      <text class="tick" x={PAD.l - 6} y={sy(yMax) + 10} text-anchor="end">{Math.round(yMax)}</text>
    </svg>
    <figcaption class="small muted">
      {t?.chartCaption(hrs(halfLife)) ?? `Estimated milligrams of caffeine in your body, assuming each drink is absorbed as you finish it and halves every ${hrs(halfLife)}. Real levels peak 30–120 minutes after drinking.`}
    </figcaption>
  </figure>
</div>

<style>
  .hl { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
  .hl__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; }
  .hl__title { margin: 0; font-size: 1.3rem; }
  .rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.75rem; }
  .row {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr) minmax(0, 1fr) auto;
    gap: 0.6rem;
    align-items: end;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--line);
  }
  @media (max-width: 34rem) {
    .row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; }
    .field--drink { grid-column: 1 / -1; }
  }
  @media (max-width: 24rem) {
    /* 12-hour times ("02:00 PM") need the full width on the smallest phones. */
    .row { grid-template-columns: minmax(0, 1fr) auto; }
    .field--drink, .field--size { grid-column: 1 / -1; }
  }
  .row__note { grid-column: 1 / -1; margin: 0; }
  .row__rm {
    align-self: end; width: 44px; height: 44px; border: 1px solid var(--line); border-radius: 8px;
    background: var(--white); color: var(--muted); font-size: 1.3rem; cursor: pointer;
  }
  .field { display: grid; gap: 0.3rem; font-size: 0.8rem; font-weight: 600; color: var(--muted); min-width: 0; }
  .field strong { color: var(--espresso); }
  select, input[type='time'] {
    font: 500 1rem var(--font-sans); width: 100%; min-width: 0; max-width: 100%; min-height: 44px; box-sizing: border-box;
    border: 1px solid var(--line); border-radius: 8px; padding: 0.45rem 0.55rem; background: var(--white); color: var(--espresso);
  }
  input[type='range'] { width: 100%; accent-color: var(--terracotta); min-height: 32px; }
  .add { justify-self: start; }
  .settings { display: grid; gap: 0.6rem; grid-template-columns: minmax(0, 10rem) minmax(0, 1fr); align-items: end; }
  @media (max-width: 34rem) { .settings { grid-template-columns: minmax(0, 1fr); } }
  .presets, .settings > p { grid-column: 1 / -1; margin: 0; }
  .presets { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .chip {
    font: 600 0.85rem var(--font-sans); min-height: 44px; padding: 0.3rem 0.75rem; border-radius: 999px;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso); cursor: pointer;
  }
  .chip[aria-pressed='true'] { background: var(--espresso); color: var(--oat); border-color: var(--espresso); }
  .result { border: 2px solid var(--espresso); border-radius: 12px; padding: 1rem 1.1rem; display: grid; gap: 0.3rem; }
  .result.over { border-color: var(--terracotta-dark); }
  .result__label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  .result__mg { font: 650 2.4rem/1 var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  .result__line { color: var(--espresso); }
  .chart { margin: 0; }
  .chart svg { width: 100%; height: auto; display: block; }
  .axis { stroke: var(--line); }
  .marker { stroke: var(--terracotta-dark); stroke-dasharray: 5 4; }
  .bed { stroke: var(--muted); stroke-dasharray: 2 3; }
  .curve { fill: none; stroke: var(--espresso); stroke-width: 2.5; }
  .lbl, .tick { font: 500 12px var(--font-sans); fill: var(--muted); }
</style>
