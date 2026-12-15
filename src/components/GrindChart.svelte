<script lang="ts">
  import UnitToggle from './UnitToggle.svelte';
  import { units } from '../lib/unit-store';
  import { BREW_METHODS, BANDS, type BrewMethod } from '../lib/brew-methods';
  import { tempRange, weight, volume } from '../lib/units';
  import type { Grinder } from '../lib/grinder-schema';
  import { track } from '../lib/track';
  import { translationsFor, type Locale } from '../lib/i18n';
  import { BREW_METHOD_I18N, BAND_I18N } from '../lib/i18n-brew-methods';
  import { GRIND_CHART_STRINGS } from '../lib/i18n-strings';

  /** `locale` for a translated page (src/pages/{es,de,fr}/...). Unset `locale` renders exactly as
   * before this prop existed -- every label below falls back to the original hardcoded English string. */
  let { grinders, liveIds = [], liveCombos = [], locale = undefined }: { grinders: Grinder[]; liveIds?: string[]; liveCombos?: string[]; locale?: Locale } = $props();
  const t = $derived(locale ? GRIND_CHART_STRINGS[locale] : undefined);
  /** The method's display name/grindLabel/note in the active locale, falling back to English for
   * any method id a translation hasn't been added for yet (same pattern as RatioCalculator). */
  function localized(m: BrewMethod): BrewMethod {
    if (!locale) return m;
    const override = BREW_METHOD_I18N[locale][m.id];
    return override ? { ...m, ...override } : m;
  }
  function bandLabel(band: keyof typeof BANDS): string {
    if (!locale) return BANDS[band].label;
    return BAND_I18N[locale][band] ?? BANDS[band].label;
  }
  /** A grinder's own page once it's live (lib/pages.ts LIVE_GRINDER_IDS), else its comparison-table row. */
  const pageOf = (id: string) => (liveIds.includes(id) ? `/grinders/${id}/` : `/grinders/#${id}`);
  /** The grinder's page for this brew method once it's live, else its own page. */
  const methodPageOf = (id: string, methodId: string) => {
    const combo = `/grinders/${id}/${methodId}/`;
    return liveCombos.includes(combo) ? combo : pageOf(id);
  };
  let selected = $state('pour-over');

  const method = $derived(localized(BREW_METHODS.find((m) => m.id === selected)!));
  const suited = $derived(grinders.filter((g) => g[BANDS[method.band].field] !== null));
  const ratioCalcPath = $derived(locale ? (translationsFor('/coffee-ratio-calculator/')[locale] ?? '/coffee-ratio-calculator/') : '/coffee-ratio-calculator/');

  function name(g: Grinder) {
    if (!g.brand) return g.model;
    return g.model.toLowerCase().startsWith(g.brand.toLowerCase()) ? g.model : `${g.brand} ${g.model}`;
  }

  function pick(id: string) {
    selected = id;
    track('grind_chart_method_select', { method: id, unit_system: $units });
  }
</script>

<div class="chart">
  <div class="chart__bar">
    <p class="small muted">{t?.intro ?? 'Starting points per brew method. Tune by taste from here.'}</p>
    <UnitToggle source="grind_chart" {locale} />
  </div>

  <div class="table-scroll" tabindex="0" role="region" aria-label={t?.tableAria ?? 'Table (scrolls sideways on small screens)'}>
    <table>
      <caption>
        {t?.caption ??
          "Particle sizes are approximate targets, not lab measurements. Ratios are coffee to water by weight (espresso: coffee to liquid out). Example amounts use each method's typical single dose."}
      </caption>
      <thead>
        <tr>
          <th scope="col">{t?.colMethod ?? 'Brew method'}</th>
          <th scope="col">{t?.colGrind ?? 'Grind'}</th>
          <th scope="col">{t?.colSize ?? 'Approx. size'}</th>
          <th scope="col">{t?.colRatio ?? 'Ratio'}</th>
          <th scope="col">{t?.colExample ?? 'Example'}</th>
          <th scope="col">{t?.colTemp ?? 'Water temp'}</th>
          <th scope="col">{t?.colTime ?? 'Brew time'}</th>
        </tr>
      </thead>
      <tbody>
        {#each BREW_METHODS as rawM}
          {@const m = localized(rawM)}
          <tr id={m.id} class:active={m.id === selected}>
            <th scope="row">
              <span class="mname">
                {#if m.icon}<img src={m.icon} alt="" width="32" height="32" loading="lazy" />{:else}<span class="ph" aria-hidden="true"></span>{/if}
                <button type="button" class="row-btn" onclick={() => pick(m.id)}>{m.name}</button>
              </span>
            </th>
            <td>{m.grindLabel}</td>
            <td>{m.micron.min}–{m.micron.max} µm</td>
            <td>1:{m.ratio.min}–1:{m.ratio.max}</td>
            <td>
              {weight(m.defaultDoseG, $units)} →
              {m.id === 'espresso' ? weight(m.defaultDoseG * m.ratio.default, $units) : volume(m.defaultDoseG * m.ratio.default, $units)}
            </td>
            <td>{tempRange(m.tempF, $units)}</td>
            <td>{m.time}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="detail card">
    <h2 class="suited-h">{t?.suitedHeading(method.name) ?? `${method.name}: grinders that cover it`}</h2>
    <p class="small">{method.note} <a href={`${ratioCalcPath}?method=${method.id}`}>{t?.openInRatioCalc ?? 'Open in the ratio calculator'}</a>.</p>
    {#if grinders.length === 0}
      <p class="muted small">{t?.noDataset ?? 'The grinder dataset is not loaded in this build.'}</p>
    {:else if suited.length === 0}
      <p class="muted small">{t?.noneListed(bandLabel(method.band)) ?? `No grinder in our dataset lists a ${BANDS[method.band].label.toLowerCase()}.`}</p>
    {:else}
      <ul class="suited">
        {#each suited as g (g.id)}
          {@const r = g[BANDS[method.band].field]!}
          <li><a href={methodPageOf(g.id, method.id)}>{name(g)}</a> <span class="muted">{r.min}–{r.max} µm</span></li>
        {/each}
      </ul>
      <p class="small muted">{t?.countListed(suited.length, grinders.length, bandLabel(method.band)) ?? `${suited.length} of ${grinders.length} grinders list a ${BANDS[method.band].label.toLowerCase()}.`}</p>
    {/if}
  </div>
</div>

<style>
  .chart {
    display: grid;
    gap: 1rem;
  }
  .chart__bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }
  .chart__bar p {
    margin: 0;
  }
  tr.active {
    background: #fbf3ea;
  }
  /* Freeze the brew-method column so it stays visible while the table scrolls sideways
     on narrow screens (same pattern as the /grinders/ table in GrinderFilter.svelte). */
  .table-scroll th:first-child {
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
  .table-scroll tr.active th:first-child {
    background: #fbf3ea;
    box-shadow:
      inset 4px 0 0 var(--terracotta),
      2px 0 4px -2px rgb(43 29 22 / 0.18);
  }
  .row-btn {
    background: none;
    border: 0;
    padding: 0;
    font: 600 0.95rem var(--font-sans);
    color: var(--espresso);
    cursor: pointer;
    text-align: left;
    text-decoration: underline dotted var(--line);
    text-underline-offset: 4px;
  }
  .mname {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }
  .mname img,
  .ph {
    width: 32px;
    height: 32px;
    flex: none;
  }
  .detail h2 {
    margin-top: 0;
    font-size: 1.3rem;
  }
  .suited {
    columns: 2 16rem;
    padding-left: 1.1rem;
    font-size: 0.95rem;
  }
</style>
