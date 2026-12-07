/**
 * Keep a tool's settings in the page URL (?a=1&b=2), so any setup can be bookmarked, shared or saved
 * with <SaveSetup>. Read once on mount; write with history.replaceState (no new history entries, no
 * reload). Parsers must validate: a hand-edited or stale link falls back to the tool's defaults.
 */
export function readParams(): URLSearchParams | null {
  if (typeof location === 'undefined' || !location.search) return null;
  return new URLSearchParams(location.search);
}

export function writeParams(values: Record<string, string | number>) {
  if (typeof history === 'undefined') return;
  const p = new URLSearchParams(Object.entries(values).map(([k, v]) => [k, String(v)]));
  history.replaceState(history.state, '', `${location.pathname}?${p}`);
}

/** A finite number from a param, clamped to [min, max]; undefined if missing or invalid. */
export function num(p: URLSearchParams, key: string, min: number, max: number): number | undefined {
  const raw = p.get(key);
  if (raw == null || raw === '') return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : undefined;
}
