<script lang="ts">
  import { onMount } from 'svelte';
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { METHOD_BY_ID } from '../lib/brew-methods';
  import { BIALETTI_MOKA_SIZES } from '../lib/moka-sizes';
  import { G_PER_OZ, ML_PER_FL_OZ, tempRange, weight, volume } from '../lib/units';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { MOKA_RATIO_STRINGS } from '../lib/i18n-strings';
  import { BREW_METHOD_I18N } from '../lib/i18n-brew-methods';

  let { locale = undefined }: { locale?: Locale } = $props();
  const t = $derived(locale ? MOKA_RATIO_STRINGS[locale] : undefined);

  const method = METHOD_BY_ID['moka-pot'];
  const grindLabel = $derived(locale ? (BREW_METHOD_I18N[locale]['moka-pot']?.grindLabel ?? method.grindLabel) : method.grindLabel);
  const methodNote = $derived(locale ? (BREW_METHOD_I18N[locale]['moka-pot']?.note ?? method.note) : method.note);

  let sizeMl = $state(185); // 4-cup Bialetti, the most common size
  let ratio = $state(method.ratio.default);
  let copied = $state(false);

  const size = $derived(BIALETTI_MOKA_SIZES.find((s) => s.ml === sizeMl) ?? BIALETTI_MOKA_SIZES[3]);
  const doseG = $derived(Math.round((sizeMl / ratio) * 10) / 10);
  const us = $derived($units === 'us');

  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;
  const doseDisplay = $derived(us ? round(doseG / G_PER_OZ, 2) : round(doseG, 1));
  const waterDisplay = $derived(us ? round(sizeMl / ML_PER_FL_OZ, 1) : Math.round(sizeMl));
  const doseUnit = $derived(us ? 'oz' : 'g');
  const waterUnit = $derived(us ? 'fl oz' : 'ml');

  const logUse = debounce((field: string) => {
    track('moka_ratio_calculator_use', {
      edited_field: field,
      cups: size.cups,
      ratio: round(ratio, 1),
      dose_g: doseG,
      unit_system: $units,
    });
  });

  function syncUrl() {
    const p = new URLSearchParams({ cups: String(size.cups), ratio: String(round(ratio, 1)) });
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }

  function changed(field: string) {
    logUse(field);
    syncUrl();
  }

  function selectSize(ml: number) {
    sizeMl = ml;
    track('moka_ratio_size_select', { ml, unit_system: $units });
    changed('size');
  }

  function onRatio(e: Event) {
    const v = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(v) || v < method.ratio.min - 2 || v > method.ratio.max + 2) return;
    ratio = v;
    changed('ratio');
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
    track('moka_ratio_link_copy', { cups: size.cups });
  }

  onMount(() => {
    // Pre-filled links, e.g. /moka-pot-ratio-calculator/?cups=6&ratio=8
    const q = new URLSearchParams(location.search);
    const cups = parseFloat(q.get('cups') ?? '');
    const match = BIALETTI_MOKA_SIZES.find((s) => s.cups === cups);
    if (match) sizeMl = match.ml;
    const r = parseFloat(q.get('ratio') ?? '');
    if (Number.isFinite(r) && r >= method.ratio.min - 2 && r <= method.ratio.max + 2) ratio = r;
    if (q.size) track('moka_ratio_calculator_prefilled', { cups: size.cups });
  });
</script>

<div class="calc card">
  <div class="calc__top">
    {#if method.icon}<img class="micon" src={method.icon} alt="" width="56" height="56" />{/if}
    <label class="field field--size">
      <span>{t?.potSize ?? 'Pot size'}</span>
      <select value={sizeMl} onchange={(e) => selectSize(Number(e.currentTarget.value))}>
        {#each BIALETTI_MOKA_SIZES as s}
          <option value={s.ml}>{t ? `${t.cupsLabel(s.cups)} ${t.mlBase(s.ml)}` : `${s.cups === 1 ? '1 cup' : `${s.cups} cups`} (${s.ml} ml base)`}</option>
        {/each}
      </select>
    </label>
    <UnitToggle source="moka_ratio_calculator" {locale} />
  </div>

  <label class="field field--ratio">
    <span>{t?.ratioLabel ?? 'Ratio (1 : …)'}</span>
    <input
      class="slider"
      type="range"
      min={method.ratio.min - 2}
      max={method.ratio.max + 2}
      step="0.5"
      value={ratio}
      oninput={onRatio}
      aria-label={t?.ratioLabel ?? 'Ratio'}
    />
    <div class="ratio-readout">1 : {round(ratio, 1)}</div>
  </label>
  <p class="range-hint small muted">
    {t?.rangeHint(method.ratio.default, method.ratio.min, method.ratio.max) ?? `Bialetti's own instructions work out to about 1:${method.ratio.default}. Typical moka range: 1:${method.ratio.min}–1:${method.ratio.max}.`}
    {#if ratio < method.ratio.min}{t?.stronger ?? 'Stronger than typical.'}{:else if ratio > method.ratio.max}{t?.weaker ?? 'Weaker than typical.'}{/if}
  </p>

  <dl class="calc__out" aria-live="polite">
    <div>
      <dt>{t?.waterDt ?? 'Water (fill to the valve)'}</dt>
      <dd>{volume(sizeMl, $units)}</dd>
      <dd class="sub">{t?.waterSub(us ? `${Math.round(sizeMl)} ml` : `${round(sizeMl / ML_PER_FL_OZ, 1)} fl oz`, size.cups) ?? `${us ? `${Math.round(sizeMl)} ml` : `${round(sizeMl / ML_PER_FL_OZ, 1)} fl oz`} · the ${size.cups === 1 ? '1-cup' : `${size.cups}-cup`} basket's fixed fill`}</dd>
    </div>
    <div>
      <dt>{t?.groundDt ?? 'Ground coffee'}</dt>
      <dd>{weight(doseG, $units)}</dd>
      <dd class="sub">{t?.groundSub(us ? `${round(doseG, 1)} g` : `${round(doseG / G_PER_OZ, 2)} oz`) ?? `${us ? `${round(doseG, 1)} g` : `${round(doseG / G_PER_OZ, 2)} oz`} · fill the funnel basket level, don't tamp`}</dd>
    </div>
    <div>
      <dt>{t?.tempDt ?? 'Water temperature'}</dt>
      <dd>{tempRange(method.tempF, $units)}</dd>
      <dd class="sub">{t?.tempSub(method.time) ?? `Start with hot water in the base; brew time ${method.time}`}</dd>
    </div>
    <div>
      <dt>{t?.grindDt ?? 'Grind'}</dt>
      <dd>{grindLabel}</dd>
      <dd class="sub">~{method.micron.min}–{method.micron.max} µm · <a href={`/grind-size-chart/#${method.id}`}>{t?.chartLink ?? 'chart'}</a></dd>
    </div>
  </dl>

  <p class="note small">
    {methodNote} {t?.noteSuffix ?? "Basket size, not the ratio slider, is what actually sets your dose on a moka pot: the funnel only holds so much, so changing the ratio changes how much coffee you grind to fill it, not how much water goes in the base."}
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
  .field--size {
    flex: 1 1 16rem;
    max-width: 24rem;
  }
  select {
    font: 500 1rem var(--font-sans);
    color: var(--espresso);
    background: var(--white);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.6rem 0.7rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }
  .field--ratio {
    gap: 0.5rem;
  }
  .ratio-readout {
    font: 650 1.4rem var(--font-serif);
    color: var(--terracotta);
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
    grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr));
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
