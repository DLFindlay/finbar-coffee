/**
 * Builds dist/search-index.json: a flat list of { path, title, description, text } for every built
 * page, read by SiteSearch.astro's client-side script. No server, no third-party indexer (pagefind
 * et al need an npm install this environment won't approve) — just dist/*.html, stripped to text, at
 * build time. Run after `astro build`:  node scripts/build-search-index.mjs
 *
 * Only pages in the sitemap are indexed, so staged pages stay hidden until their live date.
 *
 * Deliberately excludes legal pages (privacy/terms/affiliate-disclosure) and the changelog: noise for
 * "find the grind size for X" style queries. Everything else indexable goes in.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const SKIP_PREFIXES = ['/privacy/', '/terms/', '/affiliate-disclosure/', '/changelog/', '/404'];
const MAX_TEXT_CHARS = 4000; // per page; keeps the index small while covering a full article

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Page furniture that isn't the page's content, so a snippet never opens with "Home Ratio calculator
 * Tool … Maintained by Finbar · Updated …": breadcrumbs and other <nav>s, the eyebrow, the <h1>
 * (the title is shown separately), the byline/maintainer line, buttons (diagram zoom/share, feedback),
 * inline SVG text, and the feedback / related-links / sources blocks.
 */
function bodyOnly(html) {
  return html
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<h1[\s\S]*?<\/h1>/gi, ' ')
    .replace(/<p class="(?:eyebrow|byline|toolmeta)"[^>]*>[\s\S]*?<\/p>/gi, ' ')
    .replace(/<button[\s\S]*?<\/button>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<(aside|section)[^>]*class="[^"]*(?:feedback|related|sources)[^"]*"[\s\S]*?<\/\1>/gi, ' ');
}

function urlPathFor(filePath) {
  let p = '/' + path.relative(DIST, filePath).split(path.sep).join('/');
  p = p.replace(/index\.html$/, '');
  if (p === '') p = '/';
  return p;
}

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) files.push(p);
  }
})(DIST);

// Staged pages are built ahead of their live date but must stay undiscoverable until then
// (src/lib/pages.ts, STAGE). The sitemap already applies that rule, so only index what it lists.
const live = new Set();
for (const f of fs.readdirSync(DIST).filter((n) => /^sitemap-\d+\.xml$/.test(n))) {
  for (const m of fs.readFileSync(path.join(DIST, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) live.add(new URL(m[1]).pathname);
}
if (!live.size) throw new Error('[finbar] search index: no sitemap found in dist/, refusing to index staged pages');

const entries = [];
for (const f of files) {
  const url = urlPathFor(f);
  if (!live.has(url)) continue;
  if (SKIP_PREFIXES.some((prefix) => url.startsWith(prefix))) continue;
  const html = fs.readFileSync(f, 'utf8');
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) continue;

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (!titleMatch || !mainMatch) continue;

  const title = stripHtml(titleMatch[1]).replace(/\s*\|\s*Finbar Coffee\s*$/, '');
  const description = descMatch ? stripHtml(descMatch[1]) : '';
  const text = stripHtml(bodyOnly(mainMatch[1])).slice(0, MAX_TEXT_CHARS);
  entries.push({ path: url, title, description, text });
}

entries.sort((a, b) => a.path.localeCompare(b.path));
fs.writeFileSync(path.join(DIST, 'search-index.json'), JSON.stringify(entries));
console.log(`[finbar] search-index.json: ${entries.length} pages indexed`);
