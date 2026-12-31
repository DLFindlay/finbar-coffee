# Finbar Coffee

finbarcoffee.com: grinder comparison, grind size chart + converter, coffee-to-water ratio calculator, and a
flavor-based brew recipe finder.
Astro + Svelte islands + TypeScript, static output, hosted on Netlify. Project brief: [`docs/STRATEGY.md`](docs/STRATEGY.md).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check (astro check) + static build to dist/
```

## Grinder data

`data/grinders.json` is the single source of truth for every grinder on the site. It is validated at build
time against the Zod schema in `src/lib/grinder-schema.ts`:

- **Missing file:** the build succeeds with a warning and the grinder tools show empty states.
- **Invalid file:** the build fails and lists each bad grinder id, field and rule.

Never hardcode a grinder in a page or component. Read from `src/lib/grinders.ts`.
Micron ranges accept either `[min, max]` or `{ "min": n, "max": n }`, and `null` means the grinder doesn't cover that range.
Grinder icons go in `src/assets/grinders/{id}.png`; the build resizes them to 40px WebP (1x/2x).

## Environment variables

Set these in Netlify (Site configuration → Environment variables) and in a local `.env` (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `PUBLIC_SITE_URL` | Optional override of the canonical origin. The default lives in `src/lib/site-url.mjs` (currently `https://finbar-coffee.netlify.app`); canonical tags, sitemap, robots.txt, llms.txt, JSON-LD, OG images and IndexNow all follow it. To move to finbarcoffee.com once it's attached in Netlify, change that one line. |
| `PUBLIC_GTM_ID` | Google Tag Manager container (default `GTM-P5CHJVKX`) |
| `PUBLIC_FORMSPREE_ID` | Formspree form id for `/submit/`; without it the page shows an email fallback |

## Cookie consent

GTM (and so GA4) is **not loaded** until a visitor clicks *Accept analytics* in the banner
(`src/components/ConsentBanner.astro`). Until then, or after *Reject*, no request goes to googletagmanager.com and no
cookie is set; the site works the same either way. The choice is stored in `localStorage` (`finbar:consent`) for
~6 months, then the banner asks again. *Cookie settings* in the footer reopens it; withdrawing consent deletes the
`_ga*` cookies and reloads the page so GTM stops. Consent Mode v2 defaults are all `denied` as a second safeguard.
Events below are pushed to `dataLayer` regardless, but nothing reads them unless GTM has loaded.

## Analytics events (GTM dataLayer)

GA4 runs inside the GTM container. Tools push these events to `window.dataLayer`. For each one you want in GA4,
create a **Custom Event trigger** plus a **GA4 Event tag** in GTM:

| Event | Params |
| --- | --- |
| `ratio_calculator_use` (debounced 1.2 s) | `method`, `edited_field`, `ratio`, `dose_g`, `water_ml`, `unit_system` |
| `ratio_method_select` | `method`, `unit_system` |
| `ratio_calculator_prefilled` | `method` |
| `ratio_link_copy` | `method` |
| `unit_toggle` | `unit_system`, `tool` |
| `grinder_filter_change` | `filter`, `value`, `results_count` |
| `grinder_filter_no_results` | `filter`, `value` |
| `grinder_filter_reset` | none |
| `grinder_sort_change` | `sort` |
| `grinder_compare_add` / `grinder_compare_remove` | `grinder_id`, `compare_count` |
| `grind_chart_method_select` | `method`, `unit_system` |
| `grind_converter_use` (debounced) | `from_grinder`, `band`, `position`, `microns`, `matches` |
| `submission_form_sent` / `submission_form_error` | `submission_type` |
| `page_feedback` | `helpful` (yes/no), `page_path` |
| `grinder_note_open` | `grinder_id` |
| `caffeine_calculator_use` (debounced) | `total_mg`, `drinks`, `rows`, `over_reference`, `unit_system` |
| `caffeine_drink_select` / `caffeine_drink_add` | `drink` / `rows` |
| `cost_per_cup_use` (debounced) | `edited_field`, `method`, `dose_g`, `cost_per_cup_a`, `cost_per_cup_b`, `unit_system` |
| `cost_per_cup_method_select` | `method` |
| `cold_brew_dilution_use` (debounced) | `edited_field`, `concentrate_ml`, `brew_ratio`, `dilution`, `diluent`, `servings`, `unit_system` |
| `flavor_brew_flavor_select` / `flavor_brew_taste_select` / `flavor_brew_method_select` | `flavor`, `taste`, `method`, `well_suited` |
| `flavor_brew_use` (debounced) / `flavor_brew_prefilled` | `flavor`, `taste`, `method`, `dose_g`, `water_g`, `ratio`, `unit_system` |
| `flash_brew_toggle` / `flash_brew_use` | `on`, `ice_pct` |
| `grind_suggestion_grinder_select` | `grinder_id` |
| `flavor_brew_recipe_link_click` | `method`, `to` |
| `troubleshoot_symptom_select` | `symptom`, `method` |
| `water_cooling_use` (debounced) | `volume_ml`, `vessel`, `target_f`, `unit_system` |
| `brew_history_log` | `method`, `flavor`, `taste`, `rating` |
| `affiliate_click` | `retailer`, `product`, `page_path` |
| `floating_cta_click` / `floating_cta_dismiss` | `page_path` |

No privacy-first analytics (Plausible/Fathom) is wired yet. When one is chosen, forward events from `src/lib/track.ts`.

## Images

- Grinder icons: `src/assets/grinders/{id}.png` if present (resized by astro:assets), else `public/images/grinders/_fallback-{category}.svg`.
- Brew-method icons: `public/images/icons/brew-methods/*.svg`.
- Stock photos (Pexels License): drop originals in `src/assets/stock/` using these names (any of .jpg/.png/.webp),
  run `npm run stock` to cap them at 2400px, and commit. Astro builds responsive AVIF/WebP. A missing photo is simply
  left out of its page.

  | File | Used on |
  |---|---|
  | `home/pour-over-hero` | Homepage hero |
  | `about/barista-tamping` | /about/ |
  | `brew-methods/espresso`, `brew-methods/v60` | /guides/espresso-vs-pour-over-grind/ |
  | `brew-methods/moka-pot`, `brew-methods/aeropress`, `brew-methods/french-press` | /grind-size-chart/ |

## Staged discovery for new pages

New pages carry a `live` date in `src/lib/pages.ts` (`STAGE`). Before that date the page is built and reachable
by URL, but it is left out of the sitemap, RSS, llms.txt, related-links cards and every internal link (including
author bylines). Each build compares against today's date (UTC), so **a rebuild on each stage date publishes the
next stage**: trigger a deploy in Netlify on those days (Deploys → Trigger deploy), or point a scheduled job at a
Netlify build hook. Preview any stage locally with `FINBAR_BUILD_DATE=2026-12-13 npm run build`.

| Date | What goes live | Linked from (already-indexed pages only) | Then |
|---|---|---|---|
| Dec 7 (Day 1) | `/caffeine-calculator/` | Homepage tools, espresso vs. pour-over, coffee-to-water ratio guide | Search Console → URL Inspection → Request indexing |
| Dec 9 (Day 3) | `/cost-per-cup-calculator/` | Best coffee grinders, ratio calculator page, homepage | Rebuild, then URL Inspection |
| Dec 12 (Day 6) | `/cold-brew-dilution-calculator/` | Ratio calculator (cold brew method card + page), homepage | Rebuild, then URL Inspection |
| Dec 13 (Day 7) | `/authors/`, `/authors/finbar/` | Every byline and "Maintained by" line; /about/ masthead | Rebuild, then URL Inspection |

New pages link out only to existing pages, never to each other before both are live. `/about/#finbar` stays
in place, so old inbound links keep working.

## Ads and affiliate links

- `AdSlot` (`src/components/AdSlot.astro`) reserves its space before any ad loads (300×600 rail, or a 280px
  inline unit), so a late ad can't shift the layout. Slots sit only on guides: a sticky outer rail on wide screens
  and one unit after the article. They never go on tool pages or beside a calculator. They render nothing until
  `PUBLIC_ADS_ENABLED=true`; `npm run dev` shows them as placeholders. Label: "Advertisement".
- `AffiliateLink` adds `rel="sponsored nofollow"`, a "↗" and, on the first affiliate link of each page, an
  "(affiliate)" marker linking to the disclosure. It is deliberately different from the "Advertisement" label.

## Deploy (Netlify CLI)

```bash
npm install -g netlify-cli
```

```bash
netlify login
```

```bash
netlify init --manual    # or: netlify link, if the site already exists
```

```bash
npm run build && netlify deploy --dir=dist
```

```bash
netlify deploy --dir=dist --prod
```

Run the last command only after checking the draft URL. After each production deploy, ping search engines with `npm run indexnow`
(IndexNow: Bing and other participating engines; the key file is `public/<key>.txt` and must be live). `netlify.toml` holds the build settings, cache headers and the `/calc` → calculator redirect.

## URLs

| Path | Page |
| --- | --- |
| `/grinders/` | Grinder comparison and filter tool |
| `/grind-size-chart/` | Grind size chart, grind spectrum, grinder converter |
| `/coffee-ratio-calculator/` | Ratio calculator (prefill: `?method=aeropress&dose=15&ratio=14`, dose in grams; `/calc` redirects here) |
| `/brew-recipe-finder/` | Flavor → brew method/ratio/temp/grind recommender, brew-along timer, flash brew, grinder setting suggestion, water-cooling estimate (prefill: `?flavor=citrus&taste=bright&method=aeropress&dose=15`) |
| `/caffeine-calculator/` | Caffeine per drink and daily total vs. the FDA 400 mg figure (live Dec 7) |
| `/cost-per-cup-calculator/` | Cost per cup and per 100 g, two bags side by side (live Dec 9) |
| `/cold-brew-dilution-calculator/` | Water/milk to add to concentrate, servings, equivalent strength (live Dec 12) |
| `/authors/`, `/authors/{id}/` | Masthead and author profiles with credited pages (live Dec 13) |
| `/guides/…` | Cornerstone guides |
| `/about/`, `/how-we-test/`, `/submit/` | Masthead, methodology, contributions |
| `/privacy/`, `/terms/`, `/affiliate-disclosure/` | Legal (verbatim from STRATEGY.md) |

## SEO and AI-search plumbing

- **Page registry** `src/lib/pages.ts`: one row per page (title, section, dates, related links). Drives breadcrumbs,
  sitemap `<lastmod>`, `/rss.xml`, `/llms.txt`, related-content cards and the `/og/*.png` share images. Add a row
  for every new page and bump `modified` when its content changes.
- **Structured data**: every page emits a linked JSON-LD graph (Organization, WebSite, WebPage, BreadcrumbList);
  pages add Article, FAQPage, HowTo, WebApplication, Dataset, ItemList/Product and Person as relevant
  (`src/lib/schema.ts`). No Review/AggregateRating until real reviews exist.
- **Crawlers**: `public/robots.txt` allows search and AI answer/citation bots and blocks AI training bots.
- **Logo**: `src/assets/logo-mark.svg` is the vector master (redrawn from `docs/logo.png` in the locked palette);
  `public/favicon.svg` is a simplified small-size version. PNG icons in `public/` and `public/icons/` were rendered from it.

## Affiliate links

- Retailer map: `data/affiliate-links.json` (validated by `src/lib/affiliate.ts`). Keys are grinder ids.
- Use `<AffiliateLink product="grinder-id" />` for region-aware links, or `<AffiliateLink href retailer>` for one fixed link. Put one `<RegionSwitch />` on any page with region-aware links.
- Tags: `PUBLIC_AMAZON_TAG_US`, `PUBLIC_AMAZON_TAG_UK`, `PUBLIC_AWIN_PUBLISHER_ID` (optional; links work untagged).

## Build health

- `npm run build` type-checks and builds; `npm run check-links` then fails on any broken internal link. CI runs both on every PR.
- Daily rebuild for staged pages: add a Netlify build hook URL as the `NETLIFY_BUILD_HOOK` GitHub Actions secret.
