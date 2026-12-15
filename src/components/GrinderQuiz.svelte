<script lang="ts">
  /**
   * Grinder-matcher quiz. Four questions, results update as you answer (no submit step, no spinner).
   * Answers live in the URL so a result can be bookmarked or shared. No email is asked for. Scoring is in
   * src/lib/grinder-match.ts and is unit-tested against the real dataset.
   */
  import { onMount } from 'svelte';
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
  import type { Locale } from '../lib/i18n';
  import { GRINDER_QUIZ_STRINGS } from '../lib/i18n-strings';
  import { METHOD_I18N, BUDGET_MATCH_I18N, KIND_I18N, PRIORITY_I18N } from '../lib/i18n-grinder-match';

  let { grinders, liveIds = [], locale }: { grinders: (MatchGrinder & { name: string })[]; liveIds?: string[]; locale?: Locale } = $props();
  /** A grinder's own page once it's live (lib/pages.ts staging), else its row on the comparison table. */
  const pageOf = (id: string) => (liveIds.includes(id) ? `/grinders/${id}/` : `/grinders/#${id}`);
  const t = $derived(locale ? GRINDER_QUIZ_STRINGS[locale] : undefined);
  const methodLabel = (m: { id: Method; label: string }) => (locale ? METHOD_I18N[locale][m.id].label : m.label);
  const budgetLabel = (b: { id: Answers['budget']; label: string }) => (locale ? BUDGET_MATCH_I18N[locale][b.id] : b.label);
  const kindLabel = (k: { id: Answers['kind']; label: string }) => (locale ? KIND_I18N[locale][k.id] : k.label);
  const priorityText = (p: { id: Answers['priority']; label: string; hint: string }) =>
    locale ? PRIORITY_I18N[locale][p.id] : { label: p.label, hint: p.hint };

  let a: Answers = $state({ methods: [], budget: '100-250', kind: 'either', priority: 'value' });
  let ready = $state(false);

  onMount(() => {
    const saved = answersFromQuery(location.search);
    if (saved) a = saved;
    ready = true;
  });

  const results = $derived(matchGrinders(grinders, a, 3, locale));
  const query = $derived(answersToQuery(a));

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
    <legend>{t?.q1Legend ?? '1. What do you brew?'} <span class="muted">{t?.q1Hint ?? '(pick all that apply)'}</span></legend>
    <div class="opts">
      {#each METHODS as m}
        <button type="button" class="opt" aria-pressed={a.methods.includes(m.id)} onclick={() => toggle(m.id)}>{methodLabel(m)}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>{t?.q2Legend ?? '2. Budget for the grinder'}</legend>
    <div class="opts">
      {#each BUDGETS as b}
        <button type="button" class="opt" aria-pressed={a.budget === b.id} onclick={() => (a.budget = b.id)}>{budgetLabel(b)}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>{t?.q3Legend ?? '3. Hand or electric?'}</legend>
    <div class="opts">
      {#each KINDS as k}
        <button type="button" class="opt" aria-pressed={a.kind === k.id} onclick={() => (a.kind = k.id)}>{kindLabel(k)}</button>
      {/each}
    </div>
  </fieldset>

  <fieldset>
    <legend>{t?.q4Legend ?? '4. What matters most?'}</legend>
    <div class="opts">
      {#each PRIORITIES as p}
        <button type="button" class="opt" aria-pressed={a.priority === p.id} onclick={() => (a.priority = p.id)}>
          {priorityText(p).label}<span class="opt__hint">{priorityText(p).hint}</span>
        </button>
      {/each}
    </div>
  </fieldset>
</div>

<section class="results" aria-live="polite" aria-labelledby="quiz-results-h">
  <h2 id="quiz-results-h">{t?.resultsHeading ?? 'Your matches'}</h2>
  {#if !a.methods.length}
    <p class="muted">{t?.pickMethodPrompt ?? 'Pick at least one brew method to see matches.'}</p>
  {:else if !results.length}
    <p>
      {t?.noMatches ??
        'Nothing in our dataset fits all four answers. Try a higher budget or “Either” for hand or electric. Espresso rules out grinders that don’t publish an espresso range.'}
    </p>
  {:else}
    <ol class="matches">
      {#each results as r, i}
        <li class="match card">
          <p class="match__rank">{i === 0 ? (t?.bestMatch ?? 'Best match') : (t?.alsoConsider ?? 'Also consider')}</p>
          <h3><a href={pageOf(r.grinder.id)}>{nameOf(r.grinder)}</a></h3>
          <ul>
            {#each r.reasons as reason}<li>{reason}</li>{/each}
          </ul>
          <p class="small"><a href={`/grinders/#${r.grinder.id}`}>{t?.compareLink ?? 'Compare its specs with others'}</a></p>
        </li>
      {/each}
    </ol>
    <SaveSetup tool="grinder-quiz" label="this result" />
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
