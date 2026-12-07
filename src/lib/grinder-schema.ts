/**
 * Zod schema for data/grinders.json — the single source of truth for every grinder on the site.
 *
 * Field names match the dataset as committed (32 grinders, 2026-12-07). Changing a field here is a
 * data-schema change: update data/grinders.json in the same commit.
 *
 * A bad data point is a build failure, not a live bug: `astro build` throws with the exact
 * grinder id, field and rule that failed.
 */
import { z } from 'zod';

export const CATEGORIES = ['hand', 'single-dose', 'hopper-electric'] as const;
export const BURR_TYPES = ['conical', 'flat'] as const;
export const ADJUSTMENTS = ['stepless', 'stepped-clicks', 'numbered-dial', 'hybrid'] as const;

/** Micron bounds sanity limits. Coarsest practical cold-brew grind is well under 2,000 µm. */
const MIN_UM = 50;
const MAX_UM = 2000;

/**
 * A micron range. Accepts either [min, max] or { min, max } in the JSON and normalises
 * to { min, max }. null means "this grinder is not suited to this range" (a deliberate,
 * documented edge case in the dataset — e.g. Baratza Encore has espresso_um: null).
 */
const micronRange = z
  .union([
    z.tuple([z.number(), z.number()]),
    z.object({ min: z.number(), max: z.number() }),
  ])
  .transform((r) => (Array.isArray(r) ? { min: r[0], max: r[1] } : r))
  .refine((r) => r.min >= MIN_UM && r.max <= MAX_UM, {
    message: `micron range must sit within ${MIN_UM}–${MAX_UM} µm`,
  })
  .refine((r) => r.min < r.max, { message: 'micron range min must be less than max' })
  .nullable();

export const grinderSchema = z.object({
  /** URL-safe slug, e.g. "baratza-encore-esp". Also the icon filename (src/assets/grinders/{id}.png) and the key in data/affiliate-links.json */
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id must be a lowercase kebab-case slug'),
  brand: z.string().min(1).optional(),
  /** Full model name including version/generation, e.g. "DF54 V4". */
  model: z.string().min(1),
  category: z.enum(CATEGORIES),
  burr_type: z.enum(BURR_TYPES),
  burr_size_mm: z.number().min(20).max(110),
  /** hybrid = stepped macro adjustment plus a stepless or micro ring (e.g. Baratza Sette 270). */
  adjustment_type: z.enum(ADJUSTMENTS),
  /** Price in USD at price_checked. */
  price_usd: z.number().positive().max(10000),
  price_currency: z.string().length(3),
  /** ISO date the price was last verified. */
  price_checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'price_checked must be YYYY-MM-DD'),
  espresso_um: micronRange,
  filter_um: micronRange,
  coarse_um: micronRange,
  step_note: z.string().optional(),
  best_for: z.array(z.string()).default([]),
});

export const grindersFileSchema = z
  .array(grinderSchema)
  .superRefine((list, ctx) => {
    const seen = new Set<string>();
    list.forEach((g, i) => {
      if (seen.has(g.id)) {
        ctx.addIssue({ code: 'custom', path: [i, 'id'], message: `duplicate grinder id "${g.id}"` });
      }
      seen.add(g.id);
    });
  });

export type Grinder = z.output<typeof grinderSchema>;
export type MicronRange = NonNullable<Grinder['espresso_um']>;
export type Category = (typeof CATEGORIES)[number];
export type BurrType = (typeof BURR_TYPES)[number];
export type Adjustment = (typeof ADJUSTMENTS)[number];
