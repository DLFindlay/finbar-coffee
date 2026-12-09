<script lang="ts">
  import { onMount } from 'svelte';
  import { BUDGETS, RECIPIENTS, matchGrinders, nonGrinderGiftsFor, type Budget, type Recipient, type GiftGrinder } from '../lib/gift-finder';
  import { track } from '../lib/track';

  let { grinders, liveIds = [] }: { grinders: (GiftGrinder & { name: string })[]; liveIds?: string[] } = $props();
  const pageOf = (id: string) => (liveIds.includes(id) ? `/grinders/${id}/` : `/grinders/#${id}`);

  let budget = $state<Budget | null>(null);
  let recipient = $state<Recipient | null>(null);

  const grinderMatches = $derived(budget && recipient ? matchGrinders(grinders, budget, recipient) : []);
  const nonGrinderMatches = $derived(budget ? nonGrinderGiftsFor(budget) : []);

  function syncUrl() {
    const p = new URLSearchParams();
    if (budget) p.set('budget', budget);
    if (recipient) p.set('for', recipient);
    history.replaceState(null, '', p.toString() ? `${location.pathname}?${p}` : location.pathname);
  }

  function pickBudget(b: Budget) {
    budget = b;
    track('gift_finder_budget', { budget: b });
    syncUrl();
  }
  function pickRecipient(r: Recipient) {
    recipient = r;
    track('gift_finder_recipient', { recipient: r });
    syncUrl();
  }
  function reset() {
    budget = null;
    recipient = null;
    track('gift_finder_reset');
    history.replaceState(null, '', location.pathname);
  }

  onMount(() => {
    const q = new URLSearchParams(location.search);
    const b = q.get('budget');
    if (b && BUDGETS.some((x) => x.id === b)) budget = b as Budget;
    const r = q.get('for');
    if (r && RECIPIENTS.some((x) => x.id === r)) recipient = r as Recipient;
    if (q.size) track('gift_finder_prefilled', { budget, recipient });
  });
</script>

<div class="finder card">
  <fieldset>
    <legend>1. Budget</legend>
    <div class="opts">
      {#each BUDGETS as b}
        <button type="button" class="opt" aria-pressed={budget === b.id} onclick={() => pickBudget(b.id)}>{b.label}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>2. Who's it for?</legend>
    <div class="opts">
      {#each RECIPIENTS as r}
        <button type="button" class="opt" aria-pressed={recipient === r.id} onclick={() => pickRecipient(r.id)}>
          {r.label}<span class="opt__hint">{r.hint}</span>
        </button>
      {/each}
    </div>
  </fieldset>
</div>

<section class="results" aria-live="polite" aria-labelledby="gift-results-h">
  <h2 id="gift-results-h">Gift ideas</h2>
  {#if !budget || !recipient}
    <p class="muted">Pick a budget and who it's for to see ideas.</p>
  {:else}
    {#if grinderMatches.length}
      <h3 class="results__sub">Grinders in this range</h3>
      <ol class="matches">
        {#each grinderMatches as g}
          <li class="match card">
            <h4><a href={pageOf(g.id)}>{g.name}</a></h4>
            <p class="match__price">${g.price_usd.toLocaleString('en-US')}</p>
            <p class="small muted">{g.category.replace('-', ' ')}{g.best_for.length ? ` · ${g.best_for.slice(0, 2).join(', ')}` : ''}</p>
          </li>
        {/each}
      </ol>
      <p class="small"><a href="/grinders/">Compare every grinder in our dataset</a></p>
    {:else}
      <p class="muted">No grinder in our dataset fits that budget exactly; see the non-grinder ideas below, or try a higher budget.</p>
    {/if}

    {#if nonGrinderMatches.length}
      <h3 class="results__sub">Not a grinder</h3>
      <ul class="gifts">
        {#each nonGrinderMatches as g}
          <li>
            <strong>{g.name}</strong>
            <p class="small muted">{g.note}</p>
          </li>
        {/each}
      </ul>
    {/if}

    <button type="button" class="btn btn--ghost" onclick={reset}>← Start over</button>
  {/if}
</section>

<style>
  .finder { display: grid; gap: 1.25rem; }
  fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
  legend { font-weight: 700; margin-bottom: 0.5rem; padding: 0; }
  .opts { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .opt {
    font: 600 0.9rem var(--font-sans); min-height: 44px; padding: 0.45rem 0.9rem; border-radius: 999px; text-align: left;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso); cursor: pointer;
    display: inline-flex; flex-direction: column; justify-content: center; max-width: 100%;
  }
  .opt[aria-pressed='true'] { background: var(--espresso); color: var(--oat); border-color: var(--espresso); }
  .opt__hint { font-weight: 400; font-size: 0.78rem; opacity: 0.85; }
  .results { margin-top: 2rem; }
  .results__sub { font-size: 1.05rem; margin: 1.5rem 0 0.75rem; }
  .matches { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); }
  .match h4 { margin: 0 0 0.3rem; font-size: 1.05rem; }
  .match h4 a { color: var(--espresso); }
  .match__price { margin: 0; font: 650 1.2rem var(--font-serif); color: var(--terracotta-dark); }
  .gifts { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; }
  .gifts li { background: var(--oat); border-radius: 8px; padding: 0.75rem 0.9rem; }
  .gifts strong { color: var(--espresso); }
  .btn--ghost { background: transparent; border: 1px solid var(--line); color: var(--espresso); margin-top: 1.25rem; }
</style>
