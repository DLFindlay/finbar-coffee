# Finbar Coffee — working notes for Claude sessions

This repo is worked on concurrently by more than one Claude session on the same branch
(`claude/eager-ritchie-7ml0nu`, which is also the Netlify production deploy branch — not `main`).
Always `git fetch origin claude/eager-ritchie-7ml0nu` and rebase onto `FETCH_HEAD` (not
`origin/claude/eager-ritchie-7ml0nu`, which can be a stale cached ref on this repo right after
another concurrent session's push) before pushing; conflicts are rare if you do this every time,
common if you don't.

## Verifying a Netlify deploy is actually "ready/current" — and that none was missed

Because several sessions push to this branch concurrently, a Netlify deploy status check is only
trustworthy the moment it's read — it goes stale the instant another session's push triggers a new
build. Checking only the single "current deploy" (`netlify-project-services-reader`'s `get-projects`,
or `netlify-deploy-services-reader`'s `get-deploy-for-site`) can't tell you whether an *earlier*
deploy in between failed and was quietly superseded by a later success — it only shows the one
deploy that's live right now. Use **`netlify-open-deployments`** instead (siteId
`860f56de-7646-49a1-b129-00d1ad661d73`, project "finbar-coffee") — it returns the five most recent
deploys for the branch with `state`, `error`, `title` (commit message) and `createdAt` for each, so
history since the last check is actually visible:

1. `git fetch origin claude/eager-ritchie-7ml0nu` first (per the workflow above) and note
   `FETCH_HEAD`'s commit SHA and, if useful for a quick visual match, `git log --oneline -5
   FETCH_HEAD` — this is the real current tip of the branch, including anything another concurrent
   session pushed moments ago.
2. Call `netlify-open-deployments` with that `siteId` (no `deployId`, so it returns the 5 most
   recent, not just the live one). Scan every entry's `state`/`error`, not just the newest: if
   *any* of the 5 shows `state: "error"` (even one since superseded by a later `ready` deploy),
   that's a real build failure that happened since roughly the last check and needs reporting —
   this is exactly the gap a single-current-deploy check would hide. Optionally re-run with
   `status: "error"` to confirm nothing's filtered out of the default view.
3. Take the newest entry (first in the returned list) and confirm its commit (by `title`, the
   commit message/subject) matches `FETCH_HEAD`'s. For the exact commit SHA rather than just the
   message, call `netlify-deploy-services-reader`'s `get-deploy-for-site` with that entry's `id` and
   read `commit_ref`.
4. Decide what to report:
   - **Newest entry's commit matches `FETCH_HEAD`, `state: ready`, no `error` in any of the 5** →
     genuinely current; safe to report "ready/current."
   - **Newest entry's commit doesn't match `FETCH_HEAD`** → a newer commit hasn't deployed yet
     (still building, queued behind another push). Don't say "ready/current" — say plainly that the
     live deploy is behind (name both SHAs/commit subjects) and, if there's time, re-check once
     after a short wait (deploys on this project typically finish in under a minute) rather than
     assuming it will resolve on its own.
   - **Any state other than `ready`, or a non-empty `error`, anywhere in the 5** → report that
     deploy's state and error message plainly, even if a later one in the list is `ready` — don't
     let a later success paper over an earlier failure that David hasn't heard about.
5. This matters most for any task whose own push lands right before its Netlify check (the deploy
   it triggers needs a few seconds to go `ready`) and for any task that runs back-to-back with
   another session on this branch — in both cases the single "current" deploy a moment ago may not
   be the one answering for the branch's actual `HEAD` right now, and only the 5-deploy history
   shows whether something failed in between.

## Before writing any outward-facing copy

Read `docs/STYLE.md` first. Every guide, glossary entry, product blurb, and page of prose is
checked against it before it ships — it's the project's house style for avoiding writing that
reads as AI-generated (per Wikipedia's WikiProject AI Cleanup "Signs of AI writing" guide), because
that costs reader trust and actively hurts this site's chances of being cited by AI answer engines,
which is a named strategic goal (see `docs/STRATEGY.md`'s AEO sections). This applies to every
session and every writer on this project, not just one pass.

`npm run check-copy` enforces the mechanical half of STYLE.md on the built site, and CI runs it:
no em dashes in prose, none of the AI-tell words, no "not only... but" or "it's not just X",
no throat-clearing ("it's worth noting"), and at most one list per page whose items all open with
a bold mini-heading. Rule-of-three cadence and uniform sentence rhythm can't be checked by a
script, so read every draft once for those. To check pages that aren't live yet, build them with
`FINBAR_BUILD_DATE=2099-01-01 npx astro build --outDir <scratch dir>` and run
`node scripts/check-copy.mjs <scratch dir>`. Data that renders on the site (grinder `step_note`s,
glossary definitions, recipe text) is reader-facing copy too: no internal notes such as
"corrected from an earlier estimate" or "a high-traffic lookup".

## Outbound links for science-backed articles

Any guide or article that cites a study, paper, or other primary source links to it directly —
a real hyperlink to the DOI/paper itself (and, where one exists, a reputable science-journalism
writeup), not just a bare citation or source name in prose. This is deliberate: it's part of the
"named sources, exact numbers" AEO positioning in `docs/STRATEGY.md`, and it's also just good
practice for reader trust. See `espresso-pressure-why-lower-can-taste-better.astro` for the
pattern — direct `<a>` to the DOI and to the BBC Science Focus writeup, right where each claim
is made. Applies to new science content and to a pass over existing articles alike.

## Internal/external link counts, source reuse, and keyword targeting (standing, check every new/edited article)

Apply this to every new guide/article and whenever an existing one is substantially edited — not
just during a dedicated link-audit pass.

**Link quantity targets** (from web research logged in `docs/STRATEGY.md`'s 2026-12-13 link-audit
entry; there's no hard rule, relevance beats count, but these are the sane range):
- **Internal links:** ~5–10 per 2,000 words of body copy (roughly 2.5–5 per 1,000 words).
- **External links:** ~1–3 per 1,000 words, capping around 2–5 even on a long article.
- A data-table page (a grinder spec page, a calculator/tool page, a programmatic
  grinder×brew-method page) is not held to the external-link minimum — it's not citation-bearing
  prose by design. The internal-link target still applies where the page has body copy around the
  table.

**External-source policy:**
- Reputable sources only. **Never Wikipedia** — if a claim's only citable source is Wikipedia,
  either find a non-Wikipedia source for the same fact or omit the claim entirely (never silently
  reword Wikipedia's phrasing as if it were independently sourced).
- Don't reuse the same external domain site-wide unless it's a major authority (government,
  scientific, or a well-known reference — e.g. FDA, NCBI, Mayo Clinic, EFSA, SCA, doi.org,
  Britannica, Scientific American). For everything else, check whether a domain is already used
  elsewhere on the site before citing it again (`grep -rn "domain.com" src/` across astro files).
- **Never link to a competitor domain unless it's already pre-approved.** Before citing any
  unfamiliar outside domain, cross-check it against the competitor table in `docs/STRATEGY.md`'s
  Strategy section. `coffeegeek.com`, `seattlecoffeegear.com` and `clivecoffee.com` are explicitly
  pre-approved there (authority/affiliate-comparison sources, not rivals); the named Tier-1
  competitors (Honest Coffee Guide, Home Grounds, Coffee Chronicler, Miss Vickie, Beeancoffee, The
  Coffee Ratio, BaristaLife.co, Whole Latte Love) are never link targets.
- When no independent, non-Wikipedia, non-competitor source exists for a specific niche claim,
  **omit the claim rather than guess or cite a weak source** — same discipline the site already
  applies to unverifiable facts (see the Canadiano note in `lesser-known-coffee-drinks.astro`).

**Keyword/longtail targeting and cannibalization, every time a page is written or retitled:**
- Before publishing, state (in the PR/commit or a code comment near the top of the file isn't
  required, but think it through) what primary keyword and longtail variant the page targets.
- Check the page's title/description/angle against existing guide titles for overlap before
  publishing — a quick `grep` across `/guides/` descriptions for shared nouns is enough to catch an
  obvious clash. Two pages may legitimately share a broad topic (e.g. "ratio math") as long as the
  angle is genuinely distinct (conversion/meaning vs. a specific scaling method) — if in doubt, note
  it as a watch-item in `docs/STRATEGY.md` rather than blocking publication.
- `scripts/audit-links.mjs` (parses `dist/`, reports per-page word count, internal/external link
  counts, and external-domain reuse) exists for a periodic full-site re-check — rerun it every few
  months or whenever a large batch of new content ships, not only when asked.

## Diagrams: always wrap in DiagramFigure

Every inline-SVG diagram (a chart built from data or a hand-drawn SVG, as opposed to a decorative
AI-illustration hero) gets wrapped in `src/components/DiagramFigure.astro`:
`<DiagramFigure title="..." filename="some-slug"><MyDiagram /></DiagramFigure>`. This gives readers
tap-to-zoom (a lightbox), a Download button (rasterizes the SVG to PNG) and a Share button (Web
Share API where supported) — needed on mobile, where an inline SVG can't be pinch-zoomed or easily
saved/forwarded the way a photo can. See `GrindSpectrum.astro` (`/grind-size-chart/`) and
`CuppingDiagram.astro` (`/guides/coffee-tasting-terms/`) for the pattern. Apply this to every new
diagram, including the "coffee words" and "types of coffee" article diagrams.

## AI image generation: grinder icons only, fallback order, never wait

**Heroes and teaser images are real photos, never AI** (David's policy, 2026-12-08). That covers
article, guide, tool, recipe and statistics-hub heroes and the card images on `/guides/` and the
homepage. Source them as in "Stock photography" below. A page with no suitable photo yet ships
without a hero rather than with an AI one. AI generation is for grinder icons and other non-hero
decoration only.

For those AI images (abstract, on-brand, palette #2B1B14 /
#B5542D / #F4EDE1, "no text"), try tools in this order and move to the next one immediately on
failure — never stop and wait for credits/auth to come back:
1. `mcp__vidIQ__vidiq_image_generate` + `vidiq_job_poll` (12 credits/image).
2. `mcp__Vercel__generate_ai_gateway_image` (needs a working `teamId` + credential).
3. `mcp__Canva__generate-image` + `get-generate-image-job` — already connected, no credit/auth
   issues seen so far (2026-12-08), so treat this as the default working fallback until proven
   otherwise. Canva's tool returns an "Open generated image" link; download that image the same
   way a Pexels/Pixabay download is handled (see below) rather than trying to read it inline.
If all three are blocked, say so plainly and move on to the rest of the task rather than stalling
on the image.

## Amazon — do not attempt to automate price-checking (direct navigation is blocked; Google Shopping is not)

Fetching or navigating amazon.* domains directly is blocked at multiple layers in this environment
on purpose (Claude-in-Chrome navigate, desktop computer-use's read-only browser tier, and WebFetch,
which Auto Mode's classifier explicitly refuses as "Undermining Oversight" when used as a
workaround for the Chrome block). Do not try another tool as a workaround for reaching an amazon.*
URL when one of these is refused — that pattern is what trips the classifier. Firecrawl's
scrape/search tools are not blocked this way but may hit their own daily credit cap; a credit
failure there is a capacity limit, not permission to retry via Chrome/WebFetch instead.

**This does not cover Google Shopping**, confirmed working 2026-12-08: searching
`https://www.google.com/search?q=<product>+price&tbm=shop` (or the `udm=28` shopping tab) in
Claude-in-Chrome is a normal, unblocked Google-domain navigation — not a workaround for the Amazon
block, since it never touches an amazon.* URL. It surfaces a "retailer" filter row that includes
Amazon alongside eBay, AliExpress, and others, with current prices. Use this for price-checking and
for the quarterly review-data refresh instead of asking David to check by hand, unless a specific
figure needs confirming directly from the Amazon listing page itself (reviews text, exact variant),
which still goes to David or a proper data source.
Other legitimate paths, none of them a code workaround: David checks prices by hand and gives
figures to wire into `data/affiliate-links.json`; the official Amazon Product Advertising API
(needs an active Associates account + qualifying sales history); or a dedicated paid price-data
connector (e.g. Keepa, or a browser-automation vendor like TinyFish) that David opts into.

## Review data — refresh every ~3 months

For any grinder or product with a review summary on the site, re-check its average rating on
Amazon/retailer pages and write a short, honestly-sourced summary of what reviewers actually said
(not fabricated), on a ~3-month cadence — same "omit rather than guess" discipline as pricing.
Since this needs the price-checking workaround above, it's gated the same way: this is a job for
whichever source David picks for price data, not something to attempt by scraping/navigating
Amazon directly.

## Pinterest pin links — known recurring save issue, check and log every time

As of 2026-12-12, `finbarcoffee.com` is claimed/verified on Pinterest (Settings → Claim →
"Connected"), but the first pin published that day (`espresso-pressure-why-lower-can-taste-better`)
still would not accept a destination link in its Edit Pin panel even after the claim succeeded —
the Save button appeared to work (one attempt fired a real `ApiResource/update` POST that returned
200) but the Link field reverted to empty every time the panel was reopened fresh. Root cause
unconfirmed — may be a trust/propagation delay after a domain is newly claimed, may be pin-specific.

**Every time a new Pinterest pin is published, verify its link actually persisted** (reopen Edit
Pin on a fresh page load/navigation, not just trust the Save click) **and log the outcome** — in
this same section, dated — whether it worked cleanly or needed a retry, and after how long since
the domain claim. The goal is to build up enough data points to tell whether this is a one-off
first-pin-after-claiming glitch or a standing Pinterest quirk that needs a workaround (e.g. always
adding the link at publish time rather than editing it in afterward, or always double-checking
after a short delay). Do not just retry blindly in the moment and move on without a dated note here.

## Instagram ads-consent wall — may block the whole site until resolved, ask David first

As of 2026-12-18, Chrome hit a Meta "Make a choice about your ads" consent wall
(`ad_free_subscription_uk` flow) the first time it loaded instagram.com in a run — a full-page,
unavoidable choice between **"Subscribe to use without ads"** (a paid recurring subscription, from
£2.99/month) and **"Use for free with ads"** (free, opts the account's data into ad
personalization), blocking every part of the site (feed, profile, post composer) until one is
picked. This wasn't present in earlier runs (2026-12-12/14/16), so it may be new, intermittent, or
tied to session/cookie state rather than a permanent fixture.

**Never pick an option here without asking David first** — subscribing is a real recurring charge
(never do that without explicit per-instance approval, per the standing payment rules), and even
the free option changes an account-level ads/data setting (also requires explicit sign-off before
acting, same as any other consent/settings change). If it appears again: stop, describe the two
options plainly (cost of the paid one, what the free one does with account data), and wait for
David's answer before clicking either. Once resolved for a session it didn't reappear on
subsequent navigations within the same run.

## Strategy and competitive position

`docs/STRATEGY.md` is the living strategy doc — competitor analysis (Honest Coffee Guide, Home
Grounds, Coffee Chronicler, Miss Vickie, The Coffee Ratio, BaristaLife.co and others), the AEO/SEO
plan, tool roadmap, and decision log. Read it before any content or tool-roadmap decision, and
append decisions to it rather than letting them live only in chat/commit history.

**Standing goal:** match or beat what named competitors already have — BaristaLife.co in particular
runs ~30 tools, a glossary, a sourced statistics hub, and a quiz/community layer, which is the bar
on breadth. Don't just match a competitor's tool or page; make the Finbar Coffee version more
specific, better sourced, and more directly answerable by an AI engine (named sources, exact
numbers, explicit "sources disagree here" callouts where they do) than theirs is.

## Phone layout and tables

Every page has to fit a 320px-wide screen. `npm run check-mobile` loads every built page in a real
browser at 320px and fails on the two bugs below; run it before pushing any layout change.

- **Nothing wider than the screen outside a scroll container.** One over-wide element makes phones
  zoom the whole page out, so everything looks shrunk. The usual culprits are a `<select>` sized
  to its longest option, a flex row that doesn't wrap, or a fixed `min-width`. Give form controls
  `max-width: 100%; min-width: 0`, and give flex rows `flex-wrap: wrap`.
- **Mobile overrides come after the base rule.** A `@media (max-width: …)` block that overrides
  `.foo` must sit after `.foo { … }` in the same stylesheet. Same specificity means source order
  wins, and on `/grinders/` a sticky filter panel covered the table because the override came
  first.
- **Every `<table>` sits inside `<div class="table-scroll" tabindex="0" role="region"
  aria-label="…">`.** That gives sideways scrolling on phones and, from `global.css`, a frozen
  first column. `check-copy` fails on an unwrapped table. Don't re-implement the freeze in a
  component.
- **Never put `display: flex` (or grid) on a `<th>`/`<td>`.** The cell stops being a table cell,
  doesn't fill the row height, and scrolled cells show through under the frozen column. Put the
  flex layout on an inner `<span>` (see `GrinderTable.astro`'s `.gt-name__in`).
- **Keep the first column narrow on phones**, around 40% of the table at most, so the columns
  scrolling past have room. Let long names wrap.
- **A component that tints a row** (an active or `:target` row) must tint the frozen first cell
  too, since that cell has an opaque background (see `GrindChart.svelte`'s `tr.active` rule).
- **Elements created by JavaScript** (search results, anything `innerHTML` builds) don't get
  Astro's scope attribute, so their styles need `:global()`, the same as prop-passed classes
  below.

## House conventions

- Grinder data lives in one file (`src/lib/grinders.ts` + the dataset it reads); never hand-type a
  spec on a page.
- New guides/articles use the `Article` layout (byline, dated, Article schema) unless there's a
  specific reason not to (see the `how-we-test.astro` page for an example of adding schema +
  byline to a page that was previously schema-light).
- Astro scoped CSS: a class passed as a prop into a child component does **not** carry the parent
  page's own scope attribute. A selector like `.foo { ... }` compiles to
  `.foo[data-astro-cid-X]` where X is the *defining* file's scope hash — if that class ends up on
  an element a different component rendered, the rule matches nothing at all (not a losing cascade
  fight, a non-match). Wrap both sides in `:global()` when styling a prop-passed class that lands
  on another component's markup.
- Run `npm run build`, `npm run check-links`, `npm run check-copy` and `npx astro check` before
  every push, plus `npm run check-mobile` after any layout, CSS or table change, and
  `npm run check-creatives` (takes an optional lead-days argument, default 60) whenever a new page
  is reserved into `STAGE` or written. It catches a gap the other checks can't: the hero-import
  pattern (`{hero && <ArticleHero .../>}`) renders nothing, with no build or lint error, if the
  referenced photo file doesn't exist — so a guide or tool page can have full written content and
  zero visuals indefinitely without anything failing. This happened to several near-term pages
  unnoticed (see `docs/STRATEGY.md`'s 2026-12-12 creative-audit entries) before the script existed.
  Run it, source a real photo for anything it flags (never AI, per the stock-photography section
  below), or wrap a `DiagramFigure` if the page is better served by a data diagram, then re-run.
- A page staged for a future date (`STAGE` / `isLive()` in `src/lib/pages.ts`) is built but carries
  `noindex` and stays out of the sitemap and internal links until a build on or after its date
  (`Base.astro` does this automatically). Don't "Request indexing" in Search Console for it before
  then. When a set of pages goes live, add its internal links in the same change: a sitemap entry
  alone isn't discovery (the 204 grinder × method pages launched orphaned on 2026-12-08).
- Page content goes inside `<main>`, and page chrome uses the existing classes (`eyebrow`,
  `byline`, `toolmeta`, `<nav>`). `scripts/build-search-index.mjs` strips those so search
  snippets show the article text, not breadcrumbs and bylines.

## Stock photography — never reuse an image

One photo, one place on the site. No stock image (in `src/assets/stock/`) may appear under two
different guides, articles, or cards — not as a hero, not as an inline image, not as a thumbnail for
two different guides on `/guides/` or the homepage. Before adding a `StockImage` call or a new hero
import, check `src/lib/stock.ts`'s `STOCK_SLOTS` and `grep -rn "StockSlot-name-or-hero-import" src/`
for where it's already used; if it's already in use anywhere else on the site, it's not available for
the new spot — source a different photo instead (see below), even if the existing one is a perfect
fit content-wise. The `/guides/` and homepage card grids get each guide's own dedicated hero image
(`src/lib/guide-photos.ts`'s `GUIDE_HERO` map) rather than a shared category photo, specifically to
avoid this.

**Sourcing a new photo:** this session's shell cannot reach pexels.com or pixabay.com directly
(blocked at the network layer), so photos come from Claude in Chrome + the device bridge: search
Pexels/Pixabay in Chrome, **scroll down at least 2–3 screens (don't just take one of the first 2–3
results on page load)** so the site doesn't end up visually monotonous from everyone grabbing the
same top-ranked photo for the same search term, download it (lands in the user's Downloads folder),
`device_stage_files` it into the container, copy it into `src/assets/stock/{section}/{name}.jpg`,
register it in `STOCK_SLOTS` (or as a new hero import in `guide-photos.ts`), then run `npm run stock`
to cap/re-encode it before committing.
