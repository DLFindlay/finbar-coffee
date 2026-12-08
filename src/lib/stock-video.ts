import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Ambient/decorative stock video (Pexels License: free for commercial use, no attribution required).
 * Unlike stock.ts's photos, Astro's image pipeline (astro:assets) doesn't process video, so these live
 * directly under public/videos/{name}.mp4 and are referenced by a plain <video src="/videos/{name}.mp4">
 * path rather than an import. A slot whose file isn't committed yet simply renders nothing (same
 * degrade-gracefully behavior as stockImage in stock.ts).
 *
 * Sourced the same way as stock photos: Pexels via Chrome, never reused elsewhere on the site.
 */
export const STOCK_VIDEO_SLOTS = {
  'home/hero-grinder': 'Close-up of coffee beans in a grinder hopper, warm-toned, ambient loop',
} as const;

export type StockVideoSlot = keyof typeof STOCK_VIDEO_SLOTS;

export function stockVideo(slot: StockVideoSlot): string | undefined {
  const relPath = `videos/${slot}.mp4`;
  return existsSync(join(process.cwd(), 'public', relPath)) ? `/${relPath}` : undefined;
}
