<script lang="ts">
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { ML_PER_FL_OZ } from '../lib/units';
  import { DRINKS, DRINK_BY_ID, DAILY_REFERENCE_MG, type Drink, type DrinkSize } from '../lib/caffeine';
  import { SOURCES } from '../lib/brew-methods';
  import { onMount } from 'svelte';
  import { readParams, writeParams } from '../lib/url-state';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { CAFFEINE_CALCULATOR_STRINGS } from '../lib/i18n-strings';
  import {
    CAFFEINE_DRINK_I18N,
    CAFFEINE_GROUP_I18N,
    CAFFEINE_ESPRESSO_SIZE_LABELS,
    caffeineNoteFor,
  } from '../lib/i18n-caffeine';

  interface Row {
    key: number;
    drinkId: string;
    size: number;
    qty: number;
  }

  let { locale }: { locale?: Locale } = $props();
  const t = $derived(locale ? CAFFEINE_CALCULATOR_STRINGS[locale] : undefined);

  let next = 2;
  let rows: Row[] = $state([{ key: 1, drinkId: 'brewed', size: 0, qty: 1 }]);

  const us = $derived($units === 'us');
  const groups = [...new Set(DRINKS.map((d) => d.group))];

  const drinkName = (d: Drink) => (locale ? (CAFFEINE_DRINK_I18N[locale][d.id]?.name ?? d.name) : d.name);
  const drinkBasis = (d: Drink) => (locale ? (CAFFEINE_DRINK_I18N[locale][d.id]?.basis ?? d.basis) : d.basis);
  const groupName = (g: string) => (locale ? (CAFFEINE_GROUP_I18N[locale][g] ?? g) : g);
  const sourceName = (d: Drink) =>
    d.source === 'fda' ? (t ? t.fdaName : 'the FDA') : t ? t.mayoName : 'Mayo Clinic';
  const noteFor = (s: DrinkSize) => (locale ? caffeineNoteFor(locale, s) : s.note);

  const rowMg = (r: Row) => (DRINK_BY_ID[r.drinkId].sizes[r.size]?.mg ?? 0) * r.qty;
  const total = $derived(rows.reduce((t, r) => t + rowMg(r), 0));
  const pct = $derived((total / DAILY_REFERENCE_MG) * 100);
  const over = $derived(total > DAILY_REFERENCE_MG);

  /** Estimates, so whole milligrams are already more precision than the sources carry. */
  const mg = (n: number) => `${Math.round(n)} mg`;

  function sizeLabel(drinkId: string, s: DrinkSize, index: number, isUs: boolean): string {
    if (s.label) {
      const localized = locale && drinkId === 'espresso' ? CAFFEINE_ESPRESSO_SIZE_LABELS[locale][index] : undefined;
      return localized ?? s.label;
    }
    if (s.ml == null) return '';
    return isUs ? `${Math.round(s.ml / ML_PER_FL_OZ)} fl oz` : `${Math.round(s.ml / 5) * 5} ml`;
  }

  const logUse = debounce(() => {
    track('caffeine_calculator_use', {
      total_mg: Math.round(total),
      drinks: rows.reduce((t, r) => t + r.qty, 0),
      rows: rows.length,
      over_reference: over,
      unit_system: $units,
    });
  });

  function setDrink(r: Row, id: string) {
    const d: Drink = DRINK_BY_ID[id];
    r.drinkId = id;
    r.size = d.defaultSize;
    track('caffeine_drink_select', { drink: id });
    logUse();
  }

  function setQty(r: Row, v: number) {
    if (!Number.isFinite(v)) return;
    r.qty = Math.min(20, Math.max(0, Math.round(v)));
    logUse();
  }

  function addRow() {
    rows.push({ key: next++, drinkId: 'espresso', size: 1, qty: 1 });
    track('caffeine_drink_add', { rows: rows.length });
    logUse();
  }

  function removeRow(key: number) {
    rows = rows.filter((r) => r.key !== key);
    logUse();
  }

  // Drinks live in the URL as d=drinkId.sizeIndex.qty,... so a day can be saved or shared.
  let urlReady = $state(false);
  onMount(() => {
    const parsed = (readParams()?.get('d') ?? '')
      .split(',')
      .map((t) => t.split('.'))
      .filter(([id, size, qty]) => DRINK_BY_ID[id] && DRINK_BY_ID[id].sizes[Number(size)] && Number(qty) >= 1 && Number(qty) <= 20)
      .slice(0, 20)
      .map(([id, size, qty]) => ({ key: next++, drinkId: id, size: Number(size), qty: Math.round(Number(qty)) }));
    if (parsed.length) rows = parsed;
    urlReady = true;
  });
  $effect(() => {
    if (urlReady) writeParams({ d: rows.map((r) => `${r.drinkId}.${r.size}.${r.qty}`).join(',') });
  });
</script>

<div class="calc card">
  <div class="calc__top">
    <h2 class="calc__title">{t?.title ?? 'Your drinks today'}</h2>
    <UnitToggle source="caffeine_calculator" {locale} />
  </div>

  <ol class="rows">
    {#each rows as r (r.key)}
      {@const d = DRINK_BY_ID[r.drinkId]}
      {@const s = d.sizes[r.size]}
      <li class="row">
        <div class="row__icon" aria-hidden="true">
          {#if d.icon}<img src={d.icon} alt="" width="40" height="40" />{/if}
        </div>
        <label class="field field--drink">
          <span>{t?.drinkLabel ?? 'Drink'}</span>
          <select value={r.drinkId} onchange={(e) => setDrink(r, e.currentTarget.value)}>
            {#each groups as g}
              <optgroup label={groupName(g)}>
                {#each DRINKS.filter((x) => x.group === g) as x}
                  <option value={x.id}>{drinkName(x)}</option>
                {/each}
              </optgroup>
            {/each}
          </select>
        </label>
        <label class="field">
          <span>{t?.sizeLabel ?? 'Size'}</span>
          <select value={r.size} onchange={(e) => { r.size = Number(e.currentTarget.value); logUse(); }}>
            {#each d.sizes as sz, i}
              <option value={i}>{sizeLabel(d.id, sz, i, us)}{sz.note && sz.ml != null ? (t?.typicalSuffix ?? ' (typical)') : ''}</option>
            {/each}
          </select>
        </label>
        <label class="field field--qty">
          <span>{t?.qtyLabel ?? 'How many'}</span>
          <input type="number" inputmode="numeric" min="0" max="20" step="1" value={r.qty}
            oninput={(e) => setQty(r, parseFloat(e.currentTarget.value))} />
        </label>
        <div class="row__mg" aria-live="polite">
          <strong>≈ {mg(rowMg(r))}</strong>
          <span class="small muted">{t ? t.each(mg(s.mg)) : `${mg(s.mg)} each`}</span>
        </div>
        {#if rows.length > 1}
          <button class="row__rm" type="button" onclick={() => removeRow(r.key)} aria-label={t ? t.removeAria(drinkName(d)) : `Remove ${d.name}`}>×</button>
        {/if}
        <p class="row__basis small muted">
          {drinkName(d)}{noteFor(s) ? `, ${noteFor(s)}` : ''}. {t?.basedOn ?? 'Based on'}
          <a href={SOURCES[d.source].url} rel="noopener">{sourceName(d)}</a>: {drinkBasis(d)}.
        </p>
      </li>
    {/each}
  </ol>

  <button class="btn add" type="button" onclick={addRow}>{t?.addAnother ?? '+ Add another drink'}</button>

  <div class="total" class:over aria-live="polite">
    <div class="total__nums">
      <span class="total__label">{t?.estimatedTotal ?? 'Estimated total'}</span>
      <strong class="total__mg">{mg(total)}</strong>
      <span class="total__ref">
        {t ? t.ofReference(Math.round(pct), DAILY_REFERENCE_MG) : `${Math.round(pct)}% of the ${DAILY_REFERENCE_MG} mg/day reference figure`}
        {#if over}
          {t ? t.aboveIt(mg(total - DAILY_REFERENCE_MG)) : `· ${mg(total - DAILY_REFERENCE_MG)} above it`}
        {:else}
          {t ? t.belowIt(mg(DAILY_REFERENCE_MG - total)) : `· ${mg(DAILY_REFERENCE_MG - total)} below it`}
        {/if}
      </span>
    </div>
    <div class="meter" role="meter" aria-valuemin="0" aria-valuemax={DAILY_REFERENCE_MG} aria-valuenow={Math.round(total)}
      aria-label={t ? t.meterAria(DAILY_REFERENCE_MG) : `Caffeine total against the ${DAILY_REFERENCE_MG} mg reference figure`}>
      <span style={`width:${Math.min(100, pct)}%`}></span>
    </div>
    <p class="small total__src">
      {#if t}
        {t.fdaCite}
      {:else}
        The <a href={SOURCES.fda.url} rel="noopener">FDA</a> cites 400 mg a day as an amount not generally
        associated with negative effects for most adults; sensitivity varies a lot from person to person.
      {/if}
    </p>
    <p class="disclaimer">
      <strong>{t?.notMedicalAdvice ?? 'Not medical advice.'}</strong>
      {t?.medicalDisclaimer ?? 'If you’re pregnant, trying to become pregnant, breastfeeding or sensitive to caffeine, check with your doctor about what’s right for you.'}
    </p>
  </div>

  <p class="small muted foot">{t?.footer ?? 'Estimates only: real caffeine varies with the bean, roast, grind and brew time. Runs entirely in your browser.'}</p>
</div>

<style>
  .calc { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
  .calc__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; }
  .calc__title { margin: 0; font-size: 1.3rem; }
  .rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.75rem; }
  .row {
    position: relative;
    display: grid;
    grid-template-columns: 40px minmax(0, 2fr) minmax(0, 1.4fr) 5.5rem minmax(6.5rem, auto);
    gap: 0.6rem 0.75rem;
    align-items: end;
    background: var(--oat);
    border-radius: 10px;
    padding: 0.8rem 2.4rem 0.7rem 0.8rem;
  }
  .row__icon { align-self: center; width: 40px; height: 40px; }
  .row__icon img { display: block; }
  .field { display: grid; gap: 0.3rem; font-size: 0.8rem; font-weight: 600; color: var(--muted); min-width: 0; }
  select, input[type='number'] {
    font: 500 1rem var(--font-sans);
    color: var(--espresso);
    background: var(--white);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.55rem 0.6rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .row__mg { display: grid; text-align: right; font-variant-numeric: tabular-nums; padding-bottom: 0.2rem; }
  .row__mg strong { font: 650 1.3rem var(--font-serif); color: var(--espresso); }
  .row__rm {
    position: absolute; top: 0.4rem; right: 0.4rem;
    width: 1.9rem; height: 1.9rem; border-radius: 50%;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso);
    font-size: 1.1rem; line-height: 1; cursor: pointer;
  }
  .row__basis { grid-column: 2 / -1; margin: 0; }
  @media (max-width: 640px) {
    .row { grid-template-columns: 40px 1fr 1fr; }
    .field--drink { grid-column: 2 / -1; }
    .row__icon { grid-row: 1; }
    .field--qty { grid-column: auto; }
    .row__mg { grid-column: 1 / -1; text-align: left; display: flex; gap: 0.6rem; align-items: baseline; }
    .row__basis { grid-column: 1 / -1; }
  }
  .add { justify-self: start; }
  .total { border: 2px solid var(--espresso); border-radius: 12px; padding: 1rem 1.1rem; display: grid; gap: 0.6rem; }
  .total__nums { display: flex; flex-wrap: wrap; gap: 0.25rem 0.9rem; align-items: baseline; }
  .total__label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); width: 100%; }
  .total__mg { font: 650 2.4rem/1 var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  .total__ref { color: var(--muted); }
  .meter { height: 12px; background: var(--oat); border-radius: 999px; overflow: hidden; }
  .meter span { display: block; height: 100%; background: var(--espresso); border-radius: 999px; transition: width 0.15s ease-out; }
  .over { border-color: var(--terracotta); }
  .over .meter span { background: var(--terracotta); }
  .over .total__ref { color: var(--terracotta); font-weight: 600; }
  .total__src, .disclaimer, .foot { margin: 0; }
  .disclaimer { background: var(--oat); border-left: 4px solid var(--terracotta); padding: 0.6rem 0.8rem; border-radius: 0 8px 8px 0; font-size: 0.92rem; }
</style>
