<script lang="ts">
  /**
   * Standalone brew timer. Presets are the named recipes that are live on this build, each step and
   * time copied from the recipe data (which comes from the creator's own source). Steps without a
   * published time stay "when ready" and never get an invented time. "Your own steps" is a plain
   * timer the reader fills in; those steps stay in this browser (localStorage) and nowhere else.
   */
  import { onDestroy, onMount } from 'svelte';
  import { track } from '../lib/track';

  type Step = { at?: string; text: string };
  type Preset = {
    slug: string;
    name: string;
    creator: string;
    brewer: string;
    path: string;
    doseG: number;
    waterG: number;
    temp: string;
    grind: string;
    sourceTitle: string;
    sourceUrl: string;
    sourceKind: 'Article' | 'Video';
    steps: Step[];
  };

  let { presets }: { presets: Preset[] } = $props();

  const CUSTOM = 'custom';
  const STORE = 'finbar:brew-timer:steps';

  // svelte-ignore state_referenced_locally
  let choice = $state(presets[0]?.slug ?? CUSTOM);
  let custom = $state<{ time: string; text: string }[]>([]);

  const preset = $derived(presets.find((p) => p.slug === choice));

  const toSec = (t?: string) => {
    const m = t?.match(/(\d+):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

  /** Steps the clock runs through. "Before" steps are shown separately, as prep. */
  const before = $derived(preset ? preset.steps.filter((s) => s.at === 'Before') : []);
  const timeline = $derived.by(() => {
    if (preset) return preset.steps.filter((s) => s.at !== 'Before').map((s) => ({ ...s, start: toSec(s.at) }));
    return custom
      .map((c) => ({ at: c.time.trim(), text: c.text.trim(), start: toSec(c.time) }))
      .filter((c) => c.text && c.start != null)
      .sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  });

  let elapsed = $state(0);
  let running = $state(false);
  let started = $state(false);
  let sound = $state(true);
  let timer: ReturnType<typeof setInterval> | undefined;
  let t0 = 0;
  let lock: { release: () => Promise<void> } | null = null;
  let audio: AudioContext | null = null;

  /** Latest step whose published time has come. Untimed steps are listed but never cued. */
  const current = $derived.by(() => {
    let idx = -1;
    timeline.forEach((s, i) => {
      if (s.start != null && s.start <= elapsed) idx = i;
    });
    return idx;
  });
  const next = $derived(timeline.slice(current + 1).find((s) => s.start != null));

  function beep() {
    if (!sound || !audio) return;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.2, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.25);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.25);
  }

  async function start() {
    running = true;
    if (!started) track('brew_timer_start', { recipe: choice, steps: timeline.length });
    started = true;
    // Created on the tap, so browsers allow the sound.
    try {
      audio ??= new AudioContext();
      await audio.resume();
    } catch {
      audio = null;
    }
    t0 = Date.now() - elapsed * 1000;
    timer = setInterval(() => (elapsed = (Date.now() - t0) / 1000), 200);
    try {
      lock =
        (await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof lock> } }).wakeLock?.request('screen')) ?? null;
    } catch {
      lock = null;
    }
  }
  function pause() {
    running = false;
    clearInterval(timer);
    lock?.release().catch(() => {});
    lock = null;
  }
  function reset() {
    pause();
    elapsed = 0;
    started = false;
    lastCue = -1;
  }
  onDestroy(pause);

  let lastCue = -1;
  $effect(() => {
    if (running && current !== lastCue) {
      if (current >= 0) {
        navigator.vibrate?.(150);
        beep();
      }
      lastCue = current;
    }
  });

  function pick(slug: string) {
    reset();
    choice = slug;
    const url = new URL(location.href);
    if (slug === CUSTOM) url.searchParams.delete('recipe');
    else url.searchParams.set('recipe', slug);
    history.replaceState(null, '', url);
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(custom));
    } catch {
      /* private mode: keep them for this visit only */
    }
  }
  function addStep() {
    const last = timeline.at(-1)?.start ?? -30;
    custom = [...custom, { time: fmt(last + 30), text: '' }];
    save();
  }
  function removeStep(i: number) {
    custom = custom.filter((_, j) => j !== i);
    save();
  }

  onMount(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? '[]');
      if (Array.isArray(saved)) custom = saved.filter((s) => typeof s?.time === 'string' && typeof s?.text === 'string').slice(0, 30);
    } catch {
      /* ignore a bad saved value */
    }
    const want = new URLSearchParams(location.search).get('recipe');
    if (want === CUSTOM || presets.some((p) => p.slug === want)) choice = want as string;
  });
</script>

<div class="bt card">
  <label class="bt__pick">
    <span>Recipe</span>
    <select value={choice} onchange={(e) => pick(e.currentTarget.value)}>
      {#each presets as p}<option value={p.slug}>{p.name} ({p.brewer})</option>{/each}
      <option value={CUSTOM}>Your own steps</option>
    </select>
  </label>

  {#if preset}
    <p class="bt__spec">
      {preset.doseG} g coffee · {preset.waterG} g water · {preset.temp} · {preset.grind}
    </p>
    <p class="small muted bt__src">Times from {preset.creator}’s own {preset.sourceTitle}.</p>
    <p class="small bt__links">
      <a href={preset.sourceUrl} rel="noopener">{preset.sourceKind === 'Video' ? 'Watch the original' : 'Read the original'}</a>
      <a href={preset.path}>Full recipe and notes</a>
    </p>
    {#if before.length}
      <details class="bt__before">
        <summary>Before you start ({before.length} {before.length === 1 ? 'step' : 'steps'})</summary>
        <ul>{#each before as s}<li>{s.text}</li>{/each}</ul>
      </details>
    {/if}
  {:else}
    <p class="small muted">
      Add a time and a note for each step, such as 0:00 “pour 50 g”. Your steps stay in this browser. With no steps it
      runs as a plain stopwatch.
    </p>
    <ol class="bt__edit">
      {#each custom as c, i}
        <li>
          <input
            class="bt__time"
            aria-label={`Step ${i + 1} time, minutes and seconds`}
            inputmode="numeric"
            placeholder="0:00"
            bind:value={c.time}
            oninput={save}
          />
          <input class="bt__text" aria-label={`Step ${i + 1} note`} placeholder="What to do" bind:value={c.text} oninput={save} />
          <button type="button" class="btn btn--ghost" aria-label={`Remove step ${i + 1}`} onclick={() => removeStep(i)}>✕</button>
        </li>
      {/each}
    </ol>
    {#if custom.length < 30}<button type="button" class="btn btn--ghost" onclick={addStep}>Add a step</button>{/if}
  {/if}

  <div class="bt__clockrow">
    <p class="bt__clock" aria-live="off">{fmt(elapsed)}</p>
    <div class="bt__btns">
      {#if running}
        <button type="button" class="btn" onclick={pause}>Pause</button>
      {:else}
        <button type="button" class="btn" onclick={start}>{started ? 'Resume' : 'Start'}</button>
      {/if}
      {#if started}<button type="button" class="btn btn--ghost" onclick={reset}>Reset</button>{/if}
    </div>
  </div>
  <label class="bt__sound"><input type="checkbox" bind:checked={sound} /> Beep at each step</label>

  {#if started && current >= 0}
    <p class="bt__now" aria-live="polite"><strong>Now:</strong> {timeline[current].text}</p>
  {/if}
  {#if started && next?.start != null}
    <p class="small muted">Next at {next.at}, in {fmt(Math.max(0, next.start - elapsed))}</p>
  {/if}

  {#if timeline.length}
    <ol class="bt__steps">
      {#each timeline as s, i}
        <li class:done={started && i < current} class:now={started && i === current}>
          <span class="bt__at">{s.start != null ? s.at : 'When ready'}</span>
          <span>{s.text}</span>
        </li>
      {/each}
    </ol>
  {/if}
</div>

<style>
  .bt { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; }
  .bt__pick select { width: 100%; }
  .bt__links { display: flex; flex-wrap: wrap; gap: 0 1rem; margin: 0; }
  .bt__links a { display: inline-flex; align-items: center; min-height: 44px; }
  .bt__pick { display: grid; gap: 0.25rem; font-weight: 600; }
  .bt__pick select, .bt__edit input { min-height: 44px; font: inherit; padding: 0 0.5rem; border: 1px solid var(--line, #ccc); border-radius: 6px; background: var(--bg, #fff); max-width: 100%; }
  .bt__spec, .bt__src { margin: 0; }
  .bt__spec { font-weight: 600; }
  .bt__before summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; }
  .bt__edit { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
  .bt__edit li { display: grid; grid-template-columns: 4.5rem 1fr auto; gap: 0.5rem; }
  .bt__edit input { min-width: 0; }
  .bt__clockrow { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
  .bt__clock { margin: 0; font: 700 2.75rem var(--font-sans); font-variant-numeric: tabular-nums; color: var(--espresso); }
  .bt__btns { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .btn { min-height: 44px; min-width: 44px; }
  .btn--ghost { background: transparent; color: var(--espresso); border: 1px solid var(--espresso); }
  .bt__sound { display: flex; align-items: center; gap: 0.5rem; min-height: 44px; }
  .bt__sound input { width: 1.25rem; height: 1.25rem; }
  .bt__now { font-size: 1.1rem; margin: 0; }
  .bt__steps { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.25rem; }
  .bt__steps li { display: grid; grid-template-columns: 6.5rem 1fr; gap: 0.5rem; padding: 0.5rem; border-radius: 6px; }
  .bt__steps li.now { background: var(--cream, #f5efe6); font-weight: 600; }
  .bt__steps li.done { opacity: 0.55; }
  .bt__at { font-variant-numeric: tabular-nums; color: var(--muted); }
  @media (max-width: 400px) {
    .bt__steps li { grid-template-columns: 1fr; gap: 0; }
    .bt__edit li { grid-template-columns: 1fr auto; grid-template-areas: 'time del' 'text text'; padding-bottom: 0.5rem; border-bottom: 1px solid var(--line, #ddd); }
    .bt__time { grid-area: time; }
    .bt__text { grid-area: text; }
    .bt__edit .btn { grid-area: del; }
  }
</style>
