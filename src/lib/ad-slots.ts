/**
 * Maps this site's stable slot names (passed to <AdSlot id="…">) to the numeric ad-unit IDs AdSense
 * assigns when you create a display ad unit in the AdSense dashboard (Ads > By ad unit > Display ads).
 * Leave a slot unset until you've made its unit: AdSlot then renders only the reserved placeholder
 * space, never a broken/empty <ins>, so nothing can break from an unfilled mapping.
 *
 * To wire up a slot: AdSense dashboard → By ad unit → Display ads → create one named to match, copy
 * the data-ad-slot number it gives you, paste it here.
 */
export const AD_SLOT_IDS: Record<string, string> = {
  // 'guide-rail': '1234567890',
  // 'guide-end': '1234567890',
};
