<script lang="ts">
  import { onMount } from 'svelte';
  import { ESPRESSO_SYMPTOMS } from '../lib/espresso-symptoms';
  import { track } from '../lib/track';

  let pickedId = $state<string | null>(null);
  const picked = $derived(ESPRESSO_SYMPTOMS.find((s) => s.id === pickedId) ?? null);

  function pick(id: string) {
    pickedId = id;
    track('espresso_troubleshooter_pick', { symptom: id });
    syncUrl();
    // Move focus to the result so keyboard/screen-reader users land on the answer.
    queueMicrotask(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  }

  function reset() {
    pickedId = null;
    track('espresso_troubleshooter_reset');
    history.replaceState(null, '', location.pathname);
  }

  function syncUrl() {
    const p = new URLSearchParams({ symptom: pickedId ?? '' });
    history.replaceState(null, '', pickedId ? `${location.pathname}?${p}` : location.pathname);
  }

  onMount(() => {
    const q = new URLSearchParams(location.search);
    const s = q.get('symptom');
    if (s && ESPRESSO_SYMPTOMS.some((x) => x.id === s)) {
      pickedId = s;
      track('espresso_troubleshooter_prefilled', { symptom: s });
    }
  });
</script>

<div class="picker card">
  {#if !picked}
    <h2 class="picker__title">What's the shot doing?</h2>
    <ul class="picker__list">
      {#each ESPRESSO_SYMPTOMS as s}
        <li>
          <button type="button" class="picker__btn" onclick={() => pick(s.id)}>{s.label}</button>
        </li>
      {/each}
    </ul>
  {:else}
    <div id="result" class="result" class:mechanical={picked.mechanical} aria-live="polite">
      <span class="result__label">{picked.mechanical ? 'Not an extraction problem' : 'Likely cause'}</span>
      <strong class="result__cause">{picked.cause}</strong>
      <p class="result__detail">{picked.detail}</p>
      <p class="result__fix"><strong>Try this:</strong> {picked.fix}</p>
    </div>
    <button type="button" class="btn btn--ghost" onclick={reset}>← Pick a different symptom</button>
  {/if}
</div>

<style>
  .picker {
    display: grid;
    gap: 1rem;
  }
  .picker__title {
    margin: 0;
    font-size: 1.3rem;
  }
  .picker__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.6rem;
  }
  .picker__btn {
    width: 100%;
    text-align: left;
    font: 600 1rem var(--font-sans);
    color: var(--espresso);
    background: var(--white);
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 0.9rem 1rem;
    cursor: pointer;
    min-height: 44px;
  }
  .picker__btn:hover,
  .picker__btn:focus-visible {
    border-color: var(--terracotta);
    background: var(--oat);
  }
  .result {
    border: 2px solid var(--espresso);
    border-radius: 12px;
    padding: 1.1rem 1.2rem;
    display: grid;
    gap: 0.5rem;
  }
  .result.mechanical {
    border-color: var(--terracotta-dark);
  }
  .result__label {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .result__cause {
    font: 650 1.5rem var(--font-serif);
    color: var(--espresso);
  }
  .result__detail {
    margin: 0;
    color: var(--espresso);
  }
  .result__fix {
    margin: 0;
    color: var(--espresso);
  }
  .btn--ghost {
    background: transparent;
    border: 1px solid var(--line);
    color: var(--espresso);
    justify-self: start;
  }
</style>
