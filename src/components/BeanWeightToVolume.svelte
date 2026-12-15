<script lang="ts">
  /**
   * Converts between a weight of coffee and the volume it takes up. Density figures are sourced
   * (see the page's Sources list), not guessed: ground-coffee density by roast comes from
   * Nakilcioğlu-Taş & Ötleş 2019 (An. Acad. Bras. Ciênc., DOI 10.1590/0001-3765201920180191), and
   * whole-bean density is deliberately shown as a range, not a false-precision single figure,
   * because the one peer-reviewed source we found (Corrêa et al. 2016) measured whole and ground
   * roasted coffee together (300–410 kg/m³) without isolating a whole-bean-only number.
   */
  import { units, setUnits } from '../lib/unit-store';
  import { G_PER_OZ, ML_PER_FL_OZ } from '../lib/units';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { BEAN_WEIGHT_STRINGS, UNIT_TOGGLE_STRINGS } from '../lib/i18n-strings';

  /** `locale` for a translated page (src/pages/{es,de,fr}/...). Unset `locale` renders exactly as
   * before this prop existed — every label below falls back to the original hardcoded English string. */
  let { locale = undefined }: { locale?: Locale } = $props();
  const t = $derived(locale ? BEAN_WEIGHT_STRINGS[locale] : undefined);
  const tUnits = $derived(locale ? UNIT_TOGGLE_STRINGS[locale] : undefined);

  const ML_PER_TBSP = 14.7868;
  const ML_PER_CUP = ML_PER_FL_OZ * 8;

  type Roast = 'light' | 'medium' | 'dark';
  type Form = 'ground' | 'whole';

  /** g/mL. Ground figures are roast-specific lab measurements; whole bean is a midpoint of a published range. */
  const DENSITY: Record<Form, Record<Roast, number> | { min: number; max: number; mid: number }> = {
    ground: { light: 0.39, medium: 0.33, dark: 0.28 },
    whole: { min: 0.3, max: 0.41, mid: 0.355 },
  };

  let form: Form = $state('ground');
  let roast: Roast = $state('medium');
  let weightG = $state(340); // a common 12 oz bag
  let copied = $state(false);

  const us = $derived($units === 'us');

  const density = $derived(form === 'ground' ? (DENSITY.ground as Record<Roast, number>)[roast] : (DENSITY.whole as { mid: number }).mid);
  const volumeMl = $derived(weightG / density);

  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;

  const weightDisplay = $derived(us ? round(weightG / G_PER_OZ, 2) : round(weightG, 0));
  const weightUnit = $derived(us ? 'oz' : 'g');

  const cups = $derived(volumeMl / ML_PER_CUP);
  const tbsp = $derived(volumeMl / ML_PER_TBSP);
  const flOz = $derived(volumeMl / ML_PER_FL_OZ);

  // Whole-bean range shown alongside the midpoint estimate, in the same volume unit as the headline figure.
  const wholeRangeMl = $derived({
    lo: weightG / (DENSITY.whole as { max: number }).max,
    hi: weightG / (DENSITY.whole as { min: number }).min,
  });
  const wholeRangeCups = $derived({ lo: wholeRangeMl.lo / ML_PER_CUP, hi: wholeRangeMl.hi / ML_PER_CUP });

  const logUse = debounce((field: string) => {
    track('bean_volume_calculator_use', { field, form, roast, weight_g: round(weightG, 0), unit_system: $units });
  });

  function onWeight(e: Event) {
    const v = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(v) || v <= 0) return;
    weightG = us ? v * G_PER_OZ : v;
    logUse('weight');
  }

  function onCups(e: Event) {
    const v = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(v) || v <= 0) return;
    weightG = v * ML_PER_CUP * density;
    logUse('cups');
  }

  function selectForm(f: Form) {
    form = f;
    track('bean_volume_form_select', { form: f });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }
</script>

<div class="calc card">
  <div class="calc__top">
    <div class="seg" role="group" aria-label={t ? `${t.wholeBean} ${t.ground}` : 'Whole bean or ground'}>
      <button type="button" aria-pressed={form === 'whole'} onclick={() => selectForm('whole')}>{t?.wholeBean ?? 'Whole bean'}</button>
      <button type="button" aria-pressed={form === 'ground'} onclick={() => selectForm('ground')}>{t?.ground ?? 'Ground'}</button>
    </div>
    <div class="toggle" role="group" aria-label={tUnits?.label ?? 'Units'}>
      <button type="button" aria-pressed={us} onclick={() => setUnits('us', 'bean_volume')}>{tUnits?.us ?? 'US'} <span class="hint">oz · cup</span></button>
      <button type="button" aria-pressed={!us} onclick={() => setUnits('metric', 'bean_volume')}>{tUnits?.metric ?? 'Metric'} <span class="hint">g · ml</span></button>
    </div>
  </div>

  {#if form === 'ground'}
    <label class="field field--roast">
      <span>{t?.roastLevel ?? 'Roast level'}</span>
      <select value={roast} onchange={(e) => (roast = e.currentTarget.value as Roast)}>
        <option value="light">{t?.light ?? 'Light'}</option>
        <option value="medium">{t?.medium ?? 'Medium'}</option>
        <option value="dark">{t?.dark ?? 'Dark'}</option>
      </select>
    </label>
  {/if}

  <div class="calc__inputs">
    <label class="field">
      <span>{t?.weight ?? 'Weight'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step={us ? 0.5 : 5} value={weightDisplay} oninput={onWeight} />
        <em>{weightUnit}</em>
      </div>
    </label>
    <div class="ratio-sep" aria-hidden="true">=</div>
    <label class="field">
      <span>{t?.volumeCups ?? 'Volume (US cups)'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step="0.05" value={round(cups, 2)} oninput={onCups} />
        <em>{t?.cups ?? 'cups'}</em>
      </div>
    </label>
  </div>

  <dl class="calc__out" aria-live="polite">
    <div>
      <dt>{t?.volumeDt ?? 'Volume'}</dt>
      <dd>{us ? `${round(flOz, 1)} fl oz` : `${Math.round(volumeMl)} ml`}</dd>
      <dd class="sub">{t?.volumeSub(String(round(cups, 2)), String(round(tbsp, 1))) ?? `${round(cups, 2)} US cups · ${round(tbsp, 1)} tablespoons`}</dd>
    </div>
    <div>
      <dt>{t?.weightDt ?? 'Weight'}</dt>
      <dd>{us ? `${round(weightG / G_PER_OZ, 2)} oz` : `${round(weightG, 0)} g`}</dd>
      <dd class="sub">{t?.weightSub(String(round(weightG, 0)), String(round(weightG / G_PER_OZ, 2))) ?? `${round(weightG, 0)} g · ${round(weightG / G_PER_OZ, 2)} oz`}</dd>
    </div>
  </dl>

  {#if form === 'whole'}
    <p class="note small">
      {#if t}
        {t.wholeNote(String(round(wholeRangeCups.lo, 2)), String(round(wholeRangeCups.hi, 2)))}
      {:else}
        Whole-bean density hasn't been isolated to one precise figure in the research we found (see Sources below), so
        this is a midpoint estimate. A more cautious range for this weight is about {round(wholeRangeCups.lo, 2)}–{round(
          wholeRangeCups.hi,
          2,
        )} US cups.
      {/if}
    </p>
  {:else}
    <p class="note small">
      {t?.groundNote ?? "Ground coffee gets less dense as the roast gets darker, because the beans expand more than they lose mass: this is why a dark-roast bag by weight looks fuller than a light-roast bag of the same weight."}
    </p>
  {/if}

  <div class="calc__actions">
    <button class="btn" type="button" onclick={copyLink}>{copied ? (t?.linkCopied ?? 'Link copied') : (t?.copyLink ?? 'Copy link')}</button>
    <span class="small muted">{t?.runsOffline ?? 'Runs entirely in your browser.'}</span>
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
    align-items: center;
    justify-content: space-between;
  }
  .seg,
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: var(--oat-deep);
    border-radius: 999px;
    padding: 0.25rem;
    font-size: 0.9rem;
  }
  .seg button,
  .toggle button {
    border: 0;
    background: transparent;
    color: var(--espresso);
    font: 600 0.9rem var(--font-sans);
    padding: 0.4rem 0.85rem;
    border-radius: 999px;
    cursor: pointer;
  }
  .seg button[aria-pressed='true'],
  .toggle button[aria-pressed='true'] {
    background: var(--espresso);
    color: var(--oat);
  }
  .hint {
    font-weight: 400;
    opacity: 0.85;
    font-size: 0.8rem;
  }
  .field {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
    min-width: 0;
  }
  .field--roast {
    max-width: 14rem;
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
    grid-template-columns: 1fr auto 1fr;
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
