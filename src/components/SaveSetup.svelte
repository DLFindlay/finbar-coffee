<script lang="ts">
  /**
   * "Copy link" + "Save" for any tool that keeps its settings in the URL. Saved setups live in this
   * browser only (localStorage key finbar:setups): no account, nothing sent anywhere, no personal
   * data, so no consent is needed. Each tool sees only its own saved setups.
   */
  import { onMount } from 'svelte';
  import { track } from '../lib/track';

  let { tool, label = 'this setup' }: { tool: string; label?: string } = $props();

  interface Saved { tool: string; name: string; url: string; at: number }
  const KEY = 'finbar:setups';
  const MAX = 20;

  let all: Saved[] = $state([]);
  let name = $state('');
  let note = $state('');
  const mine = $derived(all.filter((s) => s.tool === tool));

  onMount(() => {
    try {
      all = JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
      all = [];
    }
  });

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      note = 'Your browser blocked saving. The copied link still works.';
    }
  }

  function flash(msg: string) {
    note = msg;
    setTimeout(() => (note === msg ? (note = '') : null), 2500);
  }

  async function copy() {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      flash('Link copied. Bookmark or share it to come back to these settings.');
    } catch {
      flash(url);
    }
    track('setup_link_copied', { tool });
  }

  function save() {
    const url = location.pathname + location.search;
    const fallback = new Date().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    all = [{ tool, name: name.trim() || `Saved ${fallback}`, url, at: Date.now() }, ...all.filter((s) => !(s.tool === tool && s.url === url))].slice(0, MAX);
    name = '';
    persist();
    flash('Saved in this browser.');
    track('setup_saved', { tool });
  }

  function remove(s: Saved) {
    all = all.filter((x) => x !== s);
    persist();
  }
</script>

<div class="save">
  <div class="save__row">
    <button type="button" class="btn btn--ghost" onclick={copy}>Copy link to {label}</button>
    <label class="save__name">
      <span class="visually-hidden">Name for this saved setup (optional)</span>
      <input bind:value={name} placeholder="Name it (optional)" maxlength="40" />
    </label>
    <button type="button" class="btn btn--ghost" onclick={save}>Save</button>
  </div>
  {#if note}<p class="small muted" role="status">{note}</p>{/if}
  {#if mine.length}
    <details class="save__list">
      <summary>Your saved setups ({mine.length})</summary>
      <ul>
        {#each mine as s (s.at)}
          <li>
            <a href={s.url}>{s.name}</a>
            <button type="button" class="rm" aria-label={`Delete ${s.name}`} onclick={() => remove(s)}>×</button>
          </li>
        {/each}
      </ul>
      <p class="small muted">Saved in this browser only.</p>
    </details>
  {/if}
</div>

<style>
  .save { margin: 1rem 0; }
  .save__row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
  .save__name { flex: 1 1 9rem; min-width: 0; }
  .save__name input { width: 100%; min-height: 44px; }
  .btn--ghost {
    min-height: 44px; background: transparent; color: var(--espresso); border: 1px solid var(--espresso);
  }
  .save__list summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 600; }
  .save__list ul { list-style: none; padding: 0; margin: 0; }
  .save__list li { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; border-bottom: 1px solid var(--line); }
  .save__list li a { padding: 0.6rem 0; flex: 1; min-height: 44px; display: flex; align-items: center; }
  .rm { min-width: 44px; min-height: 44px; border: 0; background: transparent; font-size: 1.3rem; cursor: pointer; color: var(--muted); }
</style>
