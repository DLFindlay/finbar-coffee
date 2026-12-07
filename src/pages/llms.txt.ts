/**
 * llms.txt (https://llmstxt.org): a plain-text map of the site for AI answer engines.
 * Generated from the page registry so it never drifts from the real pages.
 */
import type { APIRoute } from 'astro';
import { LIVE_PAGES, READING_LIST, RECIPE_PAGES, isLive } from '../lib/pages';
import { BREW_METHODS } from '../lib/brew-methods';
import { grinders, datasetModified } from '../lib/grinders';
import { SITE } from '../lib/site';

export const GET: APIRoute = () => {
  const u = (p: string) => `${SITE.url}${p}`;
  const tools = LIVE_PAGES.filter((p) => p.section === 'tool');
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description} Micron ranges are approximate buckets for comparison, not lab measurements. Every grinder price carries the date it was checked.`,
    '',
    `${grinders.length ? `Grinder dataset: ${grinders.length} grinders${datasetModified ? `, last checked ${datasetModified}` : ''}. ` : ''}Units default to US customary (°F, oz, fl oz) with metric on the same pages.`,
    '',
    '## Tools',
    '',
    ...tools.map((p) => `- [${p.title}](${u(p.path)}): ${p.blurb ?? ''}`),
    '',
    '## Guides',
    '',
    ...READING_LIST.filter((p) => p.section === 'guide').map((p) => `- [${p.title}](${u(p.path)}): ${p.blurb ?? ''}`),
    '',
    ...(RECIPE_PAGES.length
      ? [
          '## Recipes',
          '',
          'Named brewing methods; every number is taken from the creator’s own video or page, which each recipe links.',
          '',
          ...RECIPE_PAGES.map((p) => `- [${p.title}](${u(p.path)}): ${p.blurb ?? ''}`),
          '',
        ]
      : []),
    '## Quick reference: grind and ratio by brew method',
    '',
    ...BREW_METHODS.map(
      (m) =>
        `- ${m.name}: ${m.grindLabel.toLowerCase()} grind (~${m.micron.min}–${m.micron.max} µm), ratio 1:${m.ratio.min}–1:${m.ratio.max}, ${
          m.tempF ? `${m.tempF.min}–${m.tempF.max}°F` : 'room temperature or cold'
        }, ${m.time}`,
    ),
    '',
    '## About',
    '',
    `- [How we test and where our numbers come from](${u('/how-we-test/')})`,
    `- [About and masthead](${u('/about/')})`,
    ...(isLive('/authors/') ? [`- [Authors and editors](${u('/authors/')})`] : []),
    `- [Send a correction](${u('/submit/')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
