/**
 * Fails if any page in dist/ links to an internal URL that wasn't built: catches renamed pages,
 * typos, and links to staged pages that aren't live yet (docs/STRATEGY.md staged-discovery rule).
 * Run after `npm run build`:  node scripts/check-links.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) files.push(p);
  }
})(DIST);

function exists(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  if (clean === '' || clean === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  const p = path.join(DIST, clean);
  return (
    (fs.existsSync(p) && fs.statSync(p).isFile()) ||
    fs.existsSync(path.join(p, 'index.html'))
  );
}

const REDIRECTED = new Set(
  [...fs.readFileSync('netlify.toml', 'utf8').matchAll(/from\s*=\s*"(\/[^"]*)"/g)].map((m) => m[1]),
);
const broken = [];
let checked = 0;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
    const url = m[1];
    if (url.startsWith('/_astro/') && exists(url)) continue;
    checked++;
    const bare = url.split(/[?#]/)[0];
    if (!exists(url) && !REDIRECTED.has(bare) && !REDIRECTED.has(bare.replace(/\/$/, ''))) {
      broken.push(`${path.relative(DIST, f)} → ${url}`);
    }
  }
}
if (broken.length) {
  console.error(`✘ ${broken.length} broken internal link(s):\n  ${[...new Set(broken)].join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ ${checked} internal links across ${files.length} pages all resolve.`);
