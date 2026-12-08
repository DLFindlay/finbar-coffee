/**
 * Phone-layout checks on the built site in a real browser, at 320px wide (the narrowest common
 * phone). Catches the bugs fixed on 2026-12-08 so new pages can't reintroduce them:
 *  - anything wider than the screen outside a scroll container. One over-wide element (e.g. a
 *    <select> sized to its longest option) makes phones zoom the whole page out.
 *  - a table's frozen first-column cell that isn't a real table cell or doesn't fill its row
 *    (e.g. display:flex on a <th>), which lets scrolled cells show through beneath it.
 *
 * Needs Playwright (pre-installed in Claude cloud sessions; not a project dependency, so CI
 * doesn't run this). Run after a build:
 *   node scripts/check-mobile.mjs              all pages in dist/
 *   node scripts/check-mobile.mjs /guides/x/   just these paths
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.log('Playwright not available; skipping the mobile layout check.');
  process.exit(0);
}

const DIST = 'dist';
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.json': 'application/json',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

let paths = process.argv.slice(2);
if (!paths.length) {
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === 'index.html') paths.push('/' + path.relative(DIST, dir).replace(/\\/g, '/') + (dir === DIST ? '' : '/'));
    }
  })(DIST);
  paths = paths.map((p) => p.replace(/^\/\/?/, '/'));
}

const server = http.createServer((req, res) => {
  let p = path.join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
const problems = [];
for (const u of paths) {
  await page.goto(base + u, { waitUntil: 'load' });
  const found = await page.evaluate(() => {
    const out = [];
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > vw + 1) {
      const wide = [...document.querySelectorAll('body *')].find((el) => {
        const r = el.getBoundingClientRect();
        if (r.right <= vw + 1 || !el.offsetParent) return false;
        for (let a = el.parentElement; a; a = a.parentElement) {
          const ox = getComputedStyle(a).overflowX;
          if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return false;
        }
        return true;
      });
      const desc = wide ? `${wide.tagName.toLowerCase()}${wide.className && typeof wide.className === 'string' ? '.' + wide.className.trim().split(/\s+/)[0] : ''}` : 'unknown element';
      out.push(`page is ${document.documentElement.scrollWidth}px wide at ${vw}px (first culprit: ${desc})`);
    }
    for (const tr of document.querySelectorAll('.table-scroll tr')) {
      const c = tr.firstElementChild;
      if (!c || !c.offsetParent) continue;
      const cs = getComputedStyle(c);
      if (cs.display !== 'table-cell' || cs.position !== 'sticky' || Math.abs(c.getBoundingClientRect().height - tr.getBoundingClientRect().height) > 2) {
        out.push(`frozen first column broken in a table row starting "${c.textContent.trim().slice(0, 30)}" (display:${cs.display}, position:${cs.position})`);
        break;
      }
    }
    return out;
  });
  for (const f of found) problems.push(`${u}  ${f}`);
}
await browser.close();
server.close();

if (problems.length) {
  console.error(`✗ ${problems.length} phone-layout problem(s) across ${paths.length} pages:\n`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`✓ ${paths.length} pages fit a 320px screen and every table keeps its first column frozen.`);
