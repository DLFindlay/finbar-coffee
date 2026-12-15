<script lang="ts">
  import { onMount } from 'svelte';
  import { STATE_HARDNESS, type HardnessClass } from '../lib/water-hardness';
  import { track, debounce } from '../lib/track';
  import type { Locale } from '../lib/i18n';
  import { stateNameFor, HARDNESS_CLASS_I18N } from '../lib/i18n-water-hardness';
  import { DESCALE_GENERATOR_STRINGS } from '../lib/i18n-strings';

  let { locale = undefined }: { locale?: Locale } = $props();
  const t = $derived(locale ? DESCALE_GENERATOR_STRINGS[locale] : undefined);
  const hardnessLabel = (c: HardnessClass) => (locale ? HARDNESS_CLASS_I18N[locale][c] : c);

  /** Midpoint months for each band's descale interval, per the descale-by-water-hardness guide. */
  const INTERVAL_MONTHS: Record<HardnessClass, { min: number; max: number; mid: number }> = {
    Soft: { min: 3, max: 6, mid: 4.5 },
    'Moderately hard': { min: 2, max: 3, mid: 2.5 },
    Hard: { min: 1, max: 2, mid: 1.5 },
    'Very hard': { min: 1, max: 1, mid: 1 },
  };

  const STATES = [...STATE_HARDNESS].sort((a, b) => a.state.localeCompare(b.state));
  const today = () => new Date().toISOString().slice(0, 10);

  let stateName = $state('California');
  let lastDescaled = $state(today());
  let copied = $state(false);

  const hardness = $derived(STATES.find((s) => s.state === stateName) ?? STATES[0]);
  const interval = $derived(INTERVAL_MONTHS[hardness.classification]);

  const nextDate = $derived.by(() => {
    const d = new Date(`${lastDescaled}T12:00:00Z`);
    d.setDate(d.getDate() + Math.round(interval.mid * 30.44));
    return d;
  });
  const daysUntil = $derived(Math.ceil((nextDate.getTime() - Date.now()) / 86_400_000));
  const overdue = $derived(daysUntil < 0);

  const DATE_LOCALE: Record<Locale, string> = { es: 'es-ES', de: 'de-DE', fr: 'fr-FR' };
  const fmt = (d: Date) =>
    d.toLocaleDateString(locale ? DATE_LOCALE[locale] : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const logUse = debounce((field: string) => {
    track('descale_generator_use', {
      state: stateName,
      classification: hardness.classification,
      edited_field: field,
      days_until: daysUntil,
    });
  });

  function syncUrl() {
    const p = new URLSearchParams({ state: stateName, last: lastDescaled });
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }

  function changed(field: string) {
    logUse(field);
    syncUrl();
  }

  function selectState(s: string) {
    stateName = s;
    track('descale_generator_state_select', { state: s });
    changed('state');
  }

  function onDate(e: Event) {
    const v = (e.currentTarget as HTMLInputElement).value;
    if (!v) return;
    lastDescaled = v;
    changed('last_descaled');
  }

  async function copyLink() {
    syncUrl();
    try {
      await navigator.clipboard.writeText(location.href);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      /* clipboard blocked; URL bar already holds the link */
    }
    track('descale_generator_link_copy', { state: stateName });
  }

  function addToCalendar() {
    const dt = nextDate.toISOString().slice(0, 10).replace(/-/g, '');
    const localizedState = locale ? stateNameFor(locale, stateName) : stateName;
    const localizedClass = hardnessLabel(hardness.classification).toLowerCase();
    const text = encodeURIComponent(t?.calendarEventTitle ?? 'Descale coffee machine');
    const details = encodeURIComponent(
      t
        ? t.calendarEventDetails(localizedState, localizedClass, interval.min, interval.max)
        : `Based on ${localizedState}'s typical water hardness (${localizedClass}): descale roughly every ${interval.min}–${interval.max} months.`,
    );
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dt}/${dt}&details=${details}`;
    track('descale_generator_calendar_add', { state: stateName });
    window.open(url, '_blank', 'noopener');
  }

  onMount(() => {
    // Pre-filled links, e.g. /descale-schedule-generator/?state=Texas&last=2026-11-01
    const q = new URLSearchParams(location.search);
    const s = q.get('state');
    if (s && STATES.some((st) => st.state === s)) stateName = s;
    const l = q.get('last');
    if (l && /^\d{4}-\d{2}-\d{2}$/.test(l)) lastDescaled = l;
    if (q.size) track('descale_generator_prefilled', { state: stateName });
  });
</script>

<div class="calc card">
  <div class="calc__inputs">
    <label class="field">
      <span>{t?.stateLabel ?? 'Your state'}</span>
      <select value={stateName} onchange={(e) => selectState(e.currentTarget.value)}>
        {#each STATES as s}
          <option value={s.state}>{locale ? stateNameFor(locale, s.state) : s.state}</option>
        {/each}
      </select>
    </label>
    <label class="field">
      <span>{t?.lastDescaledLabel ?? 'Last descaled'}</span>
      <input type="date" value={lastDescaled} max={today()} oninput={onDate} />
    </label>
  </div>

  <dl class="calc__out" aria-live="polite">
    <div>
      <dt>{t?.waterHardnessLabel ?? 'Water hardness'}</dt>
      <dd>{hardnessLabel(hardness.classification)}</dd>
      <dd class="sub">{hardness.mgL} mg/L ({hardness.gpg} gpg) median · <a href="/guides/water-hardness-by-state/">{t?.seeMap ?? 'see the map'}</a></dd>
    </div>
    <div class:overdue>
      <dt>{t?.nextDescaleLabel ?? 'Next descale'}</dt>
      <dd>{fmt(nextDate)}</dd>
      <dd class="sub">
        {#if overdue}
          {t ? t.daysOverdue(Math.abs(daysUntil)) : `${Math.abs(daysUntil)} days overdue`}
        {:else}
          {t ? t.daysUntil(daysUntil) : `in ${daysUntil} days`}
        {/if}
         · {t ? t.typicalInterval(interval.min, interval.max) : `typical interval ${interval.min}–${interval.max} months`}
      </dd>
    </div>
  </dl>

  <p class="note small">
    {t?.note ?? "This is a calendar estimate from your state's median water hardness, not a substitute for your machine's own built-in descale alert (if it has one and is set to your actual hardness) or for symptoms like slow flow, a machine that's slow to heat, or flat-tasting coffee, any of which mean descale now regardless of the date."}
  </p>

  <div class="calc__actions">
    <button class="btn" type="button" onclick={addToCalendar}>{t?.addToCalendar ?? 'Add reminder to Google Calendar'}</button>
    <button class="btn btn--ghost" type="button" onclick={copyLink}>{copied ? (t?.linkCopied ?? 'Link copied') : (t?.copyLink ?? 'Copy link')}</button>
  </div>
</div>

<style>
  .calc {
    display: grid;
    gap: 1rem;
  }
  .calc__inputs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }
  @media (max-width: 480px) {
    .calc__inputs {
      grid-template-columns: 1fr;
    }
  }
  .field {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
    min-width: 0;
  }
  select,
  input[type='date'] {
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
  .calc__out {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
    gap: 0.75rem;
    margin: 0;
  }
  .calc__out div {
    background: var(--oat);
    border-radius: 8px;
    padding: 0.8rem 0.9rem;
  }
  .calc__out div.overdue {
    background: color-mix(in srgb, var(--terracotta) 15%, var(--oat));
  }
  dt {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }
  dd {
    margin: 0.15rem 0 0;
    font: 650 1.35rem var(--font-serif);
    color: var(--espresso);
    font-variant-numeric: tabular-nums;
  }
  dd.sub {
    font: 400 0.8rem var(--font-sans);
    color: var(--muted);
  }
  .note {
    margin: 0;
  }
  .calc__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }
  .btn--ghost {
    background: transparent;
    border: 1px solid var(--line);
    color: var(--espresso);
  }
</style>
