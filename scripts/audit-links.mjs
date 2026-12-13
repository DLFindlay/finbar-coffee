#!/usr/bin/env node
// Audits every built page's <main> content for internal/external link counts,
// word count, and external domains used. Read-only — prints a report, writes
// nothing. Run after `npm run build`.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const SITE_HOST = 'finbarcoffee.com';

// Pages that are pure data/utility (nav hubs, sitemaps, legal, feeds) where
// link-density guidance doesn't meaningfully apply — still counted but flagged separately.
const SKIP_PATTERNS = [/^\/404/, /^\/sitemap/, /^\/rss/, /^\/search-index/];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (entry === 'index.html' || (entry.endsWith('.html') && !entry.startsWith('_'))) out.push(full);
  }
  return out;
}

function urlFor(file) {
  let rel = path.relative(DIST, file).replace(/\\/g, '/');
  if (rel.endsWith('/index.html')) rel = rel.slice(0, -'index.html'.length);
  else if (rel === 'index.html') rel = '';
  return '/' + rel;
}

function extractMain(html) {
  const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  return m ? m[1] : html; // fall back to whole doc if no <main>
}

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(text) {
  return text.length ? text.split(' ').filter(Boolean).length : 0;
}

const files = walk(DIST);
const report = [];

for (const file of files) {
  const url = urlFor(file);
  if (SKIP_PATTERNS.some((p) => p.test(url))) continue;
  const html = readFileSync(file, 'utf8');
  const main = extractMain(html);
  const words = countWords(stripTags(main));

  const linkRe = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>/gi;
  let match;
  const internal = [];
  const external = [];
  while ((match = linkRe.exec(main))) {
    const href = match[1];
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    if (href.startsWith('/') || href.includes(SITE_HOST)) {
      internal.push(href);
    } else if (href.startsWith('http')) {
      try {
        const domain = new URL(href).hostname.replace(/^www\./, '');
        external.push(domain);
      } catch {
        // ignore malformed
      }
    }
  }

  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const h1Match = main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);

  report.push({
    url,
    title: titleMatch ? titleMatch[1].trim() : '',
    h1: h1Match ? stripTags(h1Match[1]).trim() : '',
    words,
    internalCount: internal.length,
    externalCount: external.length,
    externalDomains: [...new Set(external)],
  });
}

// ---- Summaries ----
const totalPages = report.length;
const noExternal = report.filter((r) => r.externalCount === 0);
const lowInternal = report.filter((r) => r.words > 300 && r.internalCount < 2);
const highExternalRatio = report.filter((r) => r.words > 0 && r.externalCount / (r.words / 1000) > 6);

const domainCounts = new Map();
for (const r of report) {
  for (const d of r.externalDomains) {
    domainCounts.set(d, (domainCounts.get(d) || 0) + 1);
  }
}

console.log(`Audited ${totalPages} pages (excluding utility/sitemap/feed pages).\n`);

console.log(`Pages with ZERO external links: ${noExternal.length}`);
console.log(`Pages with words>300 and <2 internal links: ${lowInternal.length}`);
console.log(`Pages whose external-link density looks high (>6/1000 words): ${highExternalRatio.length}\n`);

console.log('--- External domain usage (site-wide) ---');
const sorted = [...domainCounts.entries()].sort((a, b) => b[1] - a[1]);
for (const [domain, count] of sorted) {
  console.log(`${count}\t${domain}`);
}

console.log('\n--- JSON dump (for downstream processing) ---');
console.log(JSON.stringify(report, null, 0));
