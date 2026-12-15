<script lang="ts">
  import { onMount } from 'svelte';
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
    hoursToReach,
    remaining,
    toDayMinutes,
    fromDayMinutes,
  } from '../lib/caffeine-half-life';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { CAFFEINE_CURFEW_STRINGS } from '../lib/i18n-strings';
  import {
    CAFFEINE_DRINK_I18N,
    CAFFEINE_GROUP_I18N,
    CAFFEINE_ESPRESSO_SIZE_LABELS,
    CAFFEINE_HALF_LIFE_PRESET_I18N,
  } from '../lib/i18n-caffeine';

  let { locale }: { locale?: Locale } = $props();
  const t = $derived(locale ? CAFFEINE_CURFEW_STRINGS[locale] : undefined);

  let drinkId = $state('brewed');
  let size = $state(1);
  let bedtime = $state('22:30');
  let halfLife = $state(TYPICAL_HALF_LIFE_H);
  let copied = $state(false);

  const us = $derived($units === 'us');
  const groups = [...new Set(DRINKS.map((d) => d.group))];
  const preset = $derived(PRESETS.find((p) => p.hours === halfLife));
  const drink = $derived(DRINK_BY_ID[drinkId]);
  const doseMg = $derived(drink.sizes[size]?.mg ?? drink.sizes[drink.defaultSize].mg);

  const bedMin = $derived(toDayMinutes(bedtime));
  /** Hours before bedtime this drink needs to be finished to be under the marker by then. */
  const hoursNeeded = $derived(hoursToReach(doseMg, SLEEP_MARKER_MG, halfLife));
  const curfewMin = $derived(bedMin - hoursNeeded * 60);
  const alreadySafe = $derived(hoursNeeded === 0);
  const lastCallMin = $derived(bedMin - SLEEP_GAP_H * 60);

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

  const logUse = debounce((field: string) => {
    track('caffeine_curfew_use', {
      drink: drinkId,
      edited_field: field,
      hours_needed: Math.round(hoursNeeded * 10) / 10,
      half_life_h: halfLife,
      preset: preset?.id ?? 'custom',
      unit_system: $units,
    });
  });

  function syncUrl() {
    const p = new URLSearchParams({ drink: drinkId, size: String(size), bed: bedtime.replace(':', ''), hl: String(halfLife) });
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }
  function changed(field: string) {
    logUse(field);
    syncUrl();
  }

  function setDrink(id: string) {
    drinkId = id;
    size = DRINK_BY_ID[id].defaultSize;
    changed('drink');
  }

  async function copyLink() {
    syncUrl();
    try {
      await navigator.clipboard.writeText(location.href);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      /* clipboard blocked; URL bar already holds the link */
    }
    track('caffeine_curfew_link_copy', { drink: drinkId });
  }

  onMount(() => {
    // Pre-filled links, e.g. /caffeine-curfew-calculator/?drink=espresso&size=1&bed=2230&hl=5
    const q = new URLSearchParams(location.search);
    const d = q.get('drink');
    if (d && DRINK_BY_ID[d]) drinkId = d;
    const s = parseInt(q.get('size') ?? '', 10);
    if (Number.isFinite(s) && DRINK_BY_ID[drinkId]?.sizes[s]) size = s;
    const b = q.get('bed') ?? '';
    if (/^\d{4}$/.test(b)) bedtime = `${b.slice(0, 2)}:${b.slice(2)}`;
    const hl = parseFloat(q.get('hl') ?? '');
    if (Number.isFinite(hl) && hl >= SLIDER_RANGE_H.min && hl <= SLIDER_RANGE_H.max) halfLife = hl;
    if (q.size) track('caffeine_curfew_prefilled', { drink: drinkId });
  });
</script>

<div class="curfew card">
  <div class="curfew__top">
    <h2 class="curfew__title">{t?.title ?? 'Your drink and bedtime'}</h2>
    <UnitToggle source="caffeine_curfew" {locale} />
  </div>

  <div class="row">
    <label class="field field--drink">
      <span>{t?.drinkLabel ?? 'Drink'}</span>
      <select value={drinkId} onchange={(e) => setDrink(e.currentTarget.value)}>
        {#each groups as g}
          <optgroup label={groupName(g)}>
            {#each DRINKS.filter((x) => x.group === g) as x}<option value={x.id}>{drinkName(x)}</option>{/each}
          </optgroup>
        {/each}
      </select>
    </label>
    <label class="field field--size">
      <span>{t?.sizeLabel ?? 'Size'}</span>
      <select value={size} onchange={(e) => { size = Number(e.currentTarget.value); changed('size'); }}>
        {#each drink.sizes as sz, i}<option value={i}>{sizeLabel(drinkId, sz, i, us)}</option>{/each}
      </select>
    </label>
    <label class="field field--time">
      <span>{t?.bedtimeLabel ?? 'Bedtime'}</span>
      <input type="time" value={bedtime} oninput={(e) => { if (e.currentTarget.value) { bedtime = e.currentTarget.value; changed('bedtime'); } }} />
    </label>
  </div>

  <label class="field field--hl">
    <span>{t?.halfLifePrefix ?? 'Caffeine half-life:'} <strong>{hrs(halfLife)}</strong>{preset ? ` (${presetText(preset)?.shortLabel ?? preset.label.split(',')[0].toLowerCase()})` : ''}</span>
    <input type="range" min={SLIDER_RANGE_H.min} max={SLIDER_RANGE_H.max} step="0.5" value={halfLife}
      oninput={(e) => { halfLife = Number(e.currentTarget.value); changed('half_life'); }} aria-describedby="hl-note" />
  </label>
  <div class="presets" role="group" aria-label={t?.presetsAria ?? 'Half-life presets'}>
    {#each PRESETS as p}
      <button type="button" class="chip" aria-pressed={halfLife === p.hours} onclick={() => { halfLife = p.hours; changed('preset'); }}>{presetText(p)?.label ?? p.label}</button>
    {/each}
  </div>
  <p id="hl-note" class="small muted">
    {(preset ? presetText(preset)?.note ?? preset.note : t?.customValue ?? 'Custom value.')} {t?.sourceLabel ?? 'Source:'}
    <a href={HALF_LIFE_SOURCES[preset?.source ?? 'efsa'].url} rel="noopener">{preset?.source === 'statpearls' ? 'NIH StatPearls' : 'EFSA 2015'}</a>.
  </p>

  <div class="result" aria-live="polite">
    <span class="result__label">{t?.resultLabel ?? 'Your caffeine curfew for this drink'}</span>
    {#if alreadySafe}
      <strong class="result__time">{t?.anyTime ?? 'Any time'}</strong>
      <span class="result__line">
        {#if t}
          {t.alreadySafeLine(mg(doseMg), SLEEP_MARKER_MG)}
        {:else}
          {mg(doseMg)} is already under {SLEEP_MARKER_MG} mg, our rough marker for sleep-affecting doses, however
          close to bedtime you drink it.
        {/if}
      </span>
    {:else}
      <strong class="result__time">{clock(curfewMin)}</strong>
      <span class="result__line">
        {#if t}
          {t.curfewLine(mg(doseMg), SLEEP_MARKER_MG, clock(bedMin), mg(remaining(doseMg, hoursNeeded, halfLife)))}
        {:else}
          Drink it by then and {mg(doseMg)} should fall under {SLEEP_MARKER_MG} mg by {clock(bedMin)}. Have it later
          and you'd still have about {mg(remaining(doseMg, hoursNeeded, halfLife))} or more in your system at bedtime.
        {/if}
      </span>
    {/if}
    <span class="result__sub small muted">
      {#if t}
        {t.sixHourNote(clock(lastCallMin))}
      {:else}
        The flat 6-hour sleep-hygiene rule of thumb would put your last call at {clock(lastCallMin)} regardless of
        dose.
      {/if}
    </span>
  </div>

  <div class="calc__actions">
    <button class="btn" type="button" onclick={copyLink}>{copied ? (t?.linkCopied ?? 'Link copied') : (t?.copyLink ?? 'Copy link to this recipe')}</button>
    <span class="small muted">{t?.runsOffline ?? 'Runs entirely in your browser, offline too once loaded.'}</span>
  </div>
</div>

<style>
  .curfew { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
  .curfew__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; }
  .curfew__title { margin: 0; font-size: 1.3rem; }
  .row {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 0.6rem;
    align-items: end;
  }
  @media (max-width: 34rem) {
    .row { grid-template-columns: 1fr; }
  }
  .field { display: grid; gap: 0.3rem; font-size: 0.8rem; font-weight: 600; color: var(--muted); min-width: 0; }
  .field strong { color: var(--espresso); }
  select, input[type='time'] {
    font: 500 1rem var(--font-sans); width: 100%; min-width: 0; min-height: 44px; max-width: 100%;
    border: 1px solid var(--line); border-radius: 8px; padding: 0.45rem 0.55rem; background: var(--white); color: var(--espresso);
  }
  input[type='range'] { width: 100%; accent-color: var(--terracotta); min-height: 32px; }
  .presets { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0; }
  .chip {
    font: 600 0.85rem var(--font-sans); min-height: 44px; padding: 0.3rem 0.75rem; border-radius: 999px;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso); cursor: pointer;
  }
  .chip[aria-pressed='true'] { background: var(--espresso); color: var(--oat); border-color: var(--espresso); }
  .result { border: 2px solid var(--espresso); border-radius: 12px; padding: 1rem 1.1rem; display: grid; gap: 0.3rem; }
  .result__label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  .result__time { font: 650 2.4rem/1 var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  .result__line { color: var(--espresso); }
  .result__sub { margin-top: 0.2rem; }
  .calc__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
</style>
