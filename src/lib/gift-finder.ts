/**
 * Coffee gift finder: a small decision tree over grinders.json price bands, plus a hand-written set
 * of non-grinder gift ideas. The grinder side reuses the same dataset every other tool reads from
 * (never a hardcoded model); the non-grinder ideas are generic categories, not specific tracked
 * products, so they don't need their own price-check cadence the way a named grinder does.
 */
import type { Category } from './grinder-schema';

export type Budget = 'under-50' | '50-150' | '150-350' | '350-plus';
export type Recipient = 'new-to-good-coffee' | 'already-serious' | 'minimalist-traveler' | 'treat-them';

export const BUDGETS: { id: Budget; label: string; min: number; max: number }[] = [
  { id: 'under-50', label: 'Under $50', min: 0, max: 50 },
  { id: '50-150', label: '$50 to $150', min: 50, max: 150 },
  { id: '150-350', label: '$150 to $350', min: 150, max: 350 },
  { id: '350-plus', label: '$350 and up', min: 350, max: Infinity },
];

export const RECIPIENTS: { id: Recipient; label: string; hint: string }[] = [
  { id: 'new-to-good-coffee', label: 'Just getting into good coffee', hint: 'Drinks pre-ground or a pod machine now' },
  { id: 'already-serious', label: 'Already has a grinder they love', hint: 'Needs an upgrade or an accessory, not a first grinder' },
  { id: 'minimalist-traveler', label: 'Minimalist or frequent traveler', hint: 'Small kitchen, carry-on, or a camping kit' },
  { id: 'treat-them', label: 'Treat them, budget’s not the point', hint: 'Looking for the best of whatever fits' },
];

/** Grinder categories that fit each recipient, in priority order. */
const CATEGORY_FIT: Record<Recipient, Category[]> = {
  'new-to-good-coffee': ['hopper-electric', 'hand'],
  'already-serious': ['single-dose', 'hopper-electric'],
  'minimalist-traveler': ['hand'],
  'treat-them': ['single-dose', 'hopper-electric', 'hand'],
};

export interface GiftGrinder {
  id: string;
  name: string;
  category: Category;
  price_usd: number;
  best_for: string[];
}

export function matchGrinders(grinders: GiftGrinder[], budget: Budget, recipient: Recipient, limit = 3): GiftGrinder[] {
  const b = BUDGETS.find((x) => x.id === budget)!;
  const fit = CATEGORY_FIT[recipient];
  const inBudget = grinders.filter((g) => g.price_usd <= b.max && g.price_usd >= b.min * 0.5);
  const ranked = [...inBudget].sort((x, y) => {
    const fx = fit.indexOf(x.category);
    const fy = fit.indexOf(y.category);
    const rx = fx === -1 ? fit.length : fx;
    const ry = fy === -1 ? fit.length : fy;
    if (rx !== ry) return rx - ry;
    return y.price_usd - x.price_usd; // within a category, the pricier (closer to budget ceiling) first
  });
  return ranked.slice(0, limit);
}

export interface NonGrinderGift {
  id: string;
  budget: Budget;
  name: string;
  note: string;
}

/** Hand-written, non-grinder ideas: generic categories rather than a specific tracked product. */
export const NON_GRINDER_GIFTS: NonGrinderGift[] = [
  { id: 'scale', budget: 'under-50', name: 'A digital coffee scale (0.1 g resolution)', note: 'The single cheapest upgrade to a better, more repeatable cup; pairs with our ratio calculator.' },
  { id: 'canister', budget: 'under-50', name: 'An airtight storage canister with a one-way valve', note: 'Lets roasted beans off-gas CO2 without letting air back in, which keeps them fresher longer.' },
  { id: 'kettle', budget: '50-150', name: 'A gooseneck kettle', note: 'A thin, controllable pour matters more for pour-over than almost any other single accessory.' },
  { id: 'subscription', budget: '50-150', name: 'A subscription to a specialty roaster', note: 'Several months of fresh, roast-dated beans; look for one that states a roast date on the bag.' },
  { id: 'manual-espresso', budget: '150-350', name: 'A manual espresso or moka-adjacent brewer for small kitchens', note: 'A lever or moka-style brewer gives espresso-style concentration without a full machine’s footprint.' },
  { id: 'wdt-kit', budget: '150-350', name: 'A WDT tool and puck-prep kit', note: 'Needle distribution and a precision tamper matter more to shot consistency than most people expect for the price.' },
  { id: 'single-boiler', budget: '350-plus', name: 'A single-boiler espresso machine', note: 'The point where a real machine, not just a grinder, becomes the better gift for someone serious about espresso.' },
  { id: 'course', budget: '350-plus', name: 'A professional cupping or barista course', note: 'An experience gift rather than equipment, for someone who already owns the gear and wants the skill.' },
];

export function nonGrinderGiftsFor(budget: Budget): NonGrinderGift[] {
  return NON_GRINDER_GIFTS.filter((g) => g.budget === budget);
}
