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
  import { BREW_METHODS, METHOD_BY_ID } from '../lib/brew-methods';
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
    type FlavorGroupId,
    type Taste,
    type Vessel,
  } from '../lib/flavor-brew';
  import { SYMPTOMS, fixFor, clicksFor, type Symptom } from '../lib/brew-troubleshoot';
  import type { Grinder } from '../lib/grinder-schema';
  import { readParams, writeParams, num as numParam } from '../lib/url-state';
  import { track, debounce } from '../lib/track';

  let { grinders = [], recipeLinks = {} }: { grinders: Grinder[]; recipeLinks?: Record<string, { path: string; label: string }> } = $props();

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
  const flavor = $derived(FLAVOR_GROUPS.find((g) => g.id === flavorId) ?? FLAVOR_GROUPS[0]);
  const rec = $derived(recommend(flavorId, taste, methodId, doseG));
  const method = $derived(rec.method);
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
    <legend>1. What flavor are you going for?</legend>
    <div class="opts">
      {#each FLAVOR_GROUPS as g}
        <button type="button" class="opt" aria-pressed={flavorId === g.id} onclick={() => selectFlavor(g.id)}>
          {g.label}
          <span class="opt__hint">{g.notes.slice(0, 2).join(', ')}&hellip;</span>
        </button>
      {/each}
    </div>
  </fieldset>

  <fieldset class="group">
    <legend>2. How do you like it?</legend>
    <div class="opts">
      {#each TASTES as t}
        <button type="button" class="opt" aria-pressed={taste === t.id} onclick={() => selectTaste(t.id)}>
          {t.label}
          <span class="opt__hint">{t.hint}</span>
        </button>
      {/each}
    </div>
  </fieldset>

  <div class="recipe card">
    <div class="recipe__top">
      <label class="field field--method">
        <span>Brew method</span>
        <select value={methodId} onchange={(e) => selectMethod(e.currentTarget.value)}>
          {#each BREW_METHODS as m}
            <option value={m.id}>{flavor.methods[0] === m.id ? `${m.name} (recommended for this flavor)` : flavor.methods.includes(m.id) ? `${m.name} (also suits this flavor)` : m.name}</option>
          {/each}
        </select>
      </label>
      <label class="field">
        <span>Coffee</span>
        <div class="input">
          <input type="number" inputmode="decimal" min="0" step={us ? 0.05 : 0.5} value={doseDisplay} oninput={onDose} />
          <em>{us ? 'oz' : 'g'}</em>
        </div>
      </label>
      <UnitToggle source="flavor_brew_finder" />
    </div>

    {#if !rec.wellSuited}
      <p class="small muted">
        {method.name} isn’t one of our picks for {flavor.label.toLowerCase()}, but the numbers below still follow its own
        published ranges. Our picks for this flavor: {flavor.methods.map((m) => METHOD_BY_ID[m].name.split(' (')[0]).join(', ')}.
      </p>
    {/if}

    <dl class="recipe__out" aria-live="polite">
      <div>
        <dt>Coffee</dt>
        <dd>{weight(rec.doseG, $units)}</dd>
      </div>
      <div>
        <dt>Water</dt>
        <dd>{volume(rec.waterG, $units)}</dd>
        <dd class="sub">Ratio 1:{rec.ratio}</dd>
      </div>
      <div>
        <dt>Temperature</dt>
        <dd>{rec.tempF ? fmtTemp(rec.tempF, $units) : 'Room temp or cold'}</dd>
      </div>
      <div>
        <dt>Grind</dt>
        <dd>&asymp; {rec.microns} &micro;m</dd>
        <dd class="sub">{method.grindLabel} &middot; <a href={`/grind-size-chart/#${method.id}`}>chart</a></dd>
      </div>
    </dl>
    <p class="small muted">
      Bright pulls toward this method’s own hotter, leaner, coarser end for more clarity; sweet pulls toward its cooler,
      stronger, finer end for more body. These are reasoned starting points from the method’s published ranges, not a
      lab measurement. Adjust by taste.
    </p>
    {#if knownRecipe}
      <p class="small muted">
        Prefer a proven technique over a calculated one? Try <a href={knownRecipe.path} onclick={() => track('flavor_brew_recipe_link_click', { method: methodId, to: knownRecipe.path })}>{knownRecipe.label}</a>, timed
        step by step from the creator’s own video or page.
      </p>
    {/if}

    <div class="actions">
      <button type="button" class="btn" onclick={sync}>Copy link to this recipe</button>
    </div>
    <SaveSetup tool="brew-recipe-finder" label="this recipe" />
  </div>

  <section class="timer-wrap">
    {#if isCold && cold}
      <div class="card">
        <h2>Ready at</h2>
        <p>
          Steep about <strong>{cold.hours} hours</strong>, which puts it ready around
          <strong>{cold.at.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</strong>.
        </p>
        <p class="small muted">Steep at room temperature or in the fridge; a shorter steep reads brighter and clearer, a longer one fuller and sweeter.</p>
      </div>
    {:else}
      <RecipeTimer steps={steps} recipe={`your ${flavor.label.toLowerCase()} ${method.name.toLowerCase()}`} />
    {/if}
  </section>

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

  {#if grinders.length > 0}
    <section class="grind card">
      <h2>Your grinder</h2>
      <label class="field">
        <span>Grinder</span>
        <select value={grinderId} onchange={(e) => selectGrinder(e.currentTarget.value)}>
          {#each grinders as g}<option value={g.id}>{g.brand ? `${g.brand} ${g.model}` : g.model}</option>{/each}
        </select>
      </label>
      {#if grindSel}
        {#if grindSel.range}
          <p>
            Start around <strong>{whereInRange(grindSel.position ?? 50)}</strong> of its {grindSel.band} range
            ({grindSel.range.min}&ndash;{grindSel.range.max} &micro;m){#if grindSel.clicksFromFine != null}, about
            <strong>{grindSel.clicksFromFine} clicks</strong> up from its finest setting in that range{/if}.
            {#if !grindSel.inRange}This target sits outside what that range covers; we’ve rounded to its nearest end.{/if}
          </p>
        {:else}
          <p class="small muted">This grinder doesn’t publish a {method.band} range, so we can’t place a setting for {method.name.toLowerCase()}.</p>
        {/if}
      {/if}
      <p class="small"><a href="/grind-size-chart/">Full grind size chart and grinder-to-grinder converter</a></p>
    </section>
  {/if}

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

  <BrewHistory pending={pendingLog} />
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
