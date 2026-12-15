<script lang="ts">
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { G_PER_OZ } from '../lib/units';
  import { BREW_METHODS, METHOD_BY_ID, doseForOneServingG } from '../lib/brew-methods';
  import { onMount } from 'svelte';
  import { readParams, writeParams, num as numParam } from '../lib/url-state';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { BREW_METHOD_I18N } from '../lib/i18n-brew-methods';
  import { COST_PER_CUP_STRINGS } from '../lib/i18n-strings';

  interface Bag {
    label: string;
    price: number;
    grams: number;
  }

  /** `locale` for a translated page (src/pages/{es,de,fr}/...). Unset `locale` renders exactly as
   * before this prop existed — every label below falls back to the original hardcoded English string. */
  let { locale = undefined }: { locale?: Locale } = $props();
  const t = $derived(locale ? COST_PER_CUP_STRINGS[locale] : undefined);
  function localizedName(m: (typeof BREW_METHODS)[number]): string {
    if (!locale) return m.name;
    return BREW_METHOD_I18N[locale][m.id]?.name ?? m.name;
  }

  // Common US retail sizes: a 12 oz bag and a 2 lb (32 oz) bag.
  let bags: Bag[] = $state([
    { label: t?.bagA ?? 'Bag A', price: 18, grams: 12 * G_PER_OZ },
    { label: t?.bagB ?? 'Bag B', price: 40, grams: 32 * G_PER_OZ },
  ]);
  let methodId = $state('pour-over');
  let doseG = $state(doseForOneServingG(METHOD_BY_ID['pour-over']));

  const us = $derived($units === 'us');
  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;
  const money = (n: number) => (Number.isFinite(n) ? `$${n.toFixed(2)}` : '—');

  const results = $derived(
    bags.map((b) => {
      const ok = b.price > 0 && b.grams > 0 && doseG > 0;
      return {
        perCup: ok ? (b.price / b.grams) * doseG : NaN,
        per100: ok ? (b.price / b.grams) * 100 : NaN,
        perLb: ok ? (b.price / b.grams) * 16 * G_PER_OZ : NaN,
        cups: ok ? Math.floor(b.grams / doseG) : 0,
      };
    }),
  );
  const cheaper = $derived.by(() => {
    const [a, b] = results;
    if (!Number.isFinite(a.perCup) || !Number.isFinite(b.perCup) || Math.abs(a.perCup - b.perCup) < 0.005) return null;
    const i = a.perCup < b.perCup ? 0 : 1;
    const lo = results[i].perCup;
    const hi = results[1 - i].perCup;
    return { i, saving: hi - lo, pct: ((hi - lo) / hi) * 100 };
  });

  const logUse = debounce((field: string) => {
    track('cost_per_cup_use', {
      edited_field: field,
      method: methodId,
      dose_g: round(doseG, 1),
      cost_per_cup_a: round(results[0].perCup, 2),
      cost_per_cup_b: round(results[1].perCup, 2),
      unit_system: $units,
    });
  });

  function num(e: Event) {
    return parseFloat((e.currentTarget as HTMLInputElement).value);
  }
  function setPrice(b: Bag, e: Event) {
    const v = num(e);
    if (!Number.isFinite(v) || v < 0) return;
    b.price = v;
    logUse('price');
  }
  function setWeight(b: Bag, e: Event) {
    const v = num(e);
    if (!Number.isFinite(v) || v <= 0) return;
    b.grams = us ? v * G_PER_OZ : v;
    logUse('bag_weight');
  }
  function setDose(e: Event) {
    const v = num(e);
    if (!Number.isFinite(v) || v <= 0) return;
    doseG = us ? v * G_PER_OZ : v;
    logUse('dose');
  }
  function setMethod(id: string) {
    methodId = id;
    doseG = doseForOneServingG(METHOD_BY_ID[id]);
    track('cost_per_cup_method_select', { method: id });
    logUse('method');
  }

  // Settings live in the URL so a setup can be saved or shared (src/lib/url-state.ts).
  let urlReady = $state(false);
  onMount(() => {
    const p = readParams();
    if (p) {
      const m = p.get('m');
      if (m && METHOD_BY_ID[m]) methodId = m;
      doseG = numParam(p, 'dose', 1, 200) ?? doseG;
      for (const [i, key] of (['a', 'b'] as const).entries()) {
        const [price, grams] = (p.get(key) ?? '').split('_').map(Number);
        if (price > 0 && price < 10000 && grams > 0 && grams < 100000) bags[i] = { ...bags[i], price, grams };
      }
    }
    urlReady = true;
  });
  $effect(() => {
    if (urlReady)
      writeParams({
        m: methodId,
        dose: Math.round(doseG * 10) / 10,
        a: `${bags[0].price}_${Math.round(bags[0].grams)}`,
        b: `${bags[1].price}_${Math.round(bags[1].grams)}`,
      });
  });
</script>

<div class="calc card">
  <div class="calc__top">
    <label class="field field--method">
      <span>{t?.brewMethodLabel ?? 'Brew method (sets the dose per cup)'}</span>
      <select value={methodId} onchange={(e) => setMethod(e.currentTarget.value)}>
        {#each BREW_METHODS as m}
          <option value={m.id}>{localizedName(m)}</option>
        {/each}
      </select>
    </label>
    <label class="field field--dose">
      <span>{t?.coffeePerCup ?? 'Coffee per cup'}</span>
      <div class="input">
        <input type="number" inputmode="decimal" min="0" step={us ? 0.05 : 0.5}
          value={us ? round(doseG / G_PER_OZ, 2) : round(doseG, 1)} oninput={setDose} />
        <em>{us ? 'oz' : 'g'}</em>
      </div>
    </label>
    <UnitToggle source="cost_per_cup" {locale} />
  </div>
  <p class="small muted hint">
    {#if METHOD_BY_ID[methodId].servings}
      {t?.hintBatch(us ? `${round(doseG / G_PER_OZ, 2)} oz` : `${round(doseG, 1)} g`, METHOD_BY_ID[methodId].defaultDoseG) ?? `${us ? `${round(doseG, 1)} g` : `${round(doseG / G_PER_OZ, 2)} oz`} per cup, one mug of a ${METHOD_BY_ID[methodId].defaultDoseG} g batch`}
    {:else}
      {t?.hintPerCup(us ? `${round(doseG, 1)} g` : `${round(doseG / G_PER_OZ, 2)} oz`) ?? `${us ? `${round(doseG, 1)} g` : `${round(doseG / G_PER_OZ, 2)} oz`} per cup`}
    {/if}
    {t?.hintChangeIt ?? 'Change it to match your own recipe.'}
  </p>

  <div class="bags">
    {#each bags as b, i}
      <section class="bag" class:best={cheaper?.i === i} aria-labelledby={`bag-${i}`}>
        <h2 id={`bag-${i}`}>{b.label}{#if cheaper?.i === i}<span class="badge">{t?.betterValue ?? 'Better value'}</span>{/if}</h2>
        <div class="bag__inputs">
          <label class="field">
            <span>{t?.price ?? 'Price'}</span>
            <div class="input">
              <em>$</em>
              <input type="number" inputmode="decimal" min="0" step="0.5" value={b.price} oninput={(e) => setPrice(b, e)} />
            </div>
          </label>
          <label class="field">
            <span>{t?.bagWeight ?? 'Bag weight'}</span>
            <div class="input">
              <input type="number" inputmode="decimal" min="0" step={us ? 1 : 10}
                value={us ? round(b.grams / G_PER_OZ, 1) : Math.round(b.grams)} oninput={(e) => setWeight(b, e)} />
              <em>{us ? 'oz' : 'g'}</em>
            </div>
          </label>
        </div>
        <dl class="out" aria-live="polite">
          <div>
            <dt>{t?.perCup ?? 'Per cup'}</dt>
            <dd>{money(results[i].perCup)}</dd>
          </div>
          <div>
            <dt>{t?.per100g ?? 'Per 100 g'}</dt>
            <dd>{money(results[i].per100)}</dd>
            {#if us}<dd class="sub">{money(results[i].perLb)} {t?.perLb ?? 'per lb'}</dd>{/if}
          </div>
          <div>
            <dt>{t?.cupsPerBag ?? 'Cups per bag'}</dt>
            <dd>{results[i].cups}</dd>
          </div>
        </dl>
      </section>
    {/each}
  </div>

  <p class="verdict" aria-live="polite">
    {#if cheaper}
      {@const pct = Math.round(cheaper.pct)}
      {@const saving = money(cheaper.saving)}
      {@const yearly = money(cheaper.saving * 365)}
      {#if t}
        {t.cheaperVerdict(bags[cheaper.i].label, pct, saving, yearly)}
      {:else}
        <strong>{bags[cheaper.i].label} is {pct}% cheaper per cup</strong>, saving {saving} a cup
        (about {yearly} a year at one cup a day).
      {/if}
    {:else}
      {t?.sameCost ?? 'Both bags cost the same per cup.'}
    {/if}
  </p>
  <p class="small muted foot">{t?.anyCurrency ?? 'Any currency works: the maths is the same. Runs entirely in your browser.'}</p>
</div>

<style>
  .calc { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
  .calc__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: end; justify-content: space-between; }
  .field { display: grid; gap: 0.35rem; font-size: 0.85rem; font-weight: 600; color: var(--muted); min-width: 0; }
  .field--method { flex: 1 1 16rem; max-width: 24rem; }
  .field--dose { flex: 0 1 10rem; }
  select, input[type='number'] {
    font: 500 1rem var(--font-sans); color: var(--espresso); background: var(--white);
    border: 1px solid var(--line); border-radius: 8px; padding: 0.6rem 0.7rem; width: 100%; max-width: 100%; min-width: 0;
    box-sizing: border-box;
  }
  .input { display: flex; align-items: center; gap: 0.4rem; }
  .input input { font-size: 1.3rem; font-weight: 650; font-variant-numeric: tabular-nums; }
  .input em { font-style: normal; color: var(--muted); white-space: nowrap; }
  .hint { margin: -0.5rem 0 0; }
  .bags { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 1rem; }
  .bag { background: var(--oat); border-radius: 12px; padding: 1rem; border: 2px solid transparent; display: grid; gap: 0.8rem; }
  .bag.best { border-color: var(--terracotta); }
  .bag h2 { margin: 0; font-size: 1.15rem; display: flex; gap: 0.5rem; align-items: center; }
  .badge { font: 600 0.72rem var(--font-sans); background: var(--terracotta); color: var(--white); border-radius: 999px; padding: 0.15rem 0.55rem; letter-spacing: 0.03em; }
  .bag__inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
  .out { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; margin: 0; }
  .out div { background: var(--white); border-radius: 8px; padding: 0.6rem 0.7rem; }
  dt { font-size: 0.7rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  dd { margin: 0.15rem 0 0; font: 650 1.25rem var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  dd.sub { font: 400 0.78rem var(--font-sans); color: var(--muted); }
  .verdict { margin: 0; font-size: 1.05rem; }
  .foot { margin: 0; }
</style>
