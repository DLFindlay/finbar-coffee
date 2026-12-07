<script lang="ts">
  /**
   * Email capture, sent to a Formspree form (the provider the site already uses for submissions).
   * Renders nothing unless the page passes a form id, which pages only do when
   * PUBLIC_EMAIL_CAPTURE is "on" and the Privacy Policy covers it (owner approval, see STRATEGY.md).
   *
   * One list, "updates": new reviews and guides, offered below the calculators. The grinder quiz never
   * asks for an email (owner decision 2026-12-07): its result is shown on the page.
   */
  import { track } from '../lib/track';

  let {
    formId,
    list,
    heading,
    blurb,
    source = '',
  }: { formId: string; list: 'updates'; heading: string; blurb: string; source?: string } = $props();

  let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const action = $derived(`https://formspree.io/f/${formId}`);
  const uid = Math.random().toString(36).slice(2, 8);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    status = 'sending';
    try {
      const res = await fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      status = 'sent';
      track('email_capture_sent', { list, source });
    } catch {
      status = 'error';
      track('email_capture_error', { list, source });
    }
  }
</script>

{#if formId}
  <section class="capture" aria-labelledby={`cap-${uid}`}>
    {#if status === 'sent'}
      <p role="status"><strong>Thanks.</strong> Check your inbox to confirm.</p>
    {:else}
      <h2 id={`cap-${uid}`}>{heading}</h2>
      <p class="small">{blurb}</p>
      <form method="POST" {action} onsubmit={submit}>
        <input type="hidden" name="list" value={list} />
        <input type="hidden" name="_subject" value="New subscriber" />
        {#if source}<input type="hidden" name="source" value={source} />{/if}
        <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="visually-hidden" aria-hidden="true" />
        <div class="row">
          <label class="field">
            <span>Email</span>
            <input name="email" type="email" required autocomplete="email" inputmode="email" />
          </label>
          <button class="btn" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Subscribe'}
          </button>
        </div>
        <p class="small muted">
          We use your email only for this. Unsubscribe any time. <a href="/privacy/">Privacy policy</a>.
        </p>
        {#if status === 'error'}
          <p class="small err" role="alert">That didn’t send. Please try again in a minute.</p>
        {/if}
      </form>
    {/if}
  </section>
{/if}

<style>
  .capture { border: 1px solid var(--line); border-radius: 12px; padding: 1rem 1.1rem; background: var(--white); margin: 1.5rem 0; }
  h2 { font-size: 1.15rem; margin: 0 0 0.25rem; }
  .row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: end; }
  .field { display: grid; gap: 0.3rem; flex: 1 1 14rem; min-width: 0; font-size: 0.85rem; font-weight: 600; color: var(--muted); }
  .field input { min-height: 44px; }
  .btn { min-height: 44px; }
  .check { display: flex; gap: 0.5rem; align-items: center; margin-top: 0.6rem; min-height: 44px; font-size: 0.9rem; }
  .check input { width: 1.25rem; height: 1.25rem; }
  .err { color: var(--terracotta-dark); }
</style>
