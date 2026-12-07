/**
 * Page registry: one row per indexable page. Feeds breadcrumbs, per-page social images (/og/*.png),
 * sitemap <lastmod>, the RSS feed and related-content links. Add a row when you add a page.
 * `modified` is the date the page's own content last changed (YYYY-MM-DD).
 */
export type Section = 'home' | 'tool' | 'guide' | 'about' | 'legal';

export interface PageMeta {
  path: string;
  title: string;
  /** Short label for breadcrumbs and cards. */
  short: string;
  section: Section;
  published: string;
  modified: string;
  /** One-line description reused on cards, RSS and llms.txt. */
  blurb?: string;
  /** Tool pages this page should send readers to next. */
  related?: string[];
}

const D = '2026-12-07';

export const PAGES: PageMeta[] = [
  { path: '/', title: 'Dial in your grinder, ratio and brew', short: 'Home', section: 'home', published: D, modified: D },
  {
    path: '/grinders/',
    title: 'Coffee grinder comparison',
    short: 'Compare grinders',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Filter grinders by category, burr type, adjustment, price and brew method; compare three side by side.',
    related: ['/guides/best-coffee-grinders/', '/guides/conical-vs-flat-burrs/', '/guides/hand-grinder-vs-electric/'],
  },
  {
    path: '/grind-size-chart/',
    title: 'Grind size chart for every brew method',
    short: 'Grind size chart',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Particle size, ratio, temperature and time for seven methods, plus a grinder-to-grinder converter.',
    related: ['/guides/espresso-vs-pour-over-grind/', '/guides/why-is-my-coffee-sour-or-bitter/', '/coffee-ratio-calculator/'],
  },
  {
    path: '/coffee-ratio-calculator/',
    title: 'Coffee to water ratio calculator',
    short: 'Ratio calculator',
    section: 'tool',
    published: D,
    modified: D,
    blurb: 'Change coffee, ratio or water and the rest follows. US ounces by default, metric on one tap.',
    related: ['/guides/coffee-to-water-ratio/', '/guides/why-is-my-coffee-sour-or-bitter/', '/grind-size-chart/'],
  },
  { path: '/guides/', title: 'Coffee guides', short: 'Guides', section: 'guide', published: D, modified: D },
  {
    path: '/guides/best-coffee-grinders/',
    title: 'The best coffee grinders, sorted by how you brew',
    short: 'Best coffee grinders',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'Shortlists for espresso, filter, hand and electric, generated from our dated dataset.',
    related: ['/grinders/', '/guides/hand-grinder-vs-electric/', '/guides/conical-vs-flat-burrs/'],
  },
  {
    path: '/guides/espresso-vs-pour-over-grind/',
    title: 'Espresso vs. pour-over grind: what actually changes',
    short: 'Espresso vs. pour-over grind',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'Why espresso needs about half the particle size, and which grinders can do both.',
    related: ['/grind-size-chart/', '/guides/why-is-my-coffee-sour-or-bitter/', '/guides/best-coffee-grinders/'],
  },
  {
    path: '/guides/why-is-my-coffee-sour-or-bitter/',
    title: 'Why is my coffee sour or bitter? A fix-it checklist',
    short: 'Sour or bitter coffee',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'A checklist that fixes most bad cups in the right order: ratio, grind, time, temperature.',
    related: ['/coffee-ratio-calculator/', '/grind-size-chart/', '/guides/espresso-vs-pour-over-grind/'],
  },
  {
    path: '/guides/coffee-to-water-ratio/',
    title: 'The coffee-to-water ratio, explained',
    short: 'Coffee-to-water ratio',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'What 1:16 means, where the standard numbers come from and how to convert tablespoons.',
    related: ['/coffee-ratio-calculator/', '/grind-size-chart/', '/guides/why-is-my-coffee-sour-or-bitter/'],
  },
  {
    path: '/guides/conical-vs-flat-burrs/',
    title: 'Conical vs. flat burrs: what the difference does to your cup',
    short: 'Conical vs. flat burrs',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'What burr shape does to particle spread, flavour and price.',
    related: ['/grinders/', '/guides/best-coffee-grinders/', '/guides/espresso-vs-pour-over-grind/'],
  },
  {
    path: '/guides/hand-grinder-vs-electric/',
    title: 'Hand grinder or electric? How to decide',
    short: 'Hand vs. electric grinders',
    section: 'guide',
    published: D,
    modified: D,
    blurb: 'Better burrs for less money, or time back every morning.',
    related: ['/grinders/', '/guides/best-coffee-grinders/', '/guides/conical-vs-flat-burrs/'],
  },
  { path: '/how-we-test/', title: 'How we test and where our numbers come from', short: 'How we test', section: 'about', published: D, modified: D },
  { path: '/about/', title: 'About Finbar Coffee', short: 'About', section: 'about', published: D, modified: D },
  { path: '/submit/', title: 'Write for us, or send a correction', short: 'Contribute', section: 'about', published: D, modified: D },
  { path: '/privacy/', title: 'Privacy Policy', short: 'Privacy', section: 'legal', published: D, modified: D },
  { path: '/terms/', title: 'Terms of Service', short: 'Terms', section: 'legal', published: D, modified: D },
  { path: '/affiliate-disclosure/', title: 'Affiliate & Amazon Associates Disclosure', short: 'Affiliate disclosure', section: 'legal', published: D, modified: D },
];

export const PAGE_BY_PATH = Object.fromEntries(PAGES.map((p) => [p.path, p])) as Record<string, PageMeta>;

/** Article guides, in display order (excludes the /guides/ index). */
export const GUIDE_PAGES = PAGES.filter((p) => p.section === 'guide' && p.path !== '/guides/');

/** Slug used for the page's social image, /og/{slug}.png */
export function ogSlug(path: string): string {
  return path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/\//g, '--');
}

/** Breadcrumb trail for a path, e.g. Home › Guides › Conical vs. flat burrs. */
export function breadcrumbs(path: string): { name: string; path: string }[] {
  if (path === '/') return [];
  const trail = [{ name: 'Home', path: '/' }];
  const parts = path.split('/').filter(Boolean);
  let acc = '/';
  for (const part of parts) {
    acc += `${part}/`;
    const meta = PAGE_BY_PATH[acc];
    if (meta) trail.push({ name: meta.short, path: acc });
  }
  return trail;
}

/** Cornerstone reading list shown on the homepage and /guides/: the chart page plus every guide. */
export const READING_LIST: PageMeta[] = [PAGE_BY_PATH['/grind-size-chart/'], ...GUIDE_PAGES];
