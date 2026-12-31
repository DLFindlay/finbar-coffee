<script lang="ts">
  /**
   * Local brew log: rate and note a brew, kept in this browser only (localStorage key
   * finbar:brewhistory). No account, nothing sent anywhere \u2014 same privacy stance as SaveSetup.
   */
  import { onMount } from 'svelte';
  import { track } from '../lib/track';

  interface Entry {
    at: number;
    flavor: string;
    taste: string;
    method: string;
    doseG: number;
    waterG: number;
    rating?: number;
    note?: string;
  }
  const KEY = 'finbar:brewhistory';
  const MAX = 30;

  let { pending }: { pending: Omit<Entry, 'at' | 'rating' | 'note'> | null } = $props();

  let entries: Entry[] = $state([]);
  let rating = $state(0);
  let note = $state('');
  let flash = $state('');

  onMount(() => {
    try {
      entries = JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
      entries = [];
    }
  });

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      flash = 'Your browser blocked saving this log entry.';
    }
  }

  function log() {
    if (!pending) return;
    entries = [{ ...pending, at: Date.now(), rating: rating || undefined, note: note.trim() || undefined }, ...entries].slice(0, MAX);
    persist();
    flash = 'Logged in this browser.';
    track('brew_history_log', { method: pending.method, flavor: pending.flavor, taste: pending.taste, rating });
    rating = 0;
    note = '';
    setTimeout(() => (flash = ''), 2500);
  }

  function remove(e: Entry) {
    entries = entries.filter((x) => x !== e);
    persist();
  }

  const fmt = (ts: number) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
</script>

<div class="history">
  {#if pending}
    <div class="log card">
      <p class="log__q">How did it turn out?</p>
      <div class="stars" role="radiogroup" aria-label="Rating out of 5">
        {#each [1, 2, 3, 4, 5] as n}
          <button type="button" class="star" aria-pressed={rating >= n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onclick={() => (rating = rating === n ? 0 : n)}>
            {rating >= n ? '\u2605' : '\u2606'}
          </button>
        {/each}
      </div>
      <label class="log__note">
        <span class="visually-hidden">Note (optional)</span>
        <input bind:value={note} placeholder="Note, e.g. “finer next time” (optional)" maxlength="80" />
      </label>
      <button type="button" class="btn btn--ghost" onclick={log}>Log this brew</button>
      {#if flash}<span class="small muted" role="status">{flash}</span>{/if}
    </div>
  {/if}
  {#if entries.length}
    <details class="history__list">
      <summary>Your brew history ({entries.length})</summary>
      <ul>
        {#each entries as e (e.at)}
          <li>
            <div>
              <strong>{fmt(e.at)}</strong> · {e.flavor}, {e.taste} · {e.method} · {e.doseG} g : {e.waterG} g
              {#if e.rating}<span class="stars-inline">{'\u2605'.repeat(e.rating)}</span>{/if}
              {#if e.note}<p class="small muted">{e.note}</p>{/if}
            </div>
            <button type="button" class="rm" aria-label="Delete this entry" onclick={() => remove(e)}>×</button>
          </li>
        {/each}
      </ul>
      <p class="small muted">Saved in this browser only.</p>
    </details>
  {/if}
</div>

<style>
  .history { margin: 1rem 0; display: grid; gap: 0.75rem; }
  .log { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
  .log__q { margin: 0; font-weight: 600; flex: none; }
  .stars { display: flex; }
  .star { font-size: 1.4rem; line-height: 1; min-width: 36px; min-height: 36px; background: transparent; border: 0; cursor: pointer; color: var(--terracotta); }
  .log__note { flex: 1 1 10rem; min-width: 0; }
  .log__note input { width: 100%; min-height: 44px; }
  .btn--ghost { min-height: 44px; background: transparent; color: var(--espresso); border: 1px solid var(--espresso); }
  .history__list summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 600; }
  .history__list ul { list-style: none; padding: 0; margin: 0; }
  .history__list li { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; padding: 0.6rem 0; border-bottom: 1px solid var(--line); }
  .stars-inline { color: var(--terracotta); }
  .rm { min-width: 44px; min-height: 44px; border: 0; background: transparent; font-size: 1.3rem; cursor: pointer; color: var(--muted); flex: none; }
</style>
