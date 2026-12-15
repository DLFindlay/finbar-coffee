<script lang="ts">
  /**
   * Groups our grinder dataset by burr type + burr size, so someone replacing worn burrs can see
   * which other models in our comparison share their spec. This only checks size and type against
   * data/grinders.json — it never confirms physical mount compatibility (bolt pattern, drive shaft,
   * burr carrier shape), which varies even between two grinders with an identical burr diameter.
   */
  import { track } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { BURR_FINDER_STRINGS } from '../lib/i18n-strings';

  type Grinder = {
    id: string;
    name: string;
    brand?: string;
    category: string;
    burr_type: 'conical' | 'flat';
    burr_size_mm: number;
    price_usd: number;
  };

  let { grinders, liveIds = [], locale = undefined }: { grinders: Grinder[]; liveIds?: string[]; locale?: Locale } =
    $props();
  const t = $derived(locale ? BURR_FINDER_STRINGS[locale] : undefined);

  const pageOf = (id: string) => (liveIds.includes(id) ? `/grinders/${id}/` : `/grinders/#${id}`);

  let burrType: 'any' | 'conical' | 'flat' = $state('any');
  let sizeMm: number | null = $state(null);
  let tolerance = $state(1);

  const sizes = $derived(Array.from(new Set(grinders.map((g) => g.burr_size_mm))).sort((a, b) => a - b));

  const matches = $derived(
    grinders
      .filter((g) => burrType === 'any' || g.burr_type === burrType)
      .filter((g) => sizeMm === null || Math.abs(g.burr_size_mm - sizeMm) <= tolerance)
      .sort((a, b) => a.burr_size_mm - b.burr_size_mm || a.price_usd - b.price_usd),
  );

  const grouped = $derived.by(() => {
    const groups = new Map<string, Grinder[]>();
    for (const g of matches) {
      const key = `${g.burr_type}-${g.burr_size_mm}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(g);
    }
    return [...groups.entries()].map(([key, list]) => ({ key, burrType: list[0].burr_type, size: list[0].burr_size_mm, list }));
  });

  let logged = '';
  $effect(() => {
    const key = `${burrType}-${sizeMm}-${tolerance}`;
    if (logged === key) return;
    logged = key;
    if (sizeMm !== null) track('burr_finder_search', { burr_type: burrType, size_mm: sizeMm, tolerance, matches: matches.length });
  });

  function pick(size: number) {
    sizeMm = size;
  }
</script>

<div class="finder card">
  <div class="finder__controls">
    <label class="field">
      <span>{t?.burrTypeLabel ?? 'Burr type'}</span>
      <select value={burrType} onchange={(e) => (burrType = e.currentTarget.value as typeof burrType)}>
        <option value="any">{t?.either ?? 'Either'}</option>
        <option value="conical">{t?.conical ?? 'Conical'}</option>
        <option value="flat">{t?.flat ?? 'Flat'}</option>
      </select>
    </label>

    <label class="field field--size">
      <span>{t?.burrSizeLabel ?? 'Burr size'}</span>
      <select value={sizeMm ?? ''} onchange={(e) => (sizeMm = e.currentTarget.value ? Number(e.currentTarget.value) : null)}>
        <option value="">{t?.pickSize ?? 'Pick a size…'}</option>
        {#each sizes as s}
          <option value={s}>{s} mm</option>
        {/each}
      </select>
    </label>

    <label class="field field--tol">
      <span>{t?.toleranceLabel ?? 'Within ± mm'}</span>
      <select value={tolerance} onchange={(e) => (tolerance = Number(e.currentTarget.value))}>
        <option value={0}>{t?.exactOnly ?? 'Exact size only'}</option>
        <option value={1}>{t?.within1mm ?? '±1 mm'}</option>
        <option value={2}>{t?.within2mm ?? '±2 mm'}</option>
      </select>
    </label>
  </div>

  {#if sizeMm === null}
    <p class="muted">
      {t?.pickSizePrompt ?? 'Pick a size above, or jump straight to a grinder you already own:'}
      <span class="chips">
        {#each sizes as s}
          <button type="button" class="chip" onclick={() => pick(s)}>{s} mm</button>
        {/each}
      </span>
    </p>
  {:else if !matches.length}
    <p>{t?.noMatches ?? 'No grinder in our dataset matches that type and size within the tolerance you picked. Try widening it to ±2 mm.'}</p>
  {:else}
    <div class="groups">
      {#each grouped as g (g.key)}
        <section class="group">
          <h3>{g.size} mm {g.burrType === 'conical' ? (t?.conical ?? 'conical') : (t?.flat ?? 'flat')}</h3>
          <ul class="chips">
            {#each g.list as gr}
              <li><a class="chip chip--link" href={pageOf(gr.id)}>{gr.name}</a></li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
    <p class="note small">
      {t?.compatNote ?? "Matching on size and type alone doesn't confirm a burr will physically fit another grinder — the bolt pattern, drive shaft shape and burr carrier still have to match too, and those aren't in our dataset. Always check the manufacturer's own replacement part before buying."}
    </p>
  {/if}
</div>

<style>
  .finder {
    display: grid;
    gap: 1rem;
  }
  .finder__controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: end;
  }
  .field {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
    min-width: 0;
    flex: 1 1 10rem;
  }
  select {
    font: 500 1rem var(--font-sans);
    color: var(--espresso);
    background: var(--white);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.6rem 0.7rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }
  .chips {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    list-style: none;
    padding: 0;
    margin: 0.5rem 0 0;
  }
  .chip {
    font: 600 0.85rem var(--font-sans);
    padding: 0.4rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--white);
    color: var(--espresso);
    cursor: pointer;
  }
  .chip--link {
    text-decoration: none;
  }
  .groups {
    display: grid;
    gap: 1rem;
  }
  .group {
    background: var(--oat);
    border-radius: 8px;
    padding: 0.9rem 1rem;
  }
  .group h3 {
    margin: 0 0 0.5rem;
    font-size: 1rem;
  }
  .note {
    margin: 0;
  }
</style>
