<script lang="ts">
  /**
   * Brew timer for a recipe page. It only uses the clock times the creator published (step.at, e.g.
   * "0:45" or "0:45–1:15"); steps without a time ("Then", "Next") are shown as "when ready" and never
   * get an invented time. Keeps the screen awake while running where the browser allows it.
   */
  import { onDestroy } from 'svelte';
  import { track } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { RECIPE_TIMER_STRINGS } from '../lib/i18n-strings';

  let { steps, recipe, locale = undefined }: { steps: { at?: string; text: string }[]; recipe: string; locale?: Locale } = $props();
  const t = $derived(locale ? RECIPE_TIMER_STRINGS[locale] : undefined);

  const toSec = (t: string) => {
    const m = t.match(/(\d+):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  // "Before" steps happen before the clock starts; everything else keeps its published time, if any.
  const timeline = steps
    .filter((s) => s.at !== 'Before')
    .map((s) => ({ ...s, start: s.at ? toSec(s.at) : null }));

  let elapsed = $state(0);
  let running = $state(false);
  let started = $state(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  let t0 = 0;
  let lock: { release: () => Promise<void> } | null = null;

  /** Index of the latest step whose time has come; untimed steps follow the step before them. */
  const current = $derived.by(() => {
    let idx = 0;
    timeline.forEach((s, i) => {
      if (s.start != null && s.start <= elapsed) idx = i;
    });
    return idx;
  });
  const next = $derived(timeline.slice(current + 1).find((s) => s.start != null));
  const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

  async function start() {
    running = true;
    if (!started) track('recipe_timer_start', { recipe });
    started = true;
    t0 = Date.now() - elapsed * 1000;
    timer = setInterval(() => (elapsed = (Date.now() - t0) / 1000), 250);
    try {
      lock = await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof lock> } }).wakeLock?.request('screen') ?? null;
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
  }
  onDestroy(pause);

  let lastCue = -1;
  $effect(() => {
    if (running && current !== lastCue) {
      if (lastCue !== -1) navigator.vibrate?.(150);
      lastCue = current;
    }
  });
</script>

<section class="timer card" aria-labelledby="timer-h">
  <div class="timer__head">
    <h2 id="timer-h">{t?.heading ?? 'Brew along'}</h2>
    <p class="timer__clock" aria-live="off">{fmt(elapsed)}</p>
  </div>
  <div class="timer__btns">
    {#if running}
      <button type="button" class="btn" onclick={pause}>{t?.pause ?? 'Pause'}</button>
    {:else}
      <button type="button" class="btn" onclick={start}>{started ? (t?.resume ?? 'Resume') : (t?.startBrewing ?? 'Start brewing')}</button>
    {/if}
    {#if started}<button type="button" class="btn btn--ghost" onclick={reset}>{t?.reset ?? 'Reset'}</button>{/if}
  </div>
  {#if started}
    <p class="timer__now" aria-live="polite"><strong>{t?.now ?? 'Now:'}</strong> {timeline[current].text}</p>
    {#if next?.start != null}
      <p class="small muted">{t ? t.nextAt(next.at ?? '', fmt(Math.max(0, next.start - elapsed))) : `Next at ${next.at}, in ${fmt(Math.max(0, next.start - elapsed))}`}: {next.text}</p>
    {:else if current < timeline.length - 1}
      <p class="small muted">{t ? t.thenWhenReady(timeline[current + 1].text) : `Then, when ready: ${timeline[current + 1].text}`}</p>
    {/if}
  {:else}
    <p class="small muted">
      {t ? t.introNote(recipe) : `Start the timer as you begin the first pour. It follows ${recipe}’s own timings and keeps your screen on while it runs.`}
    </p>
  {/if}
</section>

<style>
  .timer { margin: 1.5rem 0; }
  .timer__head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
  .timer__head h2 { margin: 0; font-size: 1.2rem; }
  .timer__clock { margin: 0; font: 700 2rem var(--font-sans); font-variant-numeric: tabular-nums; color: var(--espresso); }
  .timer__btns { display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 0.75rem 0; }
  .timer__btns .btn { min-height: 44px; }
  .btn--ghost { background: transparent; color: var(--espresso); border: 1px solid var(--espresso); }
  .timer__now { font-size: 1.05rem; }
</style>
