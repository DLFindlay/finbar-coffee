# Writing style: avoiding AI "tells"

Every outward-facing sentence on this site — guides, glossary entries, product copy, the
"How we test" page, even microcopy — is checked against this list before it ships. The source is
Wikipedia's WikiProject AI Cleanup guide, [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing),
adapted from an encyclopedia-neutrality context to a reviews/affiliate content context. The goal
isn't to ban specific words outright — it's to stop writing that reads as generated rather than
reported, because that costs trust with readers and, increasingly, gets a page deprioritized by
the AI answer engines this site is trying to get cited by (see `STRATEGY.md`'s AEO sections).

## Vocabulary to avoid (or use sparingly and only when precisely true)

Grandiose/empty-praise words that AI writing overuses: **delve, boast/boasts, underscore(s),
testament, stands as a testament, plays a vital role, rich history/heritage, vibrant, bustling,
tapestry, nestled, in the heart of, navigate, realm, landscape (metaphorical), elevate, unwavering,
seamless, game-changer, unlock, harness, foster, cutting-edge, comprehensive, meticulously,
garnered, showcases, a blend of, transformative, robust (as filler), must-visit, breathtaking,
journey (metaphorical, e.g. "embark on a journey to great coffee"), leverage, spearhead,
streamline, reimagine, crucial, pivotal, vital, holistic, ever-evolving, realm, beacon, cornerstone,
paradigm; and the transitions moreover, furthermore, additionally, consequently, notably,
ultimately.** "Robusta" the coffee species is fine, and so is any of these inside a direct quote
from a source.

If a sentence would read fine with the word deleted, delete it. If a grinder's burrs are "robust,"
say what that actually means (steel vs ceramic, a stated lifespan, a manufacturer warranty) instead
of the adjective alone.

## Rhetorical patterns to avoid

- **The false range / "it's not just X, it's Y"** and its cousins ("not only... but also", "whether
  you're a beginner or a seasoned [X]"). These sound persuasive but say nothing concrete — replace
  with the actual two facts being contrasted.
- **Rule-of-three lists built for cadence, not content** — three adjectives in a row that aren't
  doing three different jobs ("a bold, vibrant, and flavorful cup"). Cut to the one that's true and
  specific.
- **Dangling present-participle scene-setting** ("Serving as a reminder of its heritage, the
  grinder features..."). Just state the feature.
- **Vague attribution** ("many baristas agree," "it is widely considered," "experts recommend").
  Every claim on this site is sourced (see `STRATEGY.md` / `how-we-test.astro`) — name the source
  or cut the claim.
- **Editorializing asides** ("it's important to note that," "it's worth mentioning," "no discussion
  of X would be complete without"). These inject opinion where the page should just state the fact.
- **Uniform sentence rhythm.** A paragraph where every sentence runs 15 to 25 words reads as
  generated. Mix them: a four-word sentence for the point that matters, a longer one for the
  mechanism behind it.
- **Section-ending summaries** ("In summary," "Overall," "In conclusion," "To sum up"). A guide
  section ends when the information ends, not with a restatement of it.
- **Overused conjunctions/connectors stacking up into essay-voice**: moreover, furthermore,
  additionally, on the other hand, that said — used once where needed is fine; used in every
  paragraph reads as filler scaffolding.

## Formatting tells

- **Title Case In Headings.** This site's headings are sentence case ("How grind size affects
  extraction," not "How Grind Size Affects Extraction").
- **Bullet lists standing in for a sentence or two of prose.** A list is for genuinely parallel,
  scannable items (step sequences, spec comparisons) — not a default structure for every paragraph.
- **Lists where every item opens with a bold mini-heading and a colon** ("**Grind:** ...",
  "**Pour weights:** ..."). Fold the label into the sentence, or write it as prose. Keep bold
  labels only for a genuinely parallel reference list readers scan by term (grind names,
  hardness bands, glossary entries), and at most one such list per page.
- **Excessive bold** used to simulate emphasis/skimmability rather than to mark something a reader
  is actually looking for (a term being defined, a number being highlighted).
- **Em dashes in prose.** Use a comma, colon, parentheses or a full stop instead. A site-wide
  pass (2026-12-08) took visible prose from about 470 em dashes to near zero. The ones left are
  quoted source titles and the lone "—" used as an empty table cell, which is fine. New copy
  should not add them back.
- Emoji in body copy (fine sparingly in social captions, never in guide/article prose).

## The actual bar

Write the way the site's masthead describes itself on `/how-we-test/`: a named person, checking a
specific claim against a specific source, saying plainly what is and isn't known. That's the
opposite of AI house-style by construction — it's concrete, sourced, and willing to say "we don't
know" or "sources disagree" rather than smoothing over a gap with a confident-sounding generality.
Before publishing, read the draft once specifically looking for the patterns above, the same way
`npm run check-links` is a mechanical pass before a page ships.

## Automated check

`npm run check-copy` (also run in CI) fails the build output on em dashes in prose, the vocabulary
above, "not only... but", "it's not just X", throat-clearing phrases, more than one bold-lead-in
list per page, and tables missing their `.table-scroll` wrapper. Quoted source text and a lone
"—" table cell are ignored. Rule-of-three cadence and sentence rhythm still need a human read.

## Why this is also an SEO/AEO move, not just a tone preference

AI answer engines (ChatGPT, Perplexity, Gemini, AI Overviews) weight citability by specificity and
verifiability — a page full of generic praise gives a model nothing concrete to quote or attribute.
A page with named sources, exact numbers, and plain statements of uncertainty is the kind of page
that gets cited. See `STRATEGY.md`'s AEO sections (`ai-prompt-discovery`, `ai-visibility-audit`,
`ai-consensus-builder`) for the full framing — this style guide is the content-level half of that
same goal.
