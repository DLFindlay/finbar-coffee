/**
 * robots.txt, generated so the Sitemap line always points at the canonical origin (src/lib/site-url.mjs).
 * Edit the crawler rules here.
 */
import type { APIRoute } from 'astro';
import { SITE } from '../lib/site';

// Each bot gets its own standalone "User-agent: X" + rule block, repeated per bot, rather than
// several User-agent lines sharing one rule. Sharing one rule across a multi-agent group is valid
// per RFC 9309, but Ahrefs' own crawler (and reportedly other real-world parsers) only reliably
// binds a rule to the single User-agent line directly above it, silently orphaning earlier lines in
// a shared group and falling them back to the wildcard `Allow: /` below (Ahrefs Site Audit flagged
// this as "Inconsistent AI training bot policy" on 2026-12-08, showing GPTBot/ClaudeBot/Google-Extended/
// etc. as "allowed" despite being listed here). Repeating the rule per agent removes the ambiguity
// for every parser, strict or lenient.
const ANSWER_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'Claude-SearchBot',
  'Claude-User',
];

const TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Meta-ExternalAgent',
  'Bytespider',
  'cohere-training-data-crawler',
  'Diffbot',
  'Omgilibot',
];

const RULES = `# Finbar Coffee robots.txt (generated from src/pages/robots.txt.ts)
# AI crawlers are split into two groups on purpose (docs/STRATEGY.md → EEAT, robots.txt and indexing):
# blocking a training crawler must never accidentally block an answer/citation crawler.
# One User-agent + rule pair per bot (not grouped) — see the comment above ANSWER_BOTS for why.

# --- AI answer / citation crawlers: ALLOWED ---------------------------------
# These fetch pages to answer a user's question and cite/link the source. They drive AI-referral traffic.
${ANSWER_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /\n`).join('\n')}
# --- AI model-training crawlers: BLOCKED --------------------------------------
# Opted out of model training (owner decision 2026-12-07). This does not affect the citation crawlers
# above, Google/Bing search, or Google AI Overviews (served by Googlebot, not Google-Extended).
${TRAINING_BOTS.map((bot) => `User-agent: ${bot}\nDisallow: /\n`).join('\n')}
# --- Everyone else (Googlebot, Bingbot, ...) ---------------------------------
User-agent: *
Allow: /

`;

export const GET: APIRoute = () =>
  new Response(`${RULES}Sitemap: ${SITE.url}/sitemap-index.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
