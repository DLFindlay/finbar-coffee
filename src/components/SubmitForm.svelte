<script lang="ts">
  import { track } from '../lib/track';
  let { formspreeId, email }: { formspreeId: string; email: string } = $props();

  let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');
  let kind = $state('article');
  const action = $derived(`https://formspree.io/f/${formspreeId}`);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    status = 'sending';
    try {
      const res = await fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      status = 'sent';
      form.reset();
      track('submission_form_sent', { submission_type: kind });
    } catch {
      status = 'error';
      track('submission_form_error', { submission_type: kind });
    }
  }
</script>

{#if status === 'sent'}
  <div class="card done" role="status">
    <h2>Thanks, that’s with us.</h2>
    <p>We read every submission and reply to pitches within about two weeks. Corrections are checked against sources before anything changes.</p>
  </div>
{:else}
  <form class="card" method="POST" {action} onsubmit={submit}>
    <label>
      <span>What are you sending?</span>
      <select name="submission_type" bind:value={kind}>
        <option value="article">Article pitch or guest post</option>
        <option value="correction">Correction to a page or grinder</option>
        <option value="grinder-data">Grinder data or settings</option>
        <option value="other">Something else</option>
      </select>
    </label>
    <div class="row">
      <label><span>Your name</span><input name="name" required autocomplete="name" /></label>
      <label><span>Email</span><input name="email" type="email" required autocomplete="email" /></label>
    </div>
    {#if kind === 'article'}
      <label><span>Proposed topic or headline</span><input name="topic" required /></label>
      <label>
        <span>About you, for your author bio</span>
        <textarea name="bio" rows="3" placeholder="Your coffee background, gear, credentials (e.g. Q Grader, barista, roaster), and links you’d like credited."></textarea>
      </label>
      <label><span>Outline or writing sample (paste text or a link)</span><textarea name="message" rows="7" required></textarea></label>
    {:else}
      <label><span>Page or grinder this is about</span><input name="topic" placeholder="e.g. /grind-size-chart/ or a grinder name" /></label>
      <label><span>Details, with a source if you have one</span><textarea name="message" rows="7" required></textarea></label>
    {/if}
    <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="visually-hidden" aria-hidden="true" />
    <label class="check">
      <input type="checkbox" name="terms_accepted" value="yes" required />
      <span>I agree to the <a href="/terms/">terms for user submissions</a> and the <a href="/privacy/">privacy policy</a>.</span>
    </label>
    <button class="btn btn--accent" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send'}</button>
    {#if status === 'error'}
      <p class="err" role="alert">That didn’t send. Please try again, or email <a href={`mailto:${email}`}>{email}</a>.</p>
    {/if}
  </form>
{/if}

<style>
  form {
    display: grid;
    gap: 1rem;
  }
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  @media (max-width: 560px) {
    .row {
      grid-template-columns: 1fr;
    }
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--espresso);
  }
  input:not([type='checkbox']),
  select,
  textarea {
    font: 400 1rem var(--font-sans);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.6rem 0.7rem;
    background: var(--white);
    color: var(--ink);
    width: 100%;
  }
  .check {
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
    font-weight: 400;
  }
  .check input {
    margin-top: 0.3rem;
    accent-color: var(--terracotta);
  }
  button {
    justify-self: start;
  }
  .err {
    color: var(--terracotta-dark);
    margin: 0;
  }
</style>
