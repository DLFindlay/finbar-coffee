<script lang="ts">
  import { units, setUnits } from '../lib/unit-store';
  let { source = 'unknown' }: { source?: string } = $props();
</script>

<div class="toggle" role="group" aria-label="Units">
  <span class="toggle__label">Units</span>
  <button type="button" aria-pressed={$units === 'us'} onclick={() => setUnits('us', source)}>
    US <span class="hint">°F · oz</span>
  </button>
  <button type="button" aria-pressed={$units === 'metric'} onclick={() => setUnits('metric', source)}>
    Metric <span class="hint">°C · g</span>
  </button>
</div>

<style>
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: var(--oat-deep);
    border-radius: 999px;
    padding: 0.25rem;
    font-size: 0.9rem;
  }
  .toggle__label {
    padding: 0 0.5rem 0 0.6rem;
    color: var(--muted);
    font-weight: 600;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  button {
    border: 0;
    background: transparent;
    color: var(--espresso);
    font: 600 0.9rem var(--font-sans);
    padding: 0.4rem 0.85rem;
    border-radius: 999px;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    background: var(--espresso);
    color: var(--oat);
  }
  .hint {
    font-weight: 400;
    opacity: 0.75;
    font-size: 0.8rem;
  }
</style>
