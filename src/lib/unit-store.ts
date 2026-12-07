/**
 * Site-wide unit preference. Defaults to US customary; the choice persists in localStorage and
 * stays in sync across every island on the page and across open tabs.
 */
import { writable } from 'svelte/store';
import type { UnitSystem } from './units';
import { track } from './track';

const KEY = 'finbar:units';

function initial(): UnitSystem {
  if (typeof localStorage === 'undefined') return 'us';
  try {
    return localStorage.getItem(KEY) === 'metric' ? 'metric' : 'us';
  } catch {
    return 'us';
  }
}

export const units = writable<UnitSystem>(initial());

export function setUnits(next: UnitSystem, source: string) {
  units.set(next);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: preference just won't persist */
  }
  track('unit_toggle', { unit_system: next, tool: source });
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) units.set(e.newValue === 'metric' ? 'metric' : 'us');
  });
}
