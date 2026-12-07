# Finbar Coffee

finbarcoffee.com: grinder comparison, grind size chart + converter, coffee-to-water ratio calculator.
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
Grinder icons go in `public/images/grinders/{id}.png` (not yet used by the UI).

## Environment variables

Set these in Netlify (Site configuration → Environment variables) and in a local `.env` (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `PUBLIC_SITE_URL` | Canonical origin (default `https://finbarcoffee.com`) |
| `PUBLIC_GTM_ID` | Google Tag Manager container (default `GTM-P5CHJVKX`) |
| `PUBLIC_FORMSPREE_ID` | Formspree form id for `/submit/`; without it the page shows an email fallback |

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

No privacy-first analytics (Plausible/Fathom) is wired yet. When one is chosen, forward events from `src/lib/track.ts`.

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
