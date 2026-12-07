/**
 * robots.txt, generated so the Sitemap line always points at the canonical origin (src/lib/site-url.mjs).
 * Edit the crawler rules here.
 */
import type { APIRoute } from 'astro';
import { SITE } from '../lib/site';

const RULES = `# Finbar Coffee robots.txt (generated from src/pages/robots.txt.ts)
# AI crawlers are split into two groups on purpose (docs/STRATEGY.md → EEAT, robots.txt and indexing):
# blocking a training crawler must never accidentally block an answer/citation crawler.

# --- AI answer / citation crawlers: ALLOWED ---------------------------------
# These fetch pages to answer a user's question and cite/link the source. They drive AI-referral traffic.
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Claude-SearchBot
User-agent: Claude-User
Allow: /

# --- AI model-training crawlers: BLOCKED --------------------------------------
# Opted out of model training (owner decision 2026-12-07). This does not affect the citation crawlers
# above, Google/Bing search, or Google AI Overviews (served by Googlebot, not Google-Extended).
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: anthropic-ai
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: Meta-ExternalAgent
User-agent: Bytespider
User-agent: cohere-training-data-crawler
User-agent: Diffbot
User-agent: Omgilibot
Disallow: /

# --- Everyone else (Googlebot, Bingbot, ...) ---------------------------------
User-agent: *
Allow: /

`;

export const GET: APIRoute = () =>
  new Response(`${RULES}Sitemap: ${SITE.url}/sitemap-index.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
