/**
 * Loads and validates data/grinders.json at build time. Every grinder shown anywhere on the
 * site comes from here — never hardcode a grinder in a page or component.
 */
import { getImage } from 'astro:assets';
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

/**
 * Freshness check (docs/STRATEGY.md, "keeping data current"): warn at build time when a grinder's price
 * hasn't been re-checked in 90 days. A warning, not a failure, so a stale price never blocks a deploy;
 * the monthly data-check task picks these up.
 */
export const STALE_AFTER_DAYS = 90;
{
  const today = Date.parse(
    `${(typeof process !== 'undefined' && process.env?.FINBAR_BUILD_DATE) || new Date().toISOString().slice(0, 10)}T00:00:00Z`,
  );
  const stale = grinders.filter((g) => (today - Date.parse(`${g.price_checked}T00:00:00Z`)) / 864e5 > STALE_AFTER_DAYS);
  if (stale.length)
    console.warn(
      `\n[finbar] ${stale.length} grinder price(s) not checked in ${STALE_AFTER_DAYS}+ days: ${stale.map((g) => `${g.id} (${g.price_checked})`).join(', ')}\n`,
    );
}
export const hasGrinderData = grinders.length > 0;

/**
 * Icon per grinder: src/assets/grinders/{id}.png once generated (see docs/grinder-icon-prompts.md),
 * otherwise the category badge /images/grinders/_fallback-{category}.svg. The source PNGs are ~1024px,
 * so they go through astro:assets and ship as 40px WebP with a 2x variant (a few KB each, not ~400 KB).
 */
export type GrinderIcon = { src: string; srcset?: string };
const ICON_FILES = import.meta.glob<{ default: ImageMetadata }>('../assets/grinders/*.png', { eager: true });
const ICON_PX = 40;

async function buildIcon(g: Grinder): Promise<GrinderIcon> {
  const file = ICON_FILES[`../assets/grinders/${g.id}.png`];
  if (!file) return { src: `/images/grinders/_fallback-${g.category}.svg` };
  const img = await getImage({ src: file.default, width: ICON_PX, height: ICON_PX, densities: [1, 2], format: 'webp' });
  return { src: img.src, srcset: img.srcSet.attribute };
}
export const grinderIcons: Record<string, GrinderIcon> = Object.fromEntries(
  await Promise.all(grinders.map(async (g) => [g.id, await buildIcon(g)] as const)),
);
export function iconFor(g: Grinder): GrinderIcon {
  return grinderIcons[g.id];
}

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
