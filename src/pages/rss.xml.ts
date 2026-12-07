import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { READING_LIST, RECIPE_PAGES } from '../lib/pages';
import { SITE } from '../lib/site';

export const GET: APIRoute = (context) =>
  rss({
    title: `${SITE.name} guides`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: [...READING_LIST, ...RECIPE_PAGES]
      .sort((a, b) => b.modified.localeCompare(a.modified))
      .map((p) => ({
        title: p.title,
        link: p.path,
        description: p.blurb,
        pubDate: new Date(`${p.published}T12:00:00Z`),
      })),
    customData: '<language>en-us</language>',
  });
