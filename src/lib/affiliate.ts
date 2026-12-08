/**
 * Retailer map: which stores sell a product in each region, and how to build a tracked link to them.
 * Data lives in data/affiliate-links.json (validated here at build time; a bad entry fails the build).
 *
 * Tracking IDs come from env vars and are optional. Without them every link still works, just
 * untagged: Amazon wants links live on the site before it approves an Associates account, so the
 * links ship first and the tags are switched on later with no code change.
 *   PUBLIC_AMAZON_TAG_US   e.g. finbarcoffee-20    (Amazon Associates US)
 *   PUBLIC_AMAZON_TAG_UK   e.g. finbarcoffee-21    (Amazon Associates UK)
 *   PUBLIC_AMAZON_TAG_EU   e.g. finbarcoffee-22    (Amazon Associates DE/EU — amazon.de is the EU host)
 *   PUBLIC_AWIN_PUBLISHER_ID  numeric Awin publisher ID
 */
import { z } from 'zod';
import { REGION_IDS, REGIONS, type RegionId } from './regions';
import { grinders, displayName } from './grinders';

const offerSchema = z
  .object({
    region: z.enum(REGION_IDS),
    retailer: z.enum(['amazon', 'awin', 'direct']),
    /** Store name shown on the link, e.g. "Amazon", "Whittard". Defaults to "Amazon" for amazon offers. */
    store: z.string().min(1).optional(),
    /** Amazon product ID. Without it the link is an Amazon search for the product name. */
    asin: z.string().regex(/^[A-Z0-9]{10}$/, 'asin must be 10 uppercase letters/digits').optional(),
    /** Search words for an Amazon search link, when the product's own name is wrong for this store. */
    query: z.string().min(2).optional(),
    /** Retailer product page (awin and direct offers). */
    url: z.url().optional(),
    /** Awin advertiser (merchant) ID, from the programme page in Awin. */
    awin_mid: z.string().regex(/^\d+$/, 'awin_mid must be numeric').optional(),
    /**
     * Display price for this region, e.g. "£45.99" or "$49.99". Manually maintained — there's no live
     * price feed (scraping retailer prices breaks their terms of service), so this is only as current
     * as the last person who checked the retailer's page. Omit rather than guess; no price renders
     * when unset. Re-check periodically, since prices (especially on Amazon) drift.
     */
    price: z.string().min(1).optional(),
  })
  .superRefine((o, ctx) => {
    if (o.retailer !== 'amazon' && !o.url) ctx.addIssue({ code: 'custom', message: `${o.retailer} offers need a url` });
    if (o.retailer !== 'amazon' && !o.store) ctx.addIssue({ code: 'custom', message: `${o.retailer} offers need a store name` });
    if (o.retailer === 'awin' && !o.awin_mid) ctx.addIssue({ code: 'custom', message: 'awin offers need awin_mid' });
    if (o.retailer === 'amazon' && o.url) ctx.addIssue({ code: 'custom', message: 'amazon offers use asin or query, not url' });
  });

const fileSchema = z.object({
  $comment: z.string().optional(),
  products: z.record(
    z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    z.object({
      /** Needed only when the key is not a grinder id in data/grinders.json. */
      name: z.string().min(1).optional(),
      offers: z.array(offerSchema).min(1),
    }),
  ),
});

export type Offer = z.output<typeof offerSchema>;
/** What a page needs to render one buy link for one region. */
export type ResolvedOffer = { href: string; store: string; retailer: Offer['retailer']; price?: string };
export type RegionalOffers = Partial<Record<RegionId, ResolvedOffer>>;

const files = import.meta.glob<{ default: unknown }>('/data/affiliate-links.json', { eager: true });
const raw = files['/data/affiliate-links.json']?.default ?? { products: {} };
const parsed = fileSchema.safeParse(raw);
if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  • ${i.path.join('.')}: ${i.message}`);
  throw new Error(`data/affiliate-links.json failed validation:\n${lines.join('\n')}`);
}
const PRODUCTS = parsed.data.products;
const GRINDER_NAME = new Map(grinders.map((g) => [g.id, displayName(g)]));
for (const [id, p] of Object.entries(PRODUCTS)) {
  if (!p.name && !GRINDER_NAME.has(id)) {
    throw new Error(`data/affiliate-links.json: "${id}" is not a grinder id, so it needs a "name"`);
  }
}

const env = import.meta.env;
const AMAZON_TAG: Record<RegionId, string | undefined> = {
  us: env.PUBLIC_AMAZON_TAG_US?.trim() || undefined,
  uk: env.PUBLIC_AMAZON_TAG_UK?.trim() || undefined,
  eu: env.PUBLIC_AMAZON_TAG_EU?.trim() || undefined,
};
const AWIN_ID = env.PUBLIC_AWIN_PUBLISHER_ID?.trim() || undefined;

function amazonUrl(o: Offer, name: string): string {
  const host = REGIONS[o.region].amazonHost;
  const url = o.asin ? new URL(`https://${host}/dp/${o.asin}`) : new URL(`https://${host}/s`);
  if (!o.asin) url.searchParams.set('k', o.query ?? `${name} coffee grinder`);
  const tag = AMAZON_TAG[o.region];
  if (tag) url.searchParams.set('tag', tag);
  return url.toString();
}

function awinUrl(o: Offer): string {
  if (!AWIN_ID) return o.url!;
  const url = new URL('https://www.awin1.com/cread.php');
  url.searchParams.set('awinmid', o.awin_mid!);
  url.searchParams.set('awinaffid', AWIN_ID);
  url.searchParams.set('ued', o.url!);
  return url.toString();
}

export function resolveOffer(o: Offer, name: string): ResolvedOffer {
  const href = o.retailer === 'amazon' ? amazonUrl(o, name) : o.retailer === 'awin' ? awinUrl(o) : o.url!;
  return { href, store: o.store ?? (o.retailer === 'amazon' ? 'Amazon' : o.retailer), retailer: o.retailer, price: o.price };
}

/** One offer per region (the first listed wins, so list the best-paying store first). */
export function offersFor(productId: string): RegionalOffers {
  const p = PRODUCTS[productId];
  if (!p) return {};
  const name = p.name ?? GRINDER_NAME.get(productId)!;
  const out: RegionalOffers = {};
  for (const o of p.offers) out[o.region] ??= resolveOffer(o, name);
  return out;
}

export function hasOffers(productId: string): boolean {
  return productId in PRODUCTS;
}
