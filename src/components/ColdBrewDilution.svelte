<script lang="ts">
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { ML_PER_FL_OZ, volume } from '../lib/units';
  import { METHOD_BY_ID, RETENTION } from '../lib/brew-methods';
  import { onMount } from 'svelte';
  import { readParams, writeParams, num } from '../lib/url-state';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { COLD_BREW_DILUTION_STRINGS } from '../lib/i18n-strings';

  let { locale = undefined }: { locale?: Locale } = $props();
  const t = $derived(locale ? COLD_BREW_DILUTION_STRINGS[locale] : undefined);

  const cb = METHOD_BY_ID['cold-brew'];
  const PRESETS = $derived(
    t
      ? [
          { d: 0.5, label: t.presets.strong },
          { d: 1, label: t.presets.classic },
          { d: 1.5, label: t.presets.lighter },
          { d: 2, label: t.presets.mild },
        ]
      : [
          { d: 0.5, label: 'Strong · 1 : ½' },
          { d: 1, label: 'Classic · 1 : 1' },
          { d: 1.5, label: 'Lighter · 1 : 1½' },
          { d: 2, label: 'Mild · 1 : 2' },
        ],
  );

  let concMl = $state(Math.round(32 * ML_PER_FL_OZ)); // a 1-quart jar
  let brewRatio = $state(cb.ratio.default);
  let dilution = $state(1); // parts of water or milk per part concentrate
  let diluent = $state<'water' | 'milk'>('water');
  let glassMl = $state(Math.round(8 * ML_PER_FL_OZ));

  const us = $derived($units === 'us');
  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;

  const addMl = $derived(concMl * dilution);
  const totalMl = $derived(concMl + addMl);
  const servings = $derived(glassMl > 0 ? totalMl / glassMl : 0);
  /**
   * Strength compared with hot coffee. The concentrate holds 1 g of coffee per (brewRatio − retention) ml;
   * diluting multiplies that liquid by (1 + dilution). Adding back the water the grounds would have kept
   * gives the hot-brew ratio a cup of this strength corresponds to.
   */
  const equivRatio = $derived((brewRatio - RETENTION) * (1 + dilution) + RETENTION);
  const coffeeG = $derived(concMl / (brewRatio - RETENTION));

  const logUse = debounce((field: string) => {
    track('cold_brew_dilution_use', {
      edited_field: field,
      concentrate_ml: Math.round(concMl),
      brew_ratio: brewRatio,
      dilution,
      diluent,
      servings: round(servings, 1),
      unit_system: $units,
    });
  });

  const val = (e: Event) => parseFloat((e.currentTarget as HTMLInputElement).value);
  function setConc(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v <= 0) return;
    concMl = us ? v * ML_PER_FL_OZ : v;
    logUse('concentrate');
  }
  function setDilution(v: number, field = 'dilution') {
    if (!Number.isFinite(v) || v < 0 || v > 10) return;
    dilution = v;
    logUse(field);
  }
  /** Solve backwards from a target strength (hot-brew-equivalent ratio) to the dilution. */
  function setEquiv(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v <= brewRatio) return;
    setDilution(round((v - RETENTION) / (brewRatio - RETENTION) - 1, 2), 'target_strength');
  }
  function setBrewRatio(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v <= RETENTION + 0.5 || v > 20) return;
    brewRatio = v;
    logUse('brew_ratio');
  }
  function setGlass(e: Event) {
    const v = val(e);
    if (!Number.isFinite(v) || v <= 0) return;
    glassMl = us ? v * ML_PER_FL_OZ : v;
    logUse('glass');
  }
  const volUnit = $derived(us ? 'fl oz' : 'ml');
  const showVol = (ml: number) => (us ? round(ml / ML_PER_FL_OZ, 1) : Math.round(ml));

  // Settings live in the URL so a setup can be saved or shared (src/lib/url-state.ts).
  let urlReady = $state(false);
  onMount(() => {
    const p = readParams();
    if (p) {
      concMl = num(p, 'c', 50, 20000) ?? concMl;
      brewRatio = num(p, 'r', 2, 20) ?? brewRatio;
      dilution = num(p, 'd', 0, 5) ?? dilution;
      glassMl = num(p, 'g', 30, 2000) ?? glassMl;
      if (p.get('w') === 'milk' || p.get('w') === 'water') diluent = p.get('w') as 'water' | 'milk';
    }
    urlReady = true;
  });
  $effect(() => {
    if (urlReady) writeParams({ c: Math.round(concMl), r: brewRatio, d: dilution, w: diluent, g: Math.round(glassMl) });
  });
</script>

<div class="calc card">
  <div class="calc__top">
    <h2 class="calc__title">{t?.title ?? 'Dilute your concentrate'}</h2>
    <UnitToggle source="cold_brew_dilution" {locale} />
  </div>

  <div class="grid">
    <label class="field">
      <span>{t?.concentrateHave ?? 'Concentrate you have'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step={us ? 1 : 25} value={showVol(concMl)} oninput={setConc} />
        <em>{volUnit}</em>
      </div>
    </label>
    <label class="field">
      <span>{t?.brewedAt ?? 'It was brewed at (1 : …)'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="3" max="20" step="0.5" value={brewRatio} oninput={setBrewRatio} />
        <em>{t?.coffeeWaterUnit ?? 'coffee : water'}</em>
      </div>
    </label>
    <label class="field">
      <span>{t?.diluteWith ?? 'Dilute with'}</span>
      <select value={diluent} onchange={(e) => { diluent = e.currentTarget.value as 'water' | 'milk'; logUse('diluent'); }}>
        <option value="water">{t?.water ?? 'Water'}</option>
        <option value="milk">{t?.milk ?? 'Milk (or a plant milk)'}</option>
      </select>
    </label>
    <label class="field">
      <span>{t?.glassSize ?? 'Glass size'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step={us ? 1 : 25} value={showVol(glassMl)} oninput={setGlass} />
        <em>{volUnit}</em>
      </div>
    </label>
  </div>

  <fieldset class="strength">
    <legend>{t?.strengthLegend ?? 'Strength'}</legend>
    <div class="presets" role="group" aria-label={t?.strengthLegend ?? 'Dilution presets'}>
      {#each PRESETS as p}
        <button type="button" class="pill" aria-pressed={dilution === p.d} onclick={() => setDilution(p.d, 'preset')}>{p.label}</button>
      {/each}
    </div>
    <div class="grid grid--2">
      <label class="field">
        <span>{t ? t.concentrateToDiluent(diluent === 'milk' ? t.milkNoun : t.waterNoun) : `Concentrate : ${diluent}`}</span>
        <div class="input">
          <em>1 :</em>
          <input type="number" inputmode="decimal" min="0" max="10" step="0.25" value={round(dilution, 2)} oninput={(e) => setDilution(val(e))} />
        </div>
      </label>
      <label class="field">
        <span>{t?.targetStrength ?? '…or aim for the strength of hot coffee at 1 :'}</span>
        <div class="input">
          <input type="number" inputmode="decimal" min={brewRatio + 0.5} max="40" step="0.5" value={round(equivRatio, 1)} oninput={setEquiv} />
          <em>{t?.equivalentUnit ?? 'equivalent'}</em>
        </div>
      </label>
    </div>
  </fieldset>

  <dl class="out" aria-live="polite">
    <div class="hl">
      <dt>{t?.addDt ?? 'Add'}</dt>
      <dd>{volume(addMl, $units)} {t ? t.addDd(diluent === 'milk' ? t.milkNoun : t.waterNoun) : `of ${diluent}`}</dd>
      <dd class="sub">{us ? `${Math.round(addMl)} ml` : `${round(addMl / ML_PER_FL_OZ, 1)} fl oz`}</dd>
    </div>
    <div>
      <dt>{t?.makesDt ?? 'Makes'}</dt>
      <dd>{volume(totalMl, $units)}</dd>
      <dd class="sub">{t?.makesSub ?? 'before ice'}</dd>
    </div>
    <div>
      <dt>{t?.servingsDt ?? 'Servings'}</dt>
      <dd>{servings >= 10 ? Math.round(servings) : round(servings, 1)} {t?.glasses ?? 'glasses'}</dd>
      <dd class="sub">{t?.servingsSub(volume(glassMl, $units)) ?? `of ${volume(glassMl, $units)}`}</dd>
    </div>
    <div>
      <dt>{t?.strengthDt ?? 'Strength'}</dt>
      <dd>≈ 1:{round(equivRatio, 1)}</dd>
      <dd class="sub">{t ? (round(equivRatio, 1) < 15 ? t.stronger : round(equivRatio, 1) > 18 ? t.weaker : t.similar) : (round(equivRatio, 1) < 15 ? 'stronger than' : round(equivRatio, 1) > 18 ? 'weaker than' : 'similar to')} {t?.comparedTo ?? 'typical hot drip (1:15–1:18)'}</dd>
    </div>
  </dl>

  <p class="small muted foot">
    {t?.footer(Math.round(coffeeG)) ?? `That much concentrate is made from about ${Math.round(coffeeG)} g of coffee. Ice melts into the glass too, so if you pour over plenty of ice, go one step stronger. Runs entirely in your browser.`}
  </p>
</div>

<style>
  .calc { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
  .calc__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; }
  .calc__title { margin: 0; font-size: 1.3rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: 0.9rem; }
  .grid--2 { grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr)); }
  .field { display: grid; gap: 0.35rem; font-size: 0.85rem; font-weight: 600; color: var(--muted); min-width: 0; }
  select, input[type='number'] {
    font: 500 1rem var(--font-sans); color: var(--espresso); background: var(--white);
    border: 1px solid var(--line); border-radius: 8px; padding: 0.6rem 0.7rem; width: 100%;
    max-width: 100%; min-width: 0; box-sizing: border-box;
  }
  .input { display: flex; align-items: center; gap: 0.4rem; }
  .input input { font-size: 1.3rem; font-weight: 650; font-variant-numeric: tabular-nums; }
  .input em { font-style: normal; color: var(--muted); white-space: nowrap; }
  .strength { border: 1px solid var(--line); border-radius: 12px; padding: 0.8rem 1rem 1rem; margin: 0; display: grid; gap: 0.9rem; min-width: 0; }
  legend { font-weight: 600; color: var(--espresso); padding: 0 0.3rem; }
  .presets { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .pill {
    font: 600 0.88rem var(--font-sans); border-radius: 999px; padding: 0.45rem 0.9rem; cursor: pointer;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso);
  }
  .pill[aria-pressed='true'] { background: var(--espresso); color: var(--oat); border-color: var(--espresso); }
  .out { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 0.75rem; margin: 0; }
  .out div { background: var(--oat); border-radius: 8px; padding: 0.8rem 0.9rem; }
  .out .hl { background: var(--espresso); }
  .out .hl dt, .out .hl dd { color: var(--oat); }
  dt { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  dd { margin: 0.15rem 0 0; font: 650 1.3rem var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  dd.sub { font: 400 0.8rem var(--font-sans); color: var(--muted); }
  .foot { margin: 0; }
</style>
