<script lang="ts">
  /**
   * Grinder-matcher quiz. Four questions, results update as you answer (no submit step, no spinner).
   * Answers live in the URL so a result can be bookmarked, shared or emailed. Scoring is in
   * src/lib/grinder-match.ts and is unit-tested against the real dataset.
   */
  import { onMount } from 'svelte';
  import EmailCapture from './EmailCapture.svelte';
  import SaveSetup from './SaveSetup.svelte';
  import { track } from '../lib/track';
  import {
    METHODS,
    BUDGETS,
    KINDS,
    PRIORITIES,
    matchGrinders,
    answersToQuery,
    answersFromQuery,
    type Answers,
    type MatchGrinder,
    type Method,
  } from '../lib/grinder-match';

  let { grinders, formId = '' }: { grinders: (MatchGrinder & { name: string })[]; formId?: string } = $props();

  let a: Answers = $state({ methods: [], budget: '100-250', kind: 'either', priority: 'value' });
  let ready = $state(false);

  onMount(() => {
    const saved = answersFromQuery(location.search);
    if (saved) a = saved;
    ready = true;
  });

  const results = $derived(matchGrinders(grinders, a));
  const query = $derived(answersToQuery(a));
  const shareUrl = $derived(typeof location === 'undefined' ? '' : `${location.origin}${location.pathname}?${query}`);

  $effect(() => {
    if (!ready || !a.methods.length) return;
    history.replaceState(null, '', `${location.pathname}?${query}`);
  });

  let logged = '';
  $effect(() => {
    if (!ready || !results.length || logged === query) return;
    logged = query;
    track('grinder_quiz_result', { methods: a.methods.join(','), budget: a.budget, kind: a.kind, priority: a.priority, top: results[0].grinder.id });
  });

  function toggle(m: Method) {
    a.methods = a.methods.includes(m) ? a.methods.filter((x) => x !== m) : [...a.methods, m];
  }
  const nameOf = (g: MatchGrinder) => grinders.find((x) => x.id === g.id)?.name ?? g.model;
</script>

<div class="quiz card">
  <fieldset>
    <legend>1. What do you brew? <span class="muted">(pick all that apply)</span></legend>
    <div class="opts">
      {#each METHODS as m}
        <button type="button" class="opt" aria-pressed={a.methods.includes(m.id)} onclick={() => toggle(m.id)}>{m.label}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>2. Budget for the grinder</legend>
    <div class="opts">
      {#each BUDGETS as b}
        <button type="button" class="opt" aria-pressed={a.budget === b.id} onclick={() => (a.budget = b.id)}>{b.label}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>3. Hand or electric?</legend>
    <div class="opts">
      {#each KINDS as k}
        <button type="button" class="opt" aria-pressed={a.kind === k.id} onclick={() => (a.kind = k.id)}>{k.label}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>4. What matters most?</legend>
    <div class="opts">
      {#each PRIORITIES as p}
        <button type="button" class="opt" aria-pressed={a.priority === p.id} onclick={() => (a.priority = p.id)}>
          {p.label}<span class="opt__hint">{p.hint}</span>
        </button>
      {/each}
    </div>
  </fieldset>
</div>

<section class="results" aria-live="polite" aria-labelledby="quiz-results-h">
  <h2 id="quiz-results-h">Your matches</h2>
  {#if !a.methods.length}
    <p class="muted">Pick at least one brew method to see matches.</p>
  {:else if !results.length}
    <p>
      Nothing in our dataset fits all four answers. Try a higher budget or “Either” for hand or electric. Espresso
      rules out grinders that don’t publish an espresso range.
    </p>
  {:else}
    <ol class="matches">
      {#each results as r, i}
        <li class="match card">
          <p class="match__rank">{i === 0 ? 'Best match' : `Also consider`}</p>
          <h3><a href={`/grinders/#${r.grinder.id}`}>{nameOf(r.grinder)}</a></h3>
          <ul>
            {#each r.reasons as reason}<li>{reason}</li>{/each}
          </ul>
          <p class="small"><a href={`/grinders/#${r.grinder.id}`}>Compare its specs with others</a></p>
        </li>
      {/each}
    </ol>
    <SaveSetup tool="grinder-quiz" label="this result" />
    <EmailCapture
      {formId}
      list="quiz-result"
      source="grinder-quiz"
      resultUrl={shareUrl}
      heading="Email me this result"
      blurb="We’ll send a link back to these matches, so you can check prices when you’re ready."
    />
  {/if}
</section>

<style>
  .quiz { display: grid; gap: 1.25rem; }
  fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
  legend { font-weight: 700; margin-bottom: 0.5rem; padding: 0; }
  legend .muted { font-weight: 400; }
  .opts { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .opt {
    font: 600 0.9rem var(--font-sans); min-height: 44px; padding: 0.45rem 0.9rem; border-radius: 999px; text-align: left;
    border: 1px solid var(--line); background: var(--white); color: var(--espresso); cursor: pointer;
    display: inline-flex; flex-direction: column; justify-content: center; max-width: 100%;
  }
  .opt[aria-pressed='true'] { background: var(--espresso); color: var(--oat); border-color: var(--espresso); }
  .opt__hint { font-weight: 400; font-size: 0.78rem; opacity: 0.85; }
  .results { margin-top: 2rem; }
  .matches { list-style: none; padding: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); }
  .match h3 { margin: 0 0 0.5rem; font-size: 1.2rem; }
  .match h3 a { color: var(--espresso); }
  .match ul { padding-left: 1.1rem; margin: 0 0 0.5rem; }
  .match__rank { margin: 0 0 0.25rem; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--terracotta); }
</style>
