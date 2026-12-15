<script lang="ts">
  import type { Grinder, MicronRange } from '../lib/grinder-schema';
  import { BANDS, type Band } from '../lib/brew-methods';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { BAND_I18N } from '../lib/i18n-brew-methods';
  import { GRIND_CONVERTER_STRINGS } from '../lib/i18n-strings';

  /** `locale` for a translated page (src/pages/{es,de,fr}/...). Unset `locale` renders exactly as
   * before this prop existed -- every label below falls back to the original hardcoded English string. */
  let { grinders, locale = undefined }: { grinders: Grinder[]; locale?: Locale } = $props();
  const t = $derived(locale ? GRIND_CONVERTER_STRINGS[locale] : undefined);
  function bandLabel(band: Band): string {
    if (!locale) return BANDS[band].label;
    return BAND_I18N[locale][band] ?? BANDS[band].label;
  }

  const BAND_LIST = Object.keys(BANDS) as Band[];
  // svelte-ignore state_referenced_locally
  let fromId = $state(grinders[0]?.id ?? '');
  let band = $state<Band>('filter');
  let position = $state(50);

  const from = $derived(grinders.find((g) => g.id === fromId));
  const bandsAvailable = $derived(from ? BAND_LIST.filter((b) => from[BANDS[b].field] !== null) : []);
  // Fall back to the first range the chosen grinder has (e.g. no espresso range on a filter grinder).
  const activeBand = $derived<Band>(bandsAvailable.includes(band) ? band : (bandsAvailable[0] ?? band));

  const fromRange = $derived(from ? from[BANDS[activeBand].field] : null);
  const microns = $derived(fromRange ? Math.round(fromRange.min + ((fromRange.max - fromRange.min) * position) / 100) : null);

  const matches = $derived.by(() => {
    if (microns === null) return [];
    return grinders
      .filter((g) => g.id !== fromId)
      .map((g) => {
        const r = g[BANDS[activeBand].field];
        return r && microns >= r.min && microns <= r.max ? { g, r, pct: Math.round(((microns - r.min) / (r.max - r.min)) * 100) } : null;
      })
      .filter((x): x is { g: Grinder; r: MicronRange; pct: number } => x !== null);
  });

  function name(g: Grinder) {
    if (!g.brand) return g.model;
    return g.model.toLowerCase().startsWith(g.brand.toLowerCase()) ? g.model : `${g.brand} ${g.model}`;
  }
  function where(pct: number) {
    if (t) {
      return pct < 20 ? t.whereFine : pct > 80 ? t.whereCoarse : pct < 40 ? t.whereFinerMid : pct > 60 ? t.whereCoarserMid : t.whereMid;
    }
    return pct < 20 ? 'fine end' : pct > 80 ? 'coarse end' : pct < 40 ? 'finer side of middle' : pct > 60 ? 'coarser side of middle' : 'middle';
  }

  const log = debounce(() =>
    track('grind_converter_use', { from_grinder: fromId, band: activeBand, position, microns: microns ?? 0, matches: matches.length }),
  );
</script>

{#if grinders.length === 0}
  <div class="card"><p class="muted small">{t?.noDataset ?? 'The grinder dataset is not loaded in this build, so the converter has nothing to compare yet.'}</p></div>
{:else}
  <div class="conv card">
    <div class="conv__inputs">
      <label>
        <span>{t?.yourGrinder ?? 'Your grinder'}</span>
        <select bind:value={fromId} onchange={log}>
          {#each grinders as g}<option value={g.id}>{name(g)}</option>{/each}
        </select>
      </label>
      <label>
        <span>{t?.range ?? 'Range'}</span>
        <select value={activeBand} onchange={(e) => { band = e.currentTarget.value as Band; log(); }}>
          {#each bandsAvailable as b}<option value={b}>{bandLabel(b)}</option>{/each}
        </select>
      </label>
    </div>
    {#if fromRange}
      <label class="pos">
        <span>{t?.positionPrefix ?? 'Where in that range you are now: '}<strong>{where(position)}</strong>{t ? t.positionSuffix(microns ?? 0) : ` (≈ ${microns} µm)`}</span>
        <input type="range" min="0" max="100" bind:value={position} oninput={log} />
        <span class="ends small muted"><span>{t ? t.finer(fromRange.min) : `Finer (${fromRange.min} µm)`}</span><span>{t ? t.coarser(fromRange.max) : `Coarser (${fromRange.max} µm)`}</span></span>
      </label>
      {#if matches.length}
        <div class="table-scroll" tabindex="0" role="region" aria-label={t?.tableAria ?? 'Equivalent settings (scrolls sideways)'}>
        <table>
          <caption>{t?.caption ?? "Rough equivalents by position within each grinder's own range. Use as a first setting, then adjust by taste."}</caption>
          <thead><tr><th scope="col">{t?.colGrinder ?? 'Grinder'}</th><th scope="col">{t ? t.colRange(bandLabel(activeBand)) : `Its ${activeBand} range`}</th><th scope="col">{t?.colStart ?? 'Start around'}</th></tr></thead>
          <tbody>
            {#each matches as m (m.g.id)}
              <tr><th scope="row">{name(m.g)}</th><td>{m.r.min}–{m.r.max} µm</td><td>{where(m.pct)} ({m.pct}%)</td></tr>
            {/each}
          </tbody>
        </table>
        </div>
      {:else}
        <p class="small muted">{t ? t.noMatches(bandLabel(activeBand), microns ?? 0) : `No other grinder in the dataset lists a ${BANDS[activeBand].label.toLowerCase()} that reaches ≈ ${microns} µm.`}</p>
      {/if}
    {/if}
  </div>
{/if}

<style>
  .conv {
    display: grid;
    gap: 1rem;
  }
  .conv__inputs {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 0.75rem;
  }
  @media (max-width: 560px) {
    .conv__inputs {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
  }
  select {
    width: 100%;
    min-width: 0;
    min-height: 44px;
    font: 500 1rem var(--font-sans);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.55rem 0.6rem;
    background: var(--white);
    color: var(--espresso);
  }
  .pos strong {
    color: var(--espresso);
  }
  input[type='range'] {
    accent-color: var(--terracotta);
    width: 100%;
  }
  .ends {
    display: flex;
    justify-content: space-between;
    font-weight: 400;
  }
  tbody th {
    font-weight: 600;
    color: var(--espresso);
  }
</style>
