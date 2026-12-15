<script lang="ts">
  import { onMount } from 'svelte';
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { BREW_METHODS, METHOD_BY_ID, type BrewMethod } from '../lib/brew-methods';
  import { G_PER_OZ, ML_PER_FL_OZ, tempRange, weight, volume } from '../lib/units';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { BREW_METHOD_I18N } from '../lib/i18n-brew-methods';
  import { RATIO_CALC_STRINGS } from '../lib/i18n-strings';

  /** Grams of water a gram of spent grounds holds back (immersion & percolation). */
  const RETENTION = 2;
  /** Rough weight of one level US tablespoon of medium-ground coffee. */
  const G_PER_TBSP = 5;

  /**
   * Show the link to the dilution calculator (passed in by the page once that page is live), and
   * `locale` for a translated page (src/pages/{es,de,fr}/...). Unset `locale` renders exactly as
   * before this prop existed — every label below falls back to the original hardcoded English string.
   */
  let { coldBrewDilution = false, locale = undefined }: { coldBrewDilution?: boolean; locale?: Locale } = $props();
  const t = $derived(locale ? RATIO_CALC_STRINGS[locale] : undefined);
  /** The method's display name/grindLabel/note in the active locale, falling back to English for any
   * method id a translation hasn't been added for yet. */
  function localized(m: BrewMethod): BrewMethod {
    if (!locale) return m;
    const override = BREW_METHOD_I18N[locale][m.id];
    return override ? { ...m, ...override } : m;
  }

  let methodId = $state('pour-over');
  let doseG = $state(20);
  let ratio = $state(16);
  let copied = $state(false);

  const method: BrewMethod = $derived(localized(METHOD_BY_ID[methodId]));
  const isEspresso = $derived(method.id === 'espresso');
  const waterG = $derived(doseG * ratio);
  const inCupG = $derived(isEspresso ? waterG : Math.max(0, waterG - doseG * RETENTION));
  const us = $derived($units === 'us');

  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;
  // Displayed values in the active unit system. Espresso yield is weighed, so it shows oz not fl oz.
  const doseDisplay = $derived(us ? round(doseG / G_PER_OZ, 2) : round(doseG, 1));
  const waterDisplay = $derived(
    us ? round(waterG / (isEspresso ? G_PER_OZ : ML_PER_FL_OZ), isEspresso ? 2 : 1) : round(waterG, 0),
  );
  const doseUnit = $derived(us ? 'oz' : 'g');
  const waterUnit = $derived(us ? (isEspresso ? 'oz' : 'fl oz') : isEspresso ? 'g' : 'ml');

  const logUse = debounce((field: string) => {
    track('ratio_calculator_use', {
      method: methodId,
      edited_field: field,
      ratio: round(ratio, 1),
      dose_g: round(doseG, 1),
      water_ml: Math.round(waterG),
      unit_system: $units,
    });
  });

  function syncUrl() {
    const p = new URLSearchParams({ method: methodId, dose: String(round(doseG, 1)), ratio: String(round(ratio, 1)) });
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }

  function changed(field: string) {
    logUse(field);
    syncUrl();
  }

  function onDose(e: Event) {
    const v = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(v) || v <= 0) return;
    doseG = us ? v * G_PER_OZ : v;
    changed('dose');
  }

  function onWater(e: Event) {
    const v = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(v) || v <= 0) return;
    const g = us ? v * (isEspresso ? G_PER_OZ : ML_PER_FL_OZ) : v;
    doseG = g / ratio; // keep the ratio, solve for coffee
    changed('water');
  }

  function onRatio(e: Event) {
    const v = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(v) || v < 1 || v > 30) return;
    ratio = v;
    changed('ratio');
  }

  function selectMethod(id: string) {
    const m = METHOD_BY_ID[id];
    if (!m) return;
    methodId = id;
    ratio = m.ratio.default;
    doseG = m.defaultDoseG;
    track('ratio_method_select', { method: id, unit_system: $units });
    syncUrl();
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
    track('ratio_link_copy', { method: methodId });
  }

  onMount(() => {
    // Pre-filled links, e.g. /coffee-ratio-calculator/?method=aeropress&dose=15&ratio=14 (dose in grams)
    const q = new URLSearchParams(location.search);
    const m = q.get('method');
    if (m && METHOD_BY_ID[m]) {
      methodId = m;
      ratio = METHOD_BY_ID[m].ratio.default;
      doseG = METHOD_BY_ID[m].defaultDoseG;
    }
    const d = parseFloat(q.get('dose') ?? '');
    if (Number.isFinite(d) && d > 0 && d < 2000) doseG = d;
    const r = parseFloat(q.get('ratio') ?? '');
    if (Number.isFinite(r) && r >= 1 && r <= 30) ratio = r;
    if (q.size) track('ratio_calculator_prefilled', { method: methodId });
  });
</script>

<div class="calc card">
  <div class="calc__top">
    {#if method.icon}<img class="micon" src={method.icon} alt="" width="56" height="56" />{/if}
    <label class="field field--method">
      <span>{t?.brewMethod ?? 'Brew method'}</span>
      <select value={methodId} onchange={(e) => selectMethod(e.currentTarget.value)}>
        {#each BREW_METHODS as m}
          <option value={m.id}>{localized(m).name}</option>
        {/each}
      </select>
    </label>
    <UnitToggle source="ratio_calculator" {locale} />
  </div>

  <div class="calc__inputs">
    <label class="field">
      <span>{t?.coffee ?? 'Coffee'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step={us ? 0.05 : 0.5} value={doseDisplay} oninput={onDose} />
        <em>{doseUnit}</em>
      </div>
    </label>
    <div class="ratio-sep" aria-hidden="true">×</div>
    <label class="field">
      <span>{t?.ratioLabel ?? 'Ratio (1 : …)'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="1" max="30" step="0.5" value={round(ratio, 1)} oninput={onRatio} />
        <em>× {t?.water.toLowerCase() ?? 'water'}</em>
      </div>
    </label>
    <div class="ratio-sep" aria-hidden="true">=</div>
    <label class="field">
      <span>{isEspresso ? (t?.espressoOut ?? 'Espresso out (yield)') : (t?.water ?? 'Water')}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step={us ? 0.5 : 5} value={waterDisplay} oninput={onWater} />
        <em>{waterUnit}</em>
      </div>
    </label>
  </div>

  <input
    class="slider"
    type="range"
    min={Math.max(1, method.ratio.min - 2)}
    max={method.ratio.max + 2}
    step="0.5"
    value={ratio}
    oninput={onRatio}
    aria-label="Ratio"
  />
  <p class="range-hint small muted">
    {#if t}{t.typicalRange(method.name, method.ratio.min, method.ratio.max)}{:else}Typical {method.name.toLowerCase()} range: 1:{method.ratio.min}–1:{method.ratio.max}.{/if}
    {#if ratio < method.ratio.min}{t?.strongerThanTypical ?? 'Stronger than typical.'}{:else if ratio > method.ratio.max}{t?.weakerThanTypical ?? 'Weaker than typical.'}{/if}
  </p>

  <dl class="calc__out" aria-live="polite">
    <div>
      <dt>{t?.coffee ?? 'Coffee'}</dt>
      <dd>{weight(doseG, $units)}</dd>
      <dd class="sub">{us ? `${round(doseG, 1)} g` : `${round(doseG / G_PER_OZ, 2)} oz`} · {t?.levelTbsp(round(doseG / G_PER_TBSP, 1)) ?? `about ${round(doseG / G_PER_TBSP, 1)} level tbsp`}</dd>
    </div>
    <div>
      <dt>{isEspresso ? (t?.yield ?? 'Yield') : (t?.brewWater ?? 'Brew water')}</dt>
      <dd>{isEspresso ? weight(waterG, $units) : volume(waterG, $units)}</dd>
      <dd class="sub">{us ? `${Math.round(waterG)} ${isEspresso ? 'g' : 'ml'}` : isEspresso ? `${round(waterG / G_PER_OZ, 2)} oz` : `${round(waterG / ML_PER_FL_OZ, 1)} fl oz`}</dd>
    </div>
    {#if !isEspresso}
      <div>
        <dt>{t?.inYourCup ?? 'In your cup'}</dt>
        <dd>≈ {volume(inCupG, $units)}</dd>
        <dd class="sub">{t?.groundsHoldBack(RETENTION) ?? `Grounds hold back about ${RETENTION}× their weight in water`}</dd>
      </div>
    {/if}
    <div>
      <dt>{t?.waterTemperature ?? 'Water temperature'}</dt>
      <dd>{tempRange(method.tempF, $units)}</dd>
      <dd class="sub">{t?.brewTime(method.time) ?? `Brew time ${method.time}`}</dd>
    </div>
    <div>
      <dt>{t?.grind ?? 'Grind'}</dt>
      <dd>{method.grindLabel}</dd>
      <dd class="sub">~{method.micron.min}–{method.micron.max} µm · <a href={`/grind-size-chart/#${method.id}`}>{t?.chart ?? 'chart'}</a></dd>
    </div>
  </dl>

  <p class="note small">
    {method.note}
    {#if coldBrewDilution && method.id === 'cold-brew' && !locale}
      Made it already? The <a href="/cold-brew-dilution-calculator/">cold brew dilution calculator</a> tells you how
      much water or milk to add and how many glasses it makes.
    {/if}
  </p>

  <div class="calc__actions">
    <button class="btn" type="button" onclick={copyLink}>{copied ? (t?.linkCopied ?? 'Link copied') : (t?.copyLink ?? 'Copy link to this recipe')}</button>
    <span class="small muted">{t?.runsOffline ?? 'Runs entirely in your browser, offline too once loaded.'}</span>
  </div>
</div>

<style>
  .calc {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }
  .calc__top {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: end;
    justify-content: space-between;
  }
  .field {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
    min-width: 0;
  }
  .micon {
    flex: none;
    align-self: center;
  }
  .field--method {
    flex: 1 1 16rem;
    max-width: 24rem;
  }
  select,
  input[type='number'] {
    font: 500 1rem var(--font-sans);
    color: var(--espresso);
    background: var(--white);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.6rem 0.7rem;
    width: 100%;
  }
  .calc__inputs {
    display: grid;
    grid-template-columns: 1fr auto 1fr auto 1fr;
    gap: 0.75rem;
    align-items: end;
  }
  @media (max-width: 640px) {
    .calc__inputs {
      grid-template-columns: 1fr;
    }
    .ratio-sep {
      display: none;
    }
  }
  .input {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .input input {
    font-size: 1.5rem;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
  .input em {
    font-style: normal;
    color: var(--muted);
    white-space: nowrap;
  }
  .ratio-sep {
    font: 600 1.4rem var(--font-serif);
    color: var(--terracotta);
    padding-bottom: 0.8rem;
  }
  .slider {
    width: 100%;
    accent-color: var(--terracotta);
  }
  .range-hint {
    margin: -0.5rem 0 0;
  }
  .calc__out {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr));
    gap: 0.75rem;
    margin: 0;
  }
  .calc__out div {
    background: var(--oat);
    border-radius: 8px;
    padding: 0.8rem 0.9rem;
  }
  dt {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }
  dd {
    margin: 0.15rem 0 0;
    font: 650 1.35rem var(--font-serif);
    color: var(--espresso);
    font-variant-numeric: tabular-nums;
  }
  dd.sub {
    font: 400 0.8rem var(--font-sans);
    color: var(--muted);
  }
  .note {
    margin: 0;
  }
  .calc__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }
</style>
