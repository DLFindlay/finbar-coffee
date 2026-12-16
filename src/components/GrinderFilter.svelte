<script lang="ts">
  import type { Grinder, Category, BurrType, Adjustment } from '../lib/grinder-schema';
  import { CATEGORIES, BURR_TYPES, ADJUSTMENTS } from '../lib/grinder-schema';
  import { BREW_METHODS, METHOD_BY_ID, BANDS } from '../lib/brew-methods';
  import { track } from '../lib/track';
  import { detectRegion, REGION_EVENT, type RegionId } from '../lib/regions';
  import { scoreFor, SCORE_CRITERIA } from '../lib/grinder-scores';
  import { cupFills } from '../lib/cup-fills';
  import type { Locale } from '../lib/i18n';
  import { BREW_METHOD_I18N } from '../lib/i18n-brew-methods';
  import { GRINDER_FILTER_STRINGS, GRINDER_TABLE_STRINGS } from '../lib/i18n-strings';

  let {
    grinders,
    icons = {},
    ukPrices = {},
    euPrices = {},
    liveIds = [],
    locale = undefined,
  }: {
    grinders: Grinder[];
    icons?: Record<string, { src: string; srcset?: string }>;
    /** Manually-checked UK/EU retail price per grinder id, from data/affiliate-links.json (same source
     * GrinderTable.astro and AffiliateLink.astro use) -- passed in from the page rather than read here
     * via src/lib/affiliate.ts, so that module (and its zod validation of the whole affiliate-links
     * file) doesn't get pulled into this client:load component's browser bundle. */
    ukPrices?: Record<string, string | undefined>;
    euPrices?: Record<string, string | undefined>;
    /** Grinders whose own page (/grinders/{id}/) is live at build time (lib/pages.ts LIVE_GRINDER_IDS). */
    liveIds?: string[];
    /** Unset renders exactly as before this prop existed -- every label below falls back to the
     * original hardcoded English string. Set for a translated page (src/pages/{es,de,fr}/...). */
    locale?: Locale;
  } = $props();
  const t = $derived(locale ? GRINDER_FILTER_STRINGS[locale] : undefined);
  const tt = $derived(locale ? GRINDER_TABLE_STRINGS[locale] : undefined);
  /** The brew method's display name in the active locale, falling back to English for any method id
   * a translation hasn't been added for yet. */
  function methodName(m: (typeof BREW_METHODS)[number]): string {
    if (!locale) return m.name;
    return BREW_METHOD_I18N[locale][m.id]?.name ?? m.name;
  }

  // Store-currency display only (src/lib/regions.ts: no server call, no invented FX rate). The max-
  // price filter below stays denominated in price_usd regardless of region -- there's no live
  // exchange rate to convert it accurately, and the dataset's checked UK prices don't track USD by a
  // fixed ratio, so relabelling the slider's number as "£" would misstate the actual threshold.
  let region = $state<RegionId>('us');
  $effect(() => {
    region = detectRegion();
    const onRegion = (e: Event) => (region = (e as CustomEvent<RegionId>).detail);
    document.addEventListener(REGION_EVENT, onRegion);
    return () => document.removeEventListener(REGION_EVENT, onRegion);
  });

  const LABEL: Record<string, string> = {
    hand: 'Hand',
    'single-dose': 'Single-dose electric',
    'hopper-electric': 'Hopper electric',
    conical: 'Conical',
    flat: 'Flat',
    stepless: 'Stepless',
    'stepped-clicks': 'Stepped (clicks)',
    'numbered-dial': 'Numbered dial',
    hybrid: 'Hybrid (steps + micro)',
  };
  function categoryLabel(c: Category): string {
    return tt?.categoryLabel[c] ?? LABEL[c];
  }
  function burrLabel(b: BurrType): string {
    return t?.burrTypeLabel[b] ?? LABEL[b];
  }
  function adjustmentLabel(a: Adjustment): string {
    return tt?.adjustmentLabel[a] ?? LABEL[a];
  }
  function scoreCriterionLabel(c: (typeof SCORE_CRITERIA)[number]): string {
    return tt?.scoreCriteria[c.id as 'coverage' | 'adjustment' | 'burrSize']?.label ?? c.label;
  }
  function scoreCriterionBlurb(c: (typeof SCORE_CRITERIA)[number]): string {
    return tt?.scoreCriteria[c.id as 'coverage' | 'adjustment' | 'burrSize']?.blurb ?? c.blurb;
  }

  const priceCeil = $derived(Math.max(100, Math.ceil(Math.max(0, ...grinders.map((g) => g.price_usd)) / 50) * 50));

  let categories = $state<Category[]>([]);
  let burrs = $state<BurrType[]>([]);
  let adjustments = $state<Adjustment[]>([]);
  let maxPrice = $state<number | null>(null);
  let methodId = $state('any');
  type SortKey = 'price-asc' | 'price-desc' | 'burr-desc' | 'score-desc' | 'coverage-desc' | 'adjustment-desc' | 'burrSize-desc' | 'name';
  let sort = $state<SortKey>('price-asc');
  let compare = $state<string[]>([]);
  // Minimum spec score per criterion (grinder-scores.ts), 0-5 half-cup steps. 0 means "no filter" on
  // that axis. Keyed by SCORE_CRITERIA's own ids so this stays in sync if a criterion is ever added.
  let minScores = $state<Record<(typeof SCORE_CRITERIA)[number]['id'], number>>({ coverage: 0, adjustment: 0, burrSize: 0 });

  // Deep links like /grinders/#timemore-c3-esp point at this table's <tr id={g.id}> rows (below),
  // but this whole table is a client:load island: it doesn't exist in the DOM yet when the browser
  // does its own one-time scroll-to-fragment on initial navigation, so that scroll is a no-op and
  // the page is left at the top. Once hydrated, finish that scroll ourselves. (:target in the CSS
  // below handles the highlight automatically — no JS needed for that part, and it keeps working if
  // the hash changes later via history.pushState.)
  $effect(() => {
    const id = location.hash.slice(1);
    if (!id) return;
    // Wait a frame so the rows above (filters, hero, etc.) have settled their layout first.
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }));
  });

  const effectiveMax = $derived(maxPrice ?? priceCeil);

  const results = $derived.by(() => {
    const m = METHOD_BY_ID[methodId];
    const list = grinders.filter(
      (g) =>
        (!categories.length || categories.includes(g.category)) &&
        (!burrs.length || burrs.includes(g.burr_type)) &&
        (!adjustments.length || adjustments.includes(g.adjustment_type)) &&
        g.price_usd <= effectiveMax &&
        (!m || g[BANDS[m.band].field] !== null) &&
        SCORE_CRITERIA.every((c) => scoreFor(g, grinders)[c.id] >= minScores[c.id]),
    );
    const by: Record<SortKey, (a: Grinder, b: Grinder) => number> = {
      'price-asc': (a, b) => a.price_usd - b.price_usd,
      'price-desc': (a, b) => b.price_usd - a.price_usd,
      'burr-desc': (a, b) => b.burr_size_mm - a.burr_size_mm,
      'score-desc': (a, b) => scoreFor(b, grinders).overall - scoreFor(a, grinders).overall,
      'coverage-desc': (a, b) => scoreFor(b, grinders).coverage - scoreFor(a, grinders).coverage,
      'adjustment-desc': (a, b) => scoreFor(b, grinders).adjustment - scoreFor(a, grinders).adjustment,
      'burrSize-desc': (a, b) => scoreFor(b, grinders).burrSize - scoreFor(a, grinders).burrSize,
      name: (a, b) => name(a).localeCompare(name(b)),
    };
    return [...list].sort(by[sort]);
  });

  const compared = $derived(grinders.filter((g) => compare.includes(g.id)));

  function name(g: Grinder) {
    if (!g.brand) return g.model;
    return g.model.toLowerCase().startsWith(g.brand.toLowerCase()) ? g.model : `${g.brand} ${g.model}`;
  }
  function money(g: Grinder) {
    if (region === 'uk' && ukPrices[g.id]) return ukPrices[g.id]!;
    if (region === 'eu' && euPrices[g.id]) return euPrices[g.id]!;
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: g.price_currency, maximumFractionDigits: 0 }).format(g.price_usd);
    } catch {
      return `${g.price_usd} ${g.price_currency}`;
    }
  }
  function um(r: Grinder['espresso_um']) {
    return r ? `${r.min}–${r.max}` : '—';
  }

  function toggle<T>(list: T[], v: T): T[] {
    return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
  }

  function changed(filter: string, value: string | number) {
    // results is derived synchronously, so the count reflects this change
    queueMicrotask(() => {
      track('grinder_filter_change', { filter, value: String(value), results_count: results.length });
      if (results.length === 0) track('grinder_filter_no_results', { filter, value: String(value) });
    });
  }

  function reset() {
    categories = [];
    burrs = [];
    adjustments = [];
    maxPrice = null;
    methodId = 'any';
    minScores = { coverage: 0, adjustment: 0, burrSize: 0 };
    track('grinder_filter_reset', {});
  }

  function toggleCompare(g: Grinder) {
    const adding = !compare.includes(g.id);
    if (adding && compare.length >= 3) return;
    compare = toggle(compare, g.id);
    track(adding ? 'grinder_compare_add' : 'grinder_compare_remove', { grinder_id: g.id, compare_count: compare.length });
  }
</script>

{#if grinders.length === 0}
  <div class="card empty">
    <p><strong>{t?.emptyDataset.title ?? 'The grinder dataset is not loaded in this build.'}</strong></p>
    {#if t}
      <p class="muted small">{t.emptyDataset.body}</p>
    {:else}
      <p class="muted small">Add <code>data/grinders.json</code> and rebuild; this tool reads every grinder straight from that file.</p>
    {/if}
  </div>
{:else}
  {#snippet cupScore(value: number, keyPrefix: string, label: string)}
    <span class="cup-score" role="img" aria-label={label} title={label}>
      {#each cupFills(value) as f, i (i)}
        <svg viewBox="0 0 24 24" width="14" height="14" class="cup" aria-hidden="true">
          {#if f > 0}
            <clipPath id={`${keyPrefix}-${i}`} clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width={24 * f} height="24" /></clipPath>
          {/if}
          <path class="cup-outline" d="M4 3h13v9.5A4.5 4.5 0 0 1 12.5 17h-4A4.5 4.5 0 0 1 4 12.5V3z" />
          <path class="cup-handle" d="M17 6.5h1.5a2.75 2.75 0 0 1 0 5.5H17" />
          {#if f > 0}
            <path class="cup-fill" d="M4 3h13v9.5A4.5 4.5 0 0 1 12.5 17h-4A4.5 4.5 0 0 1 4 12.5V3z" clip-path={`url(#${keyPrefix}-${i})`} />
          {/if}
        </svg>
      {/each}
    </span>
  {/snippet}
  <div class="tool">
    <form class="filters card" onsubmit={(e) => e.preventDefault()} aria-label={t?.formAria ?? 'Filter grinders'}>
      <fieldset>
        <legend>{t?.legends.brewMethod ?? 'Brew method'}</legend>
        <select aria-label={t?.legends.brewMethod ?? 'Brew method'} bind:value={methodId} onchange={() => changed('brew_method', methodId)}>
          <option value="any">{t?.anyMethod ?? 'Any method'}</option>
          {#each BREW_METHODS as m}<option value={m.id}>{methodName(m)}</option>{/each}
        </select>
      </fieldset>

      <fieldset>
        <legend>{t?.legends.category ?? 'Category'}</legend>
        {#each CATEGORIES as c}
          <label class="check"><input type="checkbox" checked={categories.includes(c)} onchange={() => { categories = toggle(categories, c); changed('category', c); }} /> {categoryLabel(c)}</label>
        {/each}
      </fieldset>

      <fieldset>
        <legend>{t?.legends.burrType ?? 'Burr type'}</legend>
        {#each BURR_TYPES as b}
          <label class="check"><input type="checkbox" checked={burrs.includes(b)} onchange={() => { burrs = toggle(burrs, b); changed('burr_type', b); }} /> {burrLabel(b)}</label>
        {/each}
      </fieldset>

      <fieldset>
        <legend>{t?.legends.adjustment ?? 'Adjustment'}</legend>
        {#each ADJUSTMENTS as a}
          <label class="check"><input type="checkbox" checked={adjustments.includes(a)} onchange={() => { adjustments = toggle(adjustments, a); changed('adjustment', a); }} /> {adjustmentLabel(a)}</label>
        {/each}
      </fieldset>

      <fieldset>
        <legend>{t?.legends.maxPrice ?? 'Max price:'} <output>${effectiveMax.toLocaleString('en-US')}</output></legend>
        <input type="range" min="50" max={priceCeil} step="25" value={effectiveMax}
          oninput={(e) => (maxPrice = Number(e.currentTarget.value))}
          onchange={() => changed('max_price', effectiveMax)} aria-label={t?.maxPriceAria ?? 'Maximum price'} />
      </fieldset>

      <fieldset>
        <legend>{t?.legends.minSpecScore ?? 'Minimum spec score'}</legend>
        {#each SCORE_CRITERIA as c}
          <div class="score-filter">
            <label for={`min-${c.id}`}>{scoreCriterionLabel(c)}: <output>{minScores[c.id] === 0 ? (t?.anyScore ?? 'Any') : (t?.scoreOutput(minScores[c.id]) ?? `${minScores[c.id]}+`)}</output></label>
            <input
              id={`min-${c.id}`}
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={minScores[c.id]}
              title={scoreCriterionBlurb(c)}
              oninput={(e) => (minScores = { ...minScores, [c.id]: Number(e.currentTarget.value) })}
              onchange={() => changed(`min_${c.id}`, minScores[c.id])}
            />
          </div>
        {/each}
        <p class="small muted">{t?.specScoreNote.text ?? 'Spec scores, not reviews.'} <a href="/how-we-test/#scores">{t?.specScoreNote.linkText ?? 'How we compute them'}</a>.</p>
      </fieldset>

      <button type="button" class="link" onclick={reset}>{t?.clearFilters ?? 'Clear filters'}</button>
    </form>

    <section class="results" aria-live="polite">
      <div class="results__bar">
        <p>{#if t}{t.resultsCount(results.length, grinders.length)}{:else}<strong>{results.length}</strong> of {grinders.length} grinders{/if}</p>
        <label class="small">{t?.sortLabel ?? 'Sort'}
          <select bind:value={sort} onchange={() => track('grinder_sort_change', { sort })}>
            <option value="price-asc">{t?.sortOptions.priceAsc ?? 'Price, low to high'}</option>
            <option value="price-desc">{t?.sortOptions.priceDesc ?? 'Price, high to low'}</option>
            <option value="burr-desc">{t?.sortOptions.burrDesc ?? 'Burr size (mm), largest first'}</option>
            <option value="score-desc">{t?.sortOptions.scoreDesc ?? 'Overall spec score, highest first'}</option>
            <option value="coverage-desc">{t?.sortOptions.coverageDesc ?? 'Grind coverage score, highest first'}</option>
            <option value="adjustment-desc">{t?.sortOptions.adjustmentDesc ?? 'Adjustment precision score, highest first'}</option>
            <option value="burrSize-desc">{t?.sortOptions.burrSizeDesc ?? 'Burr size score, highest first'}</option>
            <option value="name">{t?.sortOptions.name ?? 'Name'}</option>
          </select>
        </label>
      </div>

      {#if compared.length}
        <div class="compare card">
          <h3>{t?.sideBySide ?? 'Side by side'}</h3>
          <div class="table-scroll" tabindex="0" role="region" aria-label={t?.tableScrollAria ?? 'Table (scrolls sideways on small screens)'}>
            <table>
              <thead><tr><th scope="col">{t?.specHeader ?? 'Spec'}</th>{#each compared as g}<th scope="col">{name(g)}</th>{/each}</tr></thead>
              <tbody>
                <tr><th scope="row">{tt?.columns.price ?? 'Price'}</th>{#each compared as g}<td>{money(g)}</td>{/each}</tr>
                <tr><th scope="row">{tt?.categoryLabel ? (t?.legends.category ?? 'Category') : 'Category'}</th>{#each compared as g}<td>{categoryLabel(g.category)}</td>{/each}</tr>
                <tr><th scope="row">{tt?.columns.burrs ?? 'Burrs'}</th>{#each compared as g}<td>{g.burr_size_mm} mm {burrLabel(g.burr_type)}</td>{/each}</tr>
                <tr><th scope="row">{t?.legends.adjustment ?? 'Adjustment'}</th>{#each compared as g}<td>{adjustmentLabel(g.adjustment_type)}</td>{/each}</tr>
                <tr><th scope="row">{tt?.columns.espressoUm ?? 'Espresso µm'}</th>{#each compared as g}<td>{um(g.espresso_um)}</td>{/each}</tr>
                <tr><th scope="row">{tt?.columns.filterUm ?? 'Filter µm'}</th>{#each compared as g}<td>{um(g.filter_um)}</td>{/each}</tr>
                <tr><th scope="row">{tt?.columns.coarseUm ?? 'Coarse µm'}</th>{#each compared as g}<td>{um(g.coarse_um)}</td>{/each}</tr>
                <tr><th scope="row">{t?.bestFor ?? 'Best for'}</th>{#each compared as g}<td>{g.best_for.join(', ') || '—'}</td>{/each}</tr>
                <tr><th scope="row">{t?.adjustmentNotes ?? 'Adjustment notes'}</th>{#each compared as g}<td class="small">{g.step_note ?? '—'}</td>{/each}</tr>
                {#each SCORE_CRITERIA as c}
                  <tr>
                    <th scope="row">{scoreCriterionLabel(c)}<span class="meta">{tt?.notARatingNote ?? 'not a review'}</span></th>
                    {#each compared as g}
                      <td>{@render cupScore(scoreFor(g, grinders)[c.id], `cmp-${g.id}-${c.id}`, `${scoreCriterionLabel(c)}: ${scoreFor(g, grinders)[c.id]} ${tt?.ofFive ?? 'of 5'}`)}</td>
                    {/each}
                  </tr>
                {/each}
                <tr>
                  <th scope="row">{tt?.overallScoreLabel ?? 'Overall spec score'}<span class="meta">{tt?.notARatingNote ?? 'not a review'}</span></th>
                  {#each compared as g}
                    <td>{@render cupScore(scoreFor(g, grinders).overall, `cmp-${g.id}-overall`, `${tt?.overallScoreLabel ?? 'Overall spec score'}: ${scoreFor(g, grinders).overall} ${tt?.ofFive ?? 'of 5'}`)}</td>
                  {/each}
                </tr>
              </tbody>
            </table>
          </div>
          <button type="button" class="link" onclick={() => (compare = [])}>{t?.clearComparison ?? 'Clear comparison'}</button>
        </div>
      {/if}

      {#if results.length === 0}
        <div class="card empty">
          <p>{t?.noResults ?? 'No grinders match all of those filters.'}</p>
          <button type="button" class="btn" onclick={reset}>{t?.clearFilters ?? 'Clear filters'}</button>
        </div>
      {:else}
        <div class="table-scroll" tabindex="0" role="region" aria-label={t?.tableScrollAria ?? 'Table (scrolls sideways on small screens)'}>
          <table>
            <caption>{t?.tableCaption.micronText ?? 'Micron (µm) ranges are rough, independently reasoned buckets for sorting, not lab measurements.'} <a href="/how-we-test/#microns">{t?.tableCaption.microLinkText ?? 'Why'}</a>. {t?.tableCaption.scoreText ?? 'Scores are spec scores from dataset fields, not a review.'} <a href="/how-we-test/#scores">{t?.tableCaption.scoreLinkText ?? 'How we compute them'}</a>.</caption>
            <thead>
              <tr>
                <th scope="col">{tt?.columns.grinder ?? 'Grinder'}</th>
                <th scope="col">{tt?.columns.price ?? 'Price'}</th>
                <th scope="col">{tt?.columns.type ?? 'Type'}</th>
                <th scope="col">{tt?.columns.burrs ?? 'Burrs'}</th>
                <th scope="col">{tt?.columns.espressoUm ?? 'Espresso µm'}</th>
                <th scope="col">{tt?.columns.filterUm ?? 'Filter µm'}</th>
                <th scope="col">{tt?.columns.coarseUm ?? 'Coarse µm'}</th>
                {#each SCORE_CRITERIA as c}
                  <th scope="col" title={scoreCriterionBlurb(c)}>{scoreCriterionLabel(c)}<span class="meta">{tt?.notARatingNote ?? 'not a review'}</span></th>
                {/each}
                <th scope="col">{tt?.columns.overall ?? 'Overall'}<span class="meta">{tt?.notARatingNote ?? 'not a review'}</span></th>
                <th scope="col"><span class="visually-hidden">{t?.compareHidden ?? 'Compare'}</span></th>
              </tr>
            </thead>
            <tbody>
              {#each results as g (g.id)}
                <tr id={g.id}>
                  <th scope="row">
                    <div class="gname">
                      {#if icons[g.id]}<img src={icons[g.id].src} srcset={icons[g.id].srcset} alt="" width="40" height="40" loading="lazy" decoding="async" />{/if}
                      <div>
                        {#if liveIds.includes(g.id)}<a href={`/grinders/${g.id}/`}>{name(g)}</a>{:else}{name(g)}{/if}
                        <span class="meta">{adjustmentLabel(g.adjustment_type)}{g.best_for.length ? ` · ${g.best_for.join(', ')}` : ''}</span>
                        {#if g.step_note}
                          <details class="note-d" ontoggle={(e) => (e.currentTarget as HTMLDetailsElement).open && track('grinder_note_open', { grinder_id: g.id })}>
                            <summary>{t?.adjustmentNotes ?? 'Adjustment notes'}</summary>
                            <p>{g.step_note}</p>
                          </details>
                        {/if}
                      </div>
                    </div>
                  </th>
                  <td>{money(g)}<span class="meta">{t ? t.priceChecked(g.price_checked) : `checked ${g.price_checked}`}</span></td>
                  <td>{categoryLabel(g.category)}</td>
                  <td>{g.burr_size_mm} mm {burrLabel(g.burr_type)}</td>
                  <td>{um(g.espresso_um)}</td>
                  <td>{um(g.filter_um)}</td>
                  <td>{um(g.coarse_um)}</td>
                  {#each SCORE_CRITERIA as c}
                    <td>{@render cupScore(scoreFor(g, grinders)[c.id], `res-${g.id}-${c.id}`, `${scoreCriterionLabel(c)}: ${scoreFor(g, grinders)[c.id]} ${tt?.ofFive ?? 'of 5'}`)}</td>
                  {/each}
                  <td>{@render cupScore(scoreFor(g, grinders).overall, `res-${g.id}-overall`, `${tt?.overallScoreLabel ?? 'Overall spec score'}: ${scoreFor(g, grinders).overall} ${tt?.ofFive ?? 'of 5'}`)}</td>
                  <td>
                    <button type="button" class="cmp" aria-pressed={compare.includes(g.id)}
                      disabled={!compare.includes(g.id) && compare.length >= 3}
                      onclick={() => toggleCompare(g)}>{compare.includes(g.id) ? (t?.removeBtn ?? 'Remove') : (t?.compareBtn ?? 'Compare')}</button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  </div>
{/if}

<style>
  .tool {
    display: grid;
    grid-template-columns: 15rem minmax(0, 1fr);
    gap: 1.5rem;
    align-items: start;
  }
  .filters {
    display: grid;
    gap: 1.1rem;
    padding: 1.2rem;
    position: sticky;
    top: 1rem;
  }
  /* Must come after the base .filters rule: same specificity, so source order decides, and
     a sticky filter panel on a one-column layout covers the table while scrolling. */
  @media (max-width: 860px) {
    .tool {
      grid-template-columns: minmax(0, 1fr);
    }
    .filters {
      position: static;
    }
  }
  fieldset {
    min-width: 0;
    border: 0;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.35rem;
  }
  legend {
    font-size: 0.75rem;
    font-weight: 650;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 0.35rem;
  }
  legend output {
    color: var(--espresso);
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.9rem;
  }
  .check {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    font-size: 0.95rem;
    cursor: pointer;
  }
  input[type='checkbox'],
  input[type='range'] {
    accent-color: var(--terracotta);
  }
  .filters select,
  .filters input[type='range'] {
    width: 100%;
    min-width: 0;
  }
  select {
    font: 500 0.95rem var(--font-sans);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.45rem 0.5rem;
    background: var(--white);
    color: var(--espresso);
  }
  .score-filter {
    display: grid;
    gap: 0.2rem;
  }
  .score-filter label {
    font-size: 0.85rem;
    color: var(--espresso);
  }
  .score-filter output {
    color: var(--terracotta-dark);
    font-weight: 600;
  }
  .link {
    background: none;
    border: 0;
    padding: 0;
    color: var(--terracotta-dark);
    text-decoration: underline;
    cursor: pointer;
    font: inherit;
    font-size: 0.9rem;
    justify-self: start;
  }
  .results {
    min-width: 0;
  }
  .results__bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    margin-bottom: 0.75rem;
  }
  .results__bar p {
    margin: 0;
  }
  /* The longest sort option is wide enough to push the page past a phone's viewport
     (which makes mobile browsers zoom the whole page out), so cap the select. */
  .results__bar label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    max-width: 100%;
  }
  .results__bar select {
    min-width: 0;
    max-width: 100%;
    flex: 1 1 auto;
  }
  tbody th {
    font-weight: 600;
    color: var(--espresso);
    min-width: 12rem;
  }
  /* Freeze the first column (grinder name / spec label) so it stays visible while a wide
     table scrolls horizontally on narrow viewports — see CLAUDE.md's "free first column". */
  .table-scroll table th:first-child {
    position: sticky;
    left: 0;
    z-index: 2;
    box-shadow: 2px 0 4px -2px rgb(43 29 22 / 0.18);
  }
  .table-scroll thead th:first-child {
    z-index: 3;
    background: var(--oat-deep);
  }
  .table-scroll tbody th:first-child {
    background: var(--white);
  }
  /* Deep-link target, e.g. /grinders/#timemore-c3-esp (see the $effect above that scrolls here). */
  tbody tr:target {
    background: color-mix(in srgb, var(--terracotta) 12%, transparent);
    transition: background 1.5s ease-out 1.5s;
  }
  .table-scroll tbody tr:target th:first-child {
    background: color-mix(in srgb, var(--terracotta) 12%, var(--white));
    transition: background 1.5s ease-out 1.5s;
  }
  td .meta {
    white-space: nowrap;
  }
  .gname {
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
  }
  .gname img {
    flex: none;
    border-radius: 50%;
  }
  .note-d summary {
    font-weight: 500;
    font-size: 0.78rem;
    color: var(--terracotta-dark);
    cursor: pointer;
    margin-top: 0.2rem;
  }
  .note-d p {
    font-weight: 400;
    font-size: 0.82rem;
    color: var(--ink);
    margin: 0.3rem 0 0;
    max-width: 22rem;
  }
  .meta {
    display: block;
    font-weight: 400;
    font-size: 0.8rem;
    color: var(--muted);
  }
  .cmp {
    font: 600 0.8rem var(--font-sans);
    border: 1px solid var(--line);
    background: var(--white);
    border-radius: 999px;
    padding: 0.3rem 0.7rem;
    cursor: pointer;
    color: var(--espresso);
  }
  .cmp[aria-pressed='true'] {
    background: var(--espresso);
    color: var(--oat);
  }
  .cmp:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .compare {
    margin-bottom: 1.25rem;
  }
  .compare h3 {
    margin-top: 0;
  }
  .empty {
    text-align: center;
  }
  .cup-score {
    display: inline-flex;
    align-items: center;
    gap: 0.1rem;
  }
  .cup {
    flex: none;
  }
  .cup-outline,
  .cup-handle {
    fill: none;
    stroke: var(--line);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .cup-fill {
    fill: var(--terracotta);
    stroke: none;
  }
</style>
