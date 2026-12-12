/**
 * Flags guide/tool/recipe pages that are due live soon (or went live recently) but still have no
 * creative: no ArticleHero photo that actually resolves to a file on disk, and no DiagramFigure.
 *
 * This exists because the hero-import pattern degrades silently: `{hero && <ArticleHero .../>}`
 * renders nothing if the referenced jpg is missing, so `astro check`, `check-copy` and a normal build
 * all pass clean on a page with a full written draft and zero visuals (see docs/STRATEGY.md,
 * 2026-12-12 creative-audit entry, where this had happened to 3 near-term guides unnoticed). Run this
 * alongside the other `check-*` scripts whenever new pages are reserved into STAGE or written.
 *
 * Usage: node scripts/check-creatives.mjs [leadDays]   (default 60)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const LEAD_DAYS = Number(process.argv[2] ?? 60);
const pagesSrc = fs.readFileSync(path.join(ROOT, 'src/lib/pages.ts'), 'utf8');
const recipesSrc = fs.readFileSync(path.join(ROOT, 'src/lib/recipes.ts'), 'utf8');

// --- Resolve STAGE.key -> date ---
const stageBlock = pagesSrc.match(/export const STAGE\s*=\s*\{([\s\S]*?)\n\};/)?.[1] ?? '';
const stageDates = {};
for (const m of stageBlock.matchAll(/^\s*(\w+):\s*'(\d{4}-\d{2}-\d{2})'/gm)) {
  stageDates[m[1]] = m[2];
}
function resolveDate(expr) {
  if (!expr) return undefined;
  const asStage = expr.match(/^STAGE\.(\w+)$/);
  if (asStage) return stageDates[asStage[1]];
  const asLiteral = expr.match(/^'(\d{4}-\d{2}-\d{2})'$/);
  if (asLiteral) return asLiteral[1];
  if (expr === 'D') return pagesSrc.match(/^const D = '(\d{4}-\d{2}-\d{2})'/m)?.[1];
  return undefined;
}

// --- Plain object entries: { path: '...', ..., section: '...', ..., live: STAGE.x | '...' } ---
const entries = [];
const objBlockRe = /\{\s*path:\s*'([^']+)'[\s\S]*?\n\s*\}/g;
for (const m of pagesSrc.matchAll(objBlockRe)) {
  const block = m[0];
  const section = block.match(/section:\s*'([^']+)'/)?.[1];
  const liveExpr = block.match(/live:\s*([^,\n]+),?/)?.[1]?.trim();
  entries.push({ path: m[1], section, live: resolveDate(liveExpr), kind: 'page' });
}

// --- recipe(path, title, short, STAGE.key|'date', blurb) calls ---
// title/short are quoted strings that can themselves contain commas (e.g. "...recipe, step by
// step"), so each must be matched as its own quoted literal rather than split on the next comma.
const recipeCallRe = /recipe\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'(?:[^'\\]|\\.)*'\s*,\s*'(?:[^'\\]|\\.)*'\s*,\s*([^,]+),/g;
for (const m of pagesSrc.matchAll(recipeCallRe)) {
  entries.push({ path: m[1], section: 'guide', live: resolveDate(m[2].trim()), kind: 'recipe' });
}

// --- Window ---
const today = new Date(process.env.FINBAR_BUILD_DATE || new Date().toISOString().slice(0, 10));
const windowEnd = new Date(today);
windowEnd.setDate(windowEnd.getDate() + LEAD_DAYS);
const lookback = new Date(today);
lookback.setDate(lookback.getDate() - 7); // also catch pages that went live recently and slipped through

// Hub/index pages link out to other pages rather than carrying their own content, so they don't
// get a hero (same as the always-public /guides/, which has none and isn't a gap).
const HUB_PAGES = new Set(['/recipes/', '/guides/glossary/']);

const dueSoon = entries
  .filter((e) => (e.section === 'guide' || e.section === 'tool') && e.live && !HUB_PAGES.has(e.path))
  .filter((e) => {
    const d = new Date(e.live);
    return d >= lookback && d <= windowEnd;
  })
  .sort((a, b) => (a.live < b.live ? -1 : 1));

// --- Per-page hero/diagram check ---
function astroFileFor(urlPath) {
  const clean = urlPath.replace(/^\/|\/$/g, '');
  const direct = path.join(ROOT, 'src/pages', `${clean}.astro`);
  if (fs.existsSync(direct)) return direct;
  const indexed = path.join(ROOT, 'src/pages', clean, 'index.astro');
  if (fs.existsSync(indexed)) return indexed;
  return null;
}

function hasHeroFile(astroSrc, astroDir) {
  // Pattern A: static import, e.g. `import heroImage from '../assets/stock/articles/x-hero.jpg';`
  // Always resolves if the build passes (Vite would fail otherwise), so presence is enough.
  if (/^\s*import\s+\w+\s+from\s+'[^']+\.(jpe?g|png)'/m.test(astroSrc)) return true;
  // Pattern B: conditional `import.meta.glob(...)` lookup -- resolves only if the file exists on
  // disk, since the whole point of this pattern is to degrade gracefully when it doesn't.
  const m = astroSrc.match(/import\.meta\.glob[^(]*\(\s*'([^']+)'/);
  if (!m) return false;
  const resolved = path.resolve(astroDir, m[1]);
  return fs.existsSync(resolved);
}

const missing = [];
for (const e of dueSoon) {
  if (e.kind === 'recipe') {
    const slug = e.path.split('/').filter(Boolean).at(-1);
    // Each recipe object has nested objects of its own (original: {...}), so a brace-counting match
    // would be needed to isolate just this block; instead take everything from this recipe's own
    // `path:` line up to the next one (or EOF), which always contains this recipe's full object.
    const marker = `path: '${e.path}'`;
    const start = recipesSrc.indexOf(marker);
    const nextMarker = recipesSrc.indexOf("path: '/recipes/", start + marker.length);
    const block = recipesSrc.slice(start, nextMarker === -1 ? undefined : nextMarker);
    const noHero = /noHero:\s*true/.test(block);
    if (noHero) continue; // deliberate, not a gap
    const heroPath = path.join(ROOT, 'src/assets/stock/recipes', `${slug}.jpg`);
    if (!fs.existsSync(heroPath)) missing.push({ ...e, reason: `no src/assets/stock/recipes/${slug}.jpg` });
    continue;
  }

  const file = astroFileFor(e.path);
  if (!file) {
    missing.push({ ...e, reason: 'page file not found (check path mapping)' });
    continue;
  }
  const src = fs.readFileSync(file, 'utf8');
  const hasDiagram = /DiagramFigure/.test(src);
  if (hasDiagram) continue; // a data-viz diagram is an accepted substitute for a photo
  const hasHero = /ArticleHero/.test(src) && hasHeroFile(src, path.dirname(file));
  if (!hasHero) missing.push({ ...e, reason: 'no ArticleHero and no DiagramFigure' });
}

if (missing.length === 0) {
  console.log(`✓ Every guide/tool/recipe page due live within ${LEAD_DAYS} days (or live in the last 7) has a hero or diagram.`);
  process.exit(0);
}

console.log(`✗ ${missing.length} page(s) due soon have no creative:\n`);
for (const m of missing) {
  console.log(`  ${m.live}  ${m.path}  —  ${m.reason}`);
}
console.log(`\nSource a real photo (CLAUDE.md: Pexels/Pixabay via Chrome + device bridge, never AI, never reused) or wrap a DiagramFigure, then re-run.`);
process.exit(1);
