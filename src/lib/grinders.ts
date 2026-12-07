/**
 * Loads and validates data/grinders.json at build time. Every grinder shown anywhere on the
 * site comes from here — never hardcode a grinder in a page or component.
 */
import fs from 'node:fs';
import { grindersFileSchema, type Grinder, type MicronRange } from './grinder-schema';
import { BANDS, type Band } from './brew-methods';

// import.meta.glob returns {} when the file does not exist, so a missing dataset degrades to
// empty states with a loud build warning, while a present-but-invalid dataset fails the build.
const files = import.meta.glob<{ default: unknown }>('/data/grinders.json', { eager: true });
const raw = files['/data/grinders.json']?.default;

function load(): Grinder[] {
  if (raw === undefined) {
    console.warn(
      '\n[finbar] data/grinders.json not found — grinder tools and lists will render empty states.\n',
    );
    return [];
  }
  const parsed = grindersFileSchema.safeParse(raw);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((issue) => {
      const [index, ...rest] = issue.path;
      const id =
        typeof index === 'number' && Array.isArray(raw) ? (raw[index] as { id?: string })?.id : undefined;
      return `  • grinder ${id ? `"${id}"` : `#${String(index)}`} → ${rest.join('.') || '(root)'}: ${issue.message}`;
    });
    throw new Error(`data/grinders.json failed validation:\n${lines.join('\n')}`);
  }
  return parsed.data;
}

export const grinders: Grinder[] = load().sort((a, b) => a.price_usd - b.price_usd);
export const hasGrinderData = grinders.length > 0;

/**
 * Icon per grinder: /images/grinders/{id}.png once generated (see docs/grinder-icon-prompts.md),
 * otherwise the category badge /images/grinders/_fallback-{category}.svg. Resolved at build time.
 */
export function iconFor(g: Grinder): string {
  return fs.existsSync(`public/images/grinders/${g.id}.png`)
    ? `/images/grinders/${g.id}.png`
    : `/images/grinders/_fallback-${g.category}.svg`;
}
export const grinderIcons: Record<string, string> = Object.fromEntries(grinders.map((g) => [g.id, iconFor(g)]));

export function displayName(g: Grinder): string {
  if (!g.brand) return g.model;
  return g.model.toLowerCase().startsWith(g.brand.toLowerCase()) ? g.model : `${g.brand} ${g.model}`;
}

export function rangeFor(g: Grinder, band: Band): MicronRange | null {
  return g[BANDS[band].field];
}

/** Grinders with a non-null range for the given band. */
export function grindersFor(band: Band): Grinder[] {
  return grinders.filter((g) => rangeFor(g, band) !== null);
}

/** Most recent price_checked date across the dataset (used as the dataset's dateModified). */
export const datasetModified: string | undefined = grinders
  .map((g) => g.price_checked)
  .sort()
  .at(-1);
