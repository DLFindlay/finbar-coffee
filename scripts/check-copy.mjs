/**
 * House-style and layout checks on the built site, so the rules in docs/STYLE.md and CLAUDE.md
 * are enforced rather than remembered. Reads the visible text of each page's <main> (scripts,
 * styles and SVG stripped), skipping the legal pages, which stay verbatim, and the changelog.
 *
 * Fails on:
 *  - em dashes in prose (a lone "—" table cell is fine; text inside quotation marks is skipped,
 *    since a quoted source title keeps its own punctuation)
 *  - the AI-tell vocabulary in docs/STYLE.md, "not only ... but", "it's not just",
 *    and throat-clearing ("it's worth noting", "it is important to note", ...)
 *  - more than one list per page where every item opens with a bold mini-heading
 *  - any <table> not wrapped in .table-scroll (the wrapper gives sideways scrolling on phones
 *    and the frozen first column from global.css)
 *
 * Run after a build:  node scripts/check-copy.mjs            (checks dist/)
 * Staged pages too:   FINBAR_BUILD_DATE=2099-01-01 npx astro build --outDir /tmp/x
 *                     node scripts/check-copy.mjs /tmp/x
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const SKIP = /^\/(terms|privacy|affiliate-disclosure|changelog)\//;

const WORDS = [
  'delve', 'delves', 'delving', 'navigate', 'navigating', 'harness', 'harnessing', 'leverage',
  'leveraging', 'spearhead', 'foster', 'fosters', 'streamline', 'streamlined', 'reimagine',
  'unlock', 'unlocks', 'elevate', 'elevates', 'crucial', 'pivotal', 'vital', 'robust',
  'seamless', 'seamlessly', 'holistic', 'meticulous', 'meticulously', 'transformative',
  'ever-evolving', 'moreover', 'furthermore', 'additionally', 'consequently', 'notably',
  'ultimately', 'landscape', 'realm', 'tapestry', 'testament', 'beacon', 'cornerstone',
  'paradigm', 'game-changer', 'boasts', 'nestled', 'showcases', 'cutting-edge',
];
const PATTERNS = [
  [new RegExp(`\\b(${WORDS.join('|')})\\b`, 'i'), 'AI-tell word'],
  [/\bnot only\b[^.]*\bbut\b/i, '"not only ... but"'],
  [/\b(it['’]s|it is|this is|that['’]s) not (just|only|merely|simply) (a|an|about)\b/i, '"it\'s not just X" elevation'],
  [/\b(it['’]s|it is) (important|worth|crucial|essential) (to note|noting|mentioning|remembering)\b|\bit should be noted\b|\bneedless to say\b/i, 'throat-clearing'],
];

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) files.push(p);
  }
})(DIST);

const problems = [];
let pages = 0;
for (const f of files) {
  const url = '/' + path.relative(DIST, f).replace(/index\.html$/, '').replace(/\\/g, '/');
  if (SKIP.test(url)) continue;
  const html = fs.readFileSync(f, 'utf8');
  const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1];
  if (!main) continue;
  pages++;
  const body = main.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '');
  const report = (msg, ctx = '') => problems.push(`${url}  ${msg}${ctx ? `  …${ctx}…` : ''}`);

  // Tables need the scroll wrapper.
  const tables = (body.match(/<table\b/g) ?? []).length;
  const wrapped = (body.match(/class="[^"]*\btable-scroll\b[^"]*"[^>]*>\s*<table\b/g) ?? []).length;
  if (tables !== wrapped) report(`${tables - wrapped} <table> not inside .table-scroll`);

  // Lists where every item opens with <strong>: allow one per page (a genuine reference list).
  let boldLists = 0;
  for (const [, inner] of body.matchAll(/<(?:ul|ol)\b[^>]*>([\s\S]*?)<\/(?:ul|ol)>/g)) {
    const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
    if (items.length >= 2 && items.every((t) => /^<(strong|b)\b/.test(t))) boldLists++;
  }
  if (boldLists > 1) report(`${boldLists} lists open every item with a bold mini-heading (max 1 per page)`);

  // Visible text, one cell/paragraph per line so a lone "—" cell is recognisable.
  const text = body
    .replace(/<\/(td|th|li|p|h\d|dt|dd|figcaption|caption|div|span)>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"')
    .replace(/&mdash;|&#8212;|&#x2014;/g, '—');
  const prose = text
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l && l !== '—')
    .join('\n')
    .replace(/“[^”\n]*”|"[^"\n]*"/g, '""'); // quoted text keeps its own wording and punctuation

  for (const m of prose.matchAll(/—/g)) report('em dash in prose', prose.slice(Math.max(0, m.index - 40), m.index + 30).replace(/\n/g, ' '));
  for (const [re, label] of PATTERNS) {
    for (const m of prose.matchAll(new RegExp(re.source, re.flags + 'g'))) {
      report(label, prose.slice(Math.max(0, m.index - 40), m.index + m[0].length + 30).replace(/\n/g, ' '));
    }
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} house-style problem(s) across ${pages} pages (see docs/STYLE.md):\n`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`✓ ${pages} pages pass the house-style and table checks.`);
