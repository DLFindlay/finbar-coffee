/**
 * Engagement events. Pushed to the GTM dataLayer, where GA4 event tags pick them up
 * (each event name needs a Custom Event trigger + GA4 Event tag in container GTM-P5CHJVKX).
 * A privacy-first analytics tool (Plausible/Fathom) is deliberately not wired yet; when one is
 * chosen, forward events to it from this one function.
 */
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function track(event: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

/** Returns a function that only fires `fn` after `ms` of quiet — for typing-driven inputs. */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms = 1200) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
