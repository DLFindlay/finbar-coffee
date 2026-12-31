<script lang="ts">
  /**
   * Pick the flavor you want and how you like your cup; get a brew method, ratio, temperature and
   * grind target, a timed schedule for the brew timer, flash-brew (iced) numbers, a grinder setting
   * suggestion from our dataset, and a rough water-cooling estimate. Logic in lib/flavor-brew.ts.
   */
  import { onMount } from 'svelte';
  import UnitToggle from './UnitToggle.svelte';
  import SaveSetup from './SaveSetup.svelte';
  import BrewHistory from './BrewHistory.svelte';
  import RecipeTimer from './RecipeTimer.svelte';
  import { units } from '../lib/unit-store';
  import { weight, volume, temp as fmtTemp, G_PER_OZ, ML_PER_FL_OZ } from '../lib/units';
  import { BREW_METHODS, METHOD_BY_ID, type BrewMethod } from '../lib/brew-methods';
  import {
    FLAVOR_GROUPS,
    TASTES,
    recommend,
    brewSteps,
    readyAt,
    flashBrew,
    coolingMinutes,
    VESSELS,
    grindSuggestion,
    type FlavorGroup,
    type FlavorGroupId,
    type Taste,
    type Vessel,
  } from '../lib/flavor-brew';
  import { SYMPTOMS, fixFor, clicksFor, type Symptom } from '../lib/brew-troubleshoot';
  import type { Grinder } from '../lib/grinder-schema';
  import { readParams, writeParams, num as numParam } from '../lib/url-state';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { FLAVOR_BREW_FINDER_STRINGS } from '../lib/i18n-strings';
  import { FLAVOR_GROUP_I18N, TASTE_I18N } from '../lib/i18n-flavor-brew';
  import { BREW_METHOD_I18N, BAND_I18N } from '../lib/i18n-brew-methods';

  /**
   * `locale` for a translated page (src/pages/{es,de,fr}/...). Unset renders exactly as before this
   * prop existed. A translated page is deliberately narrower: the flash-brew toggle, the water-cooling
   * assistant, the bad-cup troubleshooter, the known-creator-recipe link and brew history are all
   * English-only widgets not yet internationalized, so they're hidden rather than shown half-translated
   * (same convention as the Spanish ratio calculator omitting SaveSetup/EmailCapture/RelatedLinks).
   */
  let {
    grinders = [],
    recipeLinks = {},
    locale = undefined,
  }: { grinders: Grinder[]; recipeLinks?: Record<string, { path: string; label: string }>; locale?: Locale } = $props();
  const t = $derived(locale ? FLAVOR_BREW_FINDER_STRINGS[locale] : undefined);
  function localizedMethod(m: BrewMethod): BrewMethod {
    if (!locale) return m;
    const override = BREW_METHOD_I18N[locale][m.id];
    return override ? { ...m, ...override } : m;
  }
  function localizedFlavor(g: FlavorGroup): FlavorGroup {
    if (!locale) return g;
    const override = FLAVOR_GROUP_I18N[locale][g.id];
    return override ? { ...g, ...override } : g;
  }
  function localizedTaste(ts: { id: Taste; label: string; hint: string }): { id: Taste; label: string; hint: string } {
    if (!locale) return ts;
    const override = TASTE_I18N[locale][ts.id];
    return override ? { ...ts, ...override } : ts;
  }
  function bandLabel(band: string): string {
    if (!locale) return band;
    return BAND_I18N[locale][band as never] ?? band;
  }

  let flavorId: FlavorGroupId = $state('citrus');
  let taste: Taste = $state('balanced');
  let methodId = $state(FLAVOR_GROUPS[0].methods[0]);
  let doseG = $state(METHOD_BY_ID[methodId].defaultDoseG);
  let flashOn = $state(false);
  let icePct = $state(33);
  let grinderId = $state(grinders[0]?.id ?? '');

  // Water-cooling assistant: its own small, separate tool below the recipe.
  let volumeMl = $state(500);
  let vessel: Vessel = $state('open-kettle');
  let targetTempC = $state(90);
  let elevationFt = $state(0);

  const us = $derived($units === 'us');
  const flavor = $derived(localizedFlavor(FLAVOR_GROUPS.find((g) => g.id === flavorId) ?? FLAVOR_GROUPS[0]));
  const rec = $derived(recommend(flavorId, taste, methodId, doseG));
  const method = $derived(localizedMethod(rec.method));
  const isCold = $derived(method.id === 'cold-brew');
  const steps = $derived(isCold ? [] : brewSteps(rec));
  const cold = $derived(isCold ? readyAt(rec) : null);
  const fb = $derived(flashOn ? flashBrew(rec, icePct) : null);
  const grinder = $derived(grinders.find((g) => g.id === grinderId));
  const grindSel = $derived(grinder ? grindSuggestion(grinder, rec) : null);
  const knownRecipe = $derived(recipeLinks[methodId]);

  // Troubleshoot a bad cup: separate from the taste dial above (see brew-troubleshoot.ts) and
  // defaults to whatever method is already selected, so it reads as "fix this cup", not a new topic.
  let symptom: Symptom = $state('sour');
  let fixMethodIdOverride: string | null = $state(null);
  const fixMethodId = $derived(fixMethodIdOverride ?? methodId);
  const fix = $derived(fixFor(symptom, fixMethodId));
  const fixClicks = $derived(fix.grind ? clicksFor(fix.grind, grinder) : null);
  function selectSymptom(id: Symptom) {
    symptom = id;
    track('troubleshoot_symptom_select', { symptom: id, method: fixMethodId });
  }

  const GRINDER_KEY = 'finbar:lastgrinder';
  function selectGrinder(id: string) {
    grinderId = id;
    track('grind_suggestion_grinder_select', { grinder_id: id });
    try {
      localStorage.setItem(GRINDER_KEY, id);
    } catch {
      /* ignore: the suggestion still works, it just won't be remembered next visit */
    }
  }

  const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;
  const microTemp = (f: number) => (us ? `${Math.round(f)}°F` : `${Math.round(((f - 32) * 5) / 9)}°C`);
  function whereInRange(pct: number) {
    const w = t?.whereInRange;
    if (w) return pct < 20 ? w.fine : pct > 80 ? w.coarse : pct < 40 ? w.finerMid : pct > 60 ? w.coarserMid : w.middle;
    return pct < 20 ? 'the fine end' : pct > 80 ? 'the coarse end' : pct < 40 ? 'the finer side of middle' : pct > 60 ? 'the coarser side of middle' : 'the middle';
  }

  const targetTempF = $derived(us ? targetTempC : (targetTempC * 9) / 5 + 32);
  const coolMin = $derived(coolingMinutes(volumeMl, targetTempF, vessel, elevationFt));

  function selectFlavor(id: FlavorGroupId) {
    flavorId = id;
    const grp = FLAVOR_GROUPS.find((g) => g.id === id)!;
    methodId = grp.methods[0];
    doseG = METHOD_BY_ID[methodId].defaultDoseG;
    track('flavor_brew_flavor_select', { flavor: id });
    sync();
  }
  function selectTaste(t: Taste) {
    taste = t;
    track('flavor_brew_taste_select', { taste: t, flavor: flavorId });
    sync();
  }
  function selectMethod(id: string) {
    methodId = id;
    doseG = METHOD_BY_ID[id].defaultDoseG;
    track('flavor_brew_method_select', { method: id, well_suited: flavor.methods.includes(id as never) });
    sync();
  }
  function onDose(e: Event) {
    const raw = parseFloat((e.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(raw) || raw <= 0) return;
    doseG = us ? raw * G_PER_OZ : raw;
    logUse();
    sync();
  }
  const doseDisplay = $derived(us ? round(doseG / G_PER_OZ, 2) : round(doseG, 1));

  const logUse = debounce(() =>
    track('flavor_brew_use', { flavor: flavorId, taste, method: methodId, dose_g: round(doseG, 1), water_g: rec.waterG, ratio: rec.ratio, unit_system: $units }),
  );

  function sync() {
    writeParams({ flavor: flavorId, taste, method: methodId, dose: round(doseG, 1) });
  }

  onMount(() => {
    try {
      const last = localStorage.getItem(GRINDER_KEY);
      if (last && grinders.some((g) => g.id === last)) grinderId = last;
    } catch {
      /* ignore: falls back to the first grinder in the list */
    }
    const p = readParams();
    if (!p) return;
    const f = p.get('flavor');
    if (f && FLAVOR_GROUPS.some((g) => g.id === f)) flavorId = f as FlavorGroupId;
    const t = p.get('taste');
    if (t && TASTES.some((x) => x.id === t)) taste = t as Taste;
    const m = p.get('method');
    if (m && METHOD_BY_ID[m]) methodId = m;
    const d = numParam(p, 'dose', 1, 200);
    if (d) doseG = us ? d * G_PER_OZ : d;
    if (p.size) track('flavor_brew_prefilled', { flavor: flavorId, taste, method: methodId });
  });

  function toggleFlash() {
    flashOn = !flashOn;
    track('flash_brew_toggle', { on: flashOn, ice_pct: icePct });
  }
  const logCooling = debounce(() => track('water_cooling_use', { volume_ml: volumeMl, vessel, target_f: Math.round(targetTempF), unit_system: $units }));

  const pendingLog = $derived({ flavor: flavor.label, taste, method: method.name, doseG: round(doseG, 1), waterG: rec.waterG });
</script>

<div class="finder">
  <fieldset class="group">
    <legend>{t?.flavorLegend ?? 'What flavor are you going for?'}</legend>
    <div class="opts">
      {#each FLAVOR_GROUPS as g0}
        {@const g = localizedFlavor(g0)}
        <button type="button" class="opt" aria-pressed={flavorId === g.id} onclick={() => selectFlavor(g.id)}>
          {g.label}
          <span class="opt__hint">{g.notes.slice(0, 2).join(', ')}&hellip;</span>
        </button>
      {/each}
    </div>
  </fieldset>

  <fieldset class="group">
    <legend>{t?.tasteLegend ?? 'How do you like it?'}</legend>
    <div class="opts">
      {#each TASTES as ts0}
        {@const ts = localizedTaste(ts0)}
        <button type="button" class="opt" aria-pressed={taste === ts.id} onclick={() => selectTaste(ts.id)}>
          {ts.label}
          <span class="opt__hint">{ts.hint}</span>
        </button>
      {/each}
    </div>
  </fieldset>

  <div class="recipe card">
    <div class="recipe__top">
      <label class="field field--method">
        <span>{t?.brewMethodLabel ?? 'Brew method'}</span>
        <select value={methodId} onchange={(e) => selectMethod(e.currentTarget.value)}>
          {#each BREW_METHODS as m0}
            {@const m = localizedMethod(m0)}
            <option value={m.id}>{flavor.methods[0] === m.id ? (t ? t.recommendedOption(m.name) : `${m.name} (recommended for this flavor)`) : flavor.methods.includes(m.id) ? (t ? t.alsoSuitsOption(m.name) : `${m.name} (also suits this flavor)`) : m.name}</option>
          {/each}
        </select>
      </label>
      <label class="field">
        <span>{t?.coffeeLabel ?? 'Coffee'}</span>
        <div class="input">
          <input type="number" inputmode="decimal" min="0" step={us ? 0.05 : 0.5} value={doseDisplay} oninput={onDose} />
          <em>{us ? 'oz' : 'g'}</em>
        </div>
      </label>
      <UnitToggle source="flavor_brew_finder" {locale} />
    </div>

    {#if !rec.wellSuited}
      <p class="small muted">
        {t
          ? t.notSuitedNote(method.name, flavor.label, flavor.methods.map((m) => localizedMethod(METHOD_BY_ID[m]).name.split(' (')[0]).join(', '))
          : `${method.name} isn’t one of our picks for ${flavor.label.toLowerCase()}, but the numbers below still follow its own published ranges. Our picks for this flavor: ${flavor.methods.map((m) => METHOD_BY_ID[m].name.split(' (')[0]).join(', ')}.`}
      </p>
    {/if}

    <dl class="recipe__out" aria-live="polite">
      <div>
        <dt>{t?.coffeeLabel ?? 'Coffee'}</dt>
        <dd>{weight(rec.doseG, $units)}</dd>
      </div>
      <div>
        <dt>{t?.outWater ?? 'Water'}</dt>
        <dd>{volume(rec.waterG, $units)}</dd>
        <dd class="sub">{t ? t.ratioSub(rec.ratio) : `Ratio 1:${rec.ratio}`}</dd>
      </div>
      <div>
        <dt>{t?.outTemperature ?? 'Temperature'}</dt>
        <dd>{rec.tempF ? fmtTemp(rec.tempF, $units) : (t?.roomTempOrCold ?? 'Room temp or cold')}</dd>
      </div>
      <div>
        <dt>{t?.outGrind ?? 'Grind'}</dt>
        <dd>&asymp; {rec.microns} &micro;m</dd>
        <dd class="sub">{method.grindLabel} &middot; <a href={`/grind-size-chart/#${method.id}`}>{t?.chartLinkWord ?? 'chart'}</a></dd>
      </div>
    </dl>
    <p class="small muted">
      {t?.brightSweetNote ?? 'Bright pulls toward this method’s own hotter, leaner, coarser end for more clarity; sweet pulls toward its cooler, stronger, finer end for more body. These are reasoned starting points from the method’s published ranges, not a lab measurement. Adjust by taste.'}
    </p>
    {#if knownRecipe && !locale}
      <p class="small muted">
        Prefer a proven technique over a calculated one? Try <a href={knownRecipe.path} onclick={() => track('flavor_brew_recipe_link_click', { method: methodId, to: knownRecipe.path })}>{knownRecipe.label}</a>, timed
        step by step from the creator’s own video or page.
      </p>
    {/if}

    <div class="actions">
      <button type="button" class="btn" onclick={sync}>{t?.copyLinkBtn ?? 'Copy link to this recipe'}</button>
    </div>
    {#if !locale}<SaveSetup tool="brew-recipe-finder" label="this recipe" />{/if}
  </div>

  <section class="timer-wrap">
    {#if isCold && cold}
      <div class="card">
        <h2>{t?.readyAtHeading ?? 'Ready at'}</h2>
        {#if t}
          <p>{t.readyAtSentence(cold.hours, cold.at.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }))}</p>
        {:else}
          <p>
            Steep about <strong>{cold.hours} hours</strong>, which puts it ready around
            <strong>{cold.at.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</strong>.
          </p>
        {/if}
        <p class="small muted">{t?.steepNote ?? 'Steep at room temperature or in the fridge; a shorter steep reads brighter and clearer, a longer one fuller and sweeter.'}</p>
      </div>
    {:else}
      <RecipeTimer steps={steps} recipe={`your ${flavor.label.toLowerCase()} ${method.name.toLowerCase()}`} {locale} />
    {/if}
  </section>

  {#if !locale}
  <section class="fix card">
    <h2>Troubleshoot a bad cup</h2>
    <p class="small muted">
      This follows the same checklist as our <a href="/guides/why-is-my-coffee-sour-or-bitter/">sour-or-bitter troubleshooting guide</a>:
      ratio first, then grind (the biggest lever), then water temperature. It is independent of the flavor dial above.
    </p>
    <label class="field">
      <span>Brewing with</span>
      <select value={fixMethodId} onchange={(e) => (fixMethodIdOverride = e.currentTarget.value)}>
        {#each BREW_METHODS as m (m.id)}
          <option value={m.id}>{m.name}</option>
        {/each}
      </select>
    </label>
    <div class="opts">
      {#each SYMPTOMS as s (s.id)}
        <button type="button" class="opt" aria-pressed={symptom === s.id} onclick={() => selectSymptom(s.id)} title={s.hint}>
          {s.label}
        </button>
      {/each}
    </div>
    <div class="fix__out">
      {#if fix.ratio}
        <p>
          <strong>Ratio:</strong> {fix.ratio.direction === 'lower' ? 'lower' : 'raise'} it from 1:{fix.ratio.from} to about
          1:{fix.ratio.to}{#if fix.ratio.atLimit}, which is already this method’s published limit{/if}.
        </p>
      {/if}
      {#if fix.grind}
        <p>
          <strong>Grind:</strong> go {fix.grind.direction}, from about {fix.grind.fromMicron} to
          {fix.grind.toMicron} &micro;m{#if fixClicks != null}, roughly <strong>{fixClicks} click{fixClicks === 1 ? '' : 's'}</strong>
          on your selected grinder{/if}{#if fix.grind.atLimit}, already at the {fix.grind.direction === 'finer' ? 'fine' : 'coarse'} end of
          this method’s published range{/if}. See the <a href={`/grind-size-chart/#${fix.method.id}`}>grind size chart</a> for the full range.
        </p>
      {/if}
      {#if fix.temp}
        <p>
          <strong>Water:</strong> go {fix.temp.direction}, from about {fmtTemp(fix.temp.fromF, $units)} to
          {fmtTemp(fix.temp.toF, $units)}{#if fix.temp.atLimit}, already at this method’s published limit{/if}.
        </p>
      {/if}
      <p class="small muted">{fix.note}</p>
      {#if fix.method.id === 'espresso'}
        <p class="small muted">
          For crema, channelling, spraying or inconsistent shots, our <a href="/espresso-troubleshooter/">dedicated espresso troubleshooter</a>
          covers more ground than these five symptoms.
        </p>
      {/if}
    </div>
  </section>

  <section class="flash card">
    <div class="flash__head">
      <h2>Flash brew (over ice)</h2>
      <label class="switch">
        <input type="checkbox" checked={flashOn} onchange={toggleFlash} />
        <span>{flashOn ? 'On' : 'Off'}</span>
      </label>
    </div>
    {#if flashOn && fb}
      <label class="field">
        <span>Share of the final glass that starts as ice: {icePct}%</span>
        <input class="slider" type="range" min="15" max="50" step="1" value={icePct} oninput={(e) => (icePct = Number(e.currentTarget.value))} onchange={() => track('flash_brew_use', { ice_pct: icePct })} />
      </label>
      <dl class="recipe__out">
        <div><dt>Ice in the glass</dt><dd>{weight(fb.iceG, $units)}</dd></div>
        <div><dt>Hot brew water</dt><dd>{volume(fb.hotWaterG, $units)}</dd></div>
        <div><dt>Final glass, once melted</dt><dd>{volume(fb.finalG, $units)}</dd></div>
      </dl>
      <p class="small muted">
        Brew {weight(rec.doseG, $units)} of coffee with only the hot water above, straight onto the ice. The ice melts
        into the rest of the water, landing the glass back at your {rec.ratio}:1 ratio once it has.
      </p>
    {/if}
  </section>
  {/if}

  {#if grinders.length > 0}
    <section class="grind card">
      <h2>{t?.yourGrinderHeading ?? 'Your grinder'}</h2>
      <label class="field">
        <span>{t?.grinderLabel ?? 'Grinder'}</span>
        <select value={grinderId} onchange={(e) => selectGrinder(e.currentTarget.value)}>
          {#each grinders as g}<option value={g.id}>{g.brand ? `${g.brand} ${g.model}` : g.model}</option>{/each}
        </select>
      </label>
      {#if grindSel}
        {#if grindSel.range}
          {#if t}
            <p>
              {t.grindRangeSentence(whereInRange(grindSel.position ?? 50), bandLabel(grindSel.band), grindSel.range.min, grindSel.range.max, grindSel.clicksFromFine)}
              {#if !grindSel.inRange}{t.grindOutOfRangeNote}{/if}
            </p>
          {:else}
            <p>
              Start around <strong>{whereInRange(grindSel.position ?? 50)}</strong> of its {grindSel.band} range
              ({grindSel.range.min}&ndash;{grindSel.range.max} &micro;m){#if grindSel.clicksFromFine != null}, about
              <strong>{grindSel.clicksFromFine} clicks</strong> up from its finest setting in that range{/if}.
              {#if !grindSel.inRange}This target sits outside what that range covers; we’ve rounded to its nearest end.{/if}
            </p>
          {/if}
        {:else}
          <p class="small muted">{t ? t.grindNoRangeSentence(bandLabel(method.band), method.name) : `This grinder doesn’t publish a ${method.band} range, so we can’t place a setting for ${method.name.toLowerCase()}.`}</p>
        {/if}
      {/if}
      <p class="small"><a href="/grind-size-chart/">{t?.gridChartLinkText ?? 'Full grind size chart and grinder-to-grinder converter'}</a></p>
    </section>
  {/if}

  {#if !locale}
  <details class="cooling card">
    <summary><h2>Water-cooling assistant</h2></summary>
    <p class="small muted">
      A rough estimate of how long boiled water takes to cool to a target temperature, useful for AeroPress or
      any method that wants water off the boil. Not a lab measurement: your kettle, draughts and how full it is all
      shift this.
    </p>
    <div class="cooling__inputs">
      <label class="field">
        <span>Volume</span>
        <div class="input">
          <input type="number" min="50" step={us ? 1 : 50} value={us ? round(volumeMl / ML_PER_FL_OZ, 0) : volumeMl} oninput={(e) => { const v = parseFloat(e.currentTarget.value); if (Number.isFinite(v) && v > 0) { volumeMl = us ? v * ML_PER_FL_OZ : v; logCooling(); } }} />
          <em>{us ? 'fl oz' : 'ml'}</em>
        </div>
      </label>
      <label class="field">
        <span>Vessel</span>
        <select value={vessel} onchange={(e) => { vessel = e.currentTarget.value as Vessel; logCooling(); }}>
          {#each VESSELS as v}<option value={v.id}>{v.label}</option>{/each}
        </select>
      </label>
      <label class="field">
        <span>Target temperature</span>
        <div class="input">
          <input type="number" value={targetTempC} oninput={(e) => { const v = parseFloat(e.currentTarget.value); if (Number.isFinite(v)) { targetTempC = v; logCooling(); } }} />
          <em>{us ? '°F' : '°C'}</em>
        </div>
      </label>
      <label class="field">
        <span>Elevation (optional)</span>
        <div class="input">
          <input type="number" min="0" value={elevationFt} oninput={(e) => { const v = parseFloat(e.currentTarget.value); if (Number.isFinite(v) && v >= 0) { elevationFt = v; logCooling(); } }} />
          <em>ft</em>
        </div>
      </label>
    </div>
    {#if coolMin == null}
      <p>That target is close to room temperature &mdash; indoors, water won’t realistically cool that far on its own. Use ice or the fridge instead.</p>
    {:else if coolMin === 0}
      <p>That target is at or above the boiling point at this elevation &mdash; no cooling needed.</p>
    {:else}
      <p>About <strong>{coolMin} minutes</strong> in a {VESSELS.find((v) => v.id === vessel)?.label.toLowerCase()}.</p>
    {/if}
  </details>
  {/if}

  {#if !locale}<BrewHistory pending={pendingLog} />{/if}
</div>

<style>
  .finder { display: grid; gap: 1.5rem; }
  fieldset.group { border: 0; padding: 0; margin: 0; min-width: 0; }
  legend { font-weight: 700; margin-bottom: 0.5rem; padding: 0; }
  .opts { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .opt {
    font: 600 0.9rem var(--font-sans); min-height: 44px; padding: 0.45rem 0.9rem; border-radius: 999px; text-align: left;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso); cursor: pointer;
    display: inline-flex; flex-direction: column; justify-content: center; max-width: 100%;
  }
  .opt[aria-pressed='true'] { background: var(--espresso); color: var(--oat); border-color: var(--espresso); }
  .opt__hint { font-weight: 400; font-size: 0.78rem; opacity: 0.85; }
  .recipe { display: grid; gap: 1rem; }
  .recipe__top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: end; justify-content: space-between; }
  .field { display: grid; gap: 0.35rem; font-size: 0.85rem; font-weight: 600; color: var(--muted); min-width: 0; }
  .field--method { flex: 1 1 16rem; max-width: 26rem; }
  select, input[type='number'] {
    font: 500 1rem var(--font-sans); color: var(--espresso); background: var(--white); border: 1px solid var(--line);
    border-radius: 8px; padding: 0.6rem 0.7rem; width: 100%;
  }
  .input { display: flex; align-items: center; gap: 0.4rem; }
  .input input { font-size: 1.2rem; font-weight: 650; }
  .input em { font-style: normal; color: var(--muted); white-space: nowrap; }
  .recipe__out { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 0.75rem; margin: 0; }
  .recipe__out div { background: var(--oat); border-radius: 8px; padding: 0.8rem 0.9rem; }
  dt { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  dd { margin: 0.15rem 0 0; font: 650 1.35rem var(--font-serif); color: var(--espresso); font-variant-numeric: tabular-nums; }
  dd.sub { font: 400 0.8rem var(--font-sans); color: var(--muted); }
  .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  .flash__head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  .flash__head h2, .grind h2, .cooling h2 { margin: 0; font-size: 1.2rem; display: inline; }
  .switch { display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 600; cursor: pointer; }
  .slider { width: 100%; accent-color: var(--terracotta); }
  .cooling summary { cursor: pointer; list-style: none; }
  .cooling summary::-webkit-details-marker { display: none; }
  .cooling__inputs { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 0.75rem; margin: 0.75rem 0; }
  .fix { display: grid; gap: 0.9rem; }
  .fix h2 { margin: 0; font-size: 1.2rem; }
  .fix .field { max-width: 26rem; }
  .fix__out { display: grid; gap: 0.5rem; }
  .fix__out p { margin: 0; }
</style>
