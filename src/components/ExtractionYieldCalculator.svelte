<script lang="ts">
  import { onMount } from 'svelte';
  import { readParams, writeParams, num } from '../lib/url-state';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { EXTRACTION_YIELD_STRINGS } from '../lib/i18n-strings';

  let { locale = undefined }: { locale?: Locale } = $props();
  const t = $derived(locale ? EXTRACTION_YIELD_STRINGS[locale] : undefined);

  const PRESETS = $derived(
    t
      ? [
          { label: t.presets.espresso, dose: 18, bev: 36, tds: 9.5 },
          { label: t.presets.pourOver, dose: 20, bev: 320, tds: 1.3 },
          { label: t.presets.batchDrip, dose: 55, bev: 935, tds: 1.25 },
          { label: t.presets.frenchPress, dose: 30, bev: 450, tds: 1.3 },
        ]
      : [
          { label: 'Espresso · 1:2', dose: 18, bev: 36, tds: 9.5 },
          { label: 'Pour-over · 1:16', dose: 20, bev: 320, tds: 1.3 },
          { label: 'Batch drip · 1:17', dose: 55, bev: 935, tds: 1.25 },
          { label: 'French press · 1:15', dose: 30, bev: 450, tds: 1.3 },
        ],
  );

  let doseG = $state(18);
  let bevG = $state(36);
  let tdsPct = $state(9.5);

  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;

  const ratio = $derived(doseG > 0 ? bevG / doseG : 0);
  /** Extraction yield: the share of the dry dose that ended up dissolved in the beverage. */
  const eyPct = $derived(doseG > 0 ? ((tdsPct / 100) * bevG) / doseG * 100 : 0);

  type Band = 'under' | 'ideal' | 'over';
  const eyBand: Band = $derived(eyPct < 18 ? 'under' : eyPct > 22 ? 'over' : 'ideal');
  type StrengthBand = 'weak' | 'ideal' | 'strong';
  // SCA Brewing Control Chart bands apply to filter coffee (1.15-1.35% TDS); espresso runs far
  // stronger (SCA's own espresso chart targets are much higher), so only grade strength on the
  // filter/brewed-coffee scale when the ratio looks like filter coffee, not a shot.
  const looksLikeFilter = $derived(ratio >= 8);
  const tdsBand: StrengthBand | null = $derived(
    !looksLikeFilter ? null : tdsPct < 1.15 ? 'weak' : tdsPct > 1.35 ? 'strong' : 'ideal'
  );

  const eyAdvice: Record<Band, string> = $derived(
    t
      ? { under: t.eyAdviceUnder, ideal: t.eyAdviceIdeal, over: t.eyAdviceOver }
      : {
          under: 'Under-extracted: grind finer, raise the dose, or extend contact time, then re-measure.',
          ideal: 'Inside the Golden Cup Standard’s 18–22% extraction-yield range.',
          over: 'Over-extracted: grind coarser, lower the dose, or shorten contact time, then re-measure.',
        },
  );
  const tdsAdvice: Record<StrengthBand, string> = $derived(
    t
      ? { weak: t.tdsAdviceWeak, ideal: t.tdsAdviceIdeal, strong: t.tdsAdviceStrong }
      : {
          weak: 'Weaker than the Golden Cup Standard’s target strength for brewed coffee: use more coffee for the same water, or less water for the same coffee.',
          ideal: 'Inside the Golden Cup Standard’s 1.15–1.35% TDS target strength for brewed coffee.',
          strong: 'Stronger than the Golden Cup Standard’s target strength for brewed coffee: use less coffee, or more water.',
        },
  );

  const logUse = debounce((field: string) => {
    track('extraction_yield_use', {
      edited_field: field,
      dose_g: round(doseG, 1),
      bev_g: round(bevG, 1),
      tds_pct: round(tdsPct, 2),
      ratio: round(ratio, 2),
      ey_pct: round(eyPct, 2),
      ey_band: eyBand,
    });
  });

  const val = (e: Event) => parseFloat((e.currentTarget as HTMLInputElement).value);
  function setDose(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v <= 0) return;
    doseG = v;
    logUse('dose');
  }
  function setBev(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v <= 0) return;
    bevG = v;
    logUse('beverage');
  }
  function setTds(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v < 0 || v > 20) return;
    tdsPct = v;
    logUse('tds');
  }
  function applyPreset(p: (typeof PRESETS)[number]) {
    doseG = p.dose;
    bevG = p.bev;
    tdsPct = p.tds;
    logUse('preset');
  }

  let urlReady = $state(false);
  onMount(() => {
    const p = readParams();
    if (p) {
      doseG = num(p, 'd', 1, 2000) ?? doseG;
      bevG = num(p, 'b', 1, 5000) ?? bevG;
      tdsPct = num(p, 't', 0, 20) ?? tdsPct;
    }
    urlReady = true;
  });
  $effect(() => {
    if (urlReady) writeParams({ d: round(doseG, 1), b: round(bevG, 1), t: round(tdsPct, 2) });
  });
</script>

<div class="calc card">
  <div class="calc__top">
    <h2 class="calc__title">{t?.title ?? 'Work out your extraction'}</h2>
  </div>

  <div class="presets" role="group" aria-label={t?.presetsAriaLabel ?? 'Recipe presets'}>
    {#each PRESETS as p}
      <button type="button" class="pill" onclick={() => applyPreset(p)}>{p.label}</button>
    {/each}
  </div>

  <div class="grid">
    <label class="field">
      <span>{t?.doseLabel ?? 'Dose (dry coffee)'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step="0.1" value={doseG} oninput={setDose} />
        <em>g</em>
      </div>
    </label>
    <label class="field">
      <span>{t?.bevLabel ?? 'Beverage weight (liquid out)'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step="0.1" value={bevG} oninput={setBev} />
        <em>g</em>
      </div>
    </label>
    <label class="field">
      <span>{t?.tdsLabel ?? 'TDS from a refractometer'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" max="20" step="0.01" value={tdsPct} oninput={setTds} />
        <em>%</em>
      </div>
    </label>
  </div>

  <dl class="out" aria-live="polite">
    <div class="hl">
      <dt>{t?.outExtractionYield ?? 'Extraction yield'}</dt>
      <dd>{round(eyPct, 1)}%</dd>
      <dd class="sub">
        {eyBand === 'ideal'
          ? (t?.outInRange ?? 'in range')
          : eyBand === 'under'
            ? (t?.outUnder ?? 'under-extracted')
            : (t?.outOver ?? 'over-extracted')}
      </dd>
    </div>
    <div>
      <dt>{t?.outRatio ?? 'Ratio'}</dt>
      <dd>1:{round(ratio, 1)}</dd>
      <dd class="sub">{t?.outRatioSub ?? 'dose to beverage out'}</dd>
    </div>
    {#if tdsBand}
      <div>
        <dt>{t?.outStrength ?? 'Strength'}</dt>
        <dd>{round(tdsPct, 2)}% TDS</dd>
        <dd class="sub">
          {tdsBand === 'ideal'
            ? (t?.outStrengthInRange ?? 'in range')
            : tdsBand === 'weak'
              ? (t?.outStrengthWeak ?? 'weak')
              : (t?.outStrengthStrong ?? 'strong')}
        </dd>
      </div>
    {/if}
  </dl>

  <p class="advice">{eyAdvice[eyBand]}</p>
  {#if tdsBand}
    <p class="advice">{tdsAdvice[tdsBand]}</p>
  {/if}

  <p class="small muted foot">
    {t?.footer ??
      `Extraction yield = (TDS% × beverage weight) ÷ dose weight. The 18–22% extraction-yield and
    1.15–1.35% TDS bands are the SCA’s Golden Cup Standard for brewed (filter) coffee; espresso runs
    far more concentrated, so strength is only graded against that band when the ratio looks like
    filter coffee (1:8 or leaner). Runs entirely in your browser.`}
  </p>
</div>

<style>
  .calc { display: grid; gap: 1rem; }
  .calc__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; }
  .calc__title { margin: 0; font-size: 1.3rem; }
  .presets { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .pill {
    font: 600 0.88rem var(--font-sans); border-radius: 999px; padding: 0.45rem 0.9rem; cursor: pointer;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso);
  }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: 0.9rem; }
  .field { display: grid; gap: 0.35rem; font-size: 0.85rem; font-weight: 600; color: var(--muted); min-width: 0; }
  input[type='number'] {
    font: 500 1rem var(--font-sans); color: var(--espresso); background: var(--white);
    border: 1px solid var(--line); border-radius: 8px; padding: 0.6rem 0.7rem; width: 100%;
  }
  .input { display: flex; align-items: center; gap: 0.4rem; }
  .input input { font-size: 1.3rem; font-weight: 650; font-variant-numeric: tabular-nums; }
  .input em { font-style: normal; color: var(--muted); white-space: nowrap; }
  .out { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 0.75rem; margin: 0; }
  .out div { background: var(--oat); border-radius: 8px; padding: 0.8rem 0.9rem; }
  .out .hl { background: var(--espresso); }
  .out .hl dt, .out .hl dd { color: var(--oat); }
  dt { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  dd { margin: 0.15rem 0 0; font: 650 1.3rem var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  dd.sub { font: 400 0.8rem var(--font-sans); color: var(--muted); }
  .advice { margin: 0; font-weight: 600; color: var(--espresso); }
  .foot { margin: 0; }
</style>
