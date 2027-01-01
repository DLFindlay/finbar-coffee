/**
 * JSON-LD builders. Every page emits one linked @graph (Organization, WebSite, WebPage, BreadcrumbList)
 * from the Base layout; pages add their own entities (Article, FAQPage, HowTo, Dataset, ItemList...).
 * Entities reference each other by @id so search and AI engines can join them up.
 */
import fs from 'node:fs';
import { SITE } from './site';
import type { Grinder } from './grinder-schema';
import { displayName } from './grinders';
import { AUTHORS, type Author } from './authors';
import { authorPath, grinderHref, isLive } from './pages';

export const ORG_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;
/** Stable Person @id: the profile page once /authors/ is live, the /about/ masthead anchor before. */
export const personId = (a: Author) => (isLive('/authors/') ? `${SITE.url}/authors/${a.id}/#person` : `${SITE.url}/about/#${a.id}`);
const abs = (path: string) => new URL(path, SITE.url).href;
const strip = (html: string) => html.replace(/<[^>]+>/g, '');

export function orgSchema() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: { '@type': 'ImageObject', url: abs('/logo.png'), width: 1080, height: 1080 },
    image: abs('/logo.png'),
    email: SITE.email,
    description: SITE.description,
    contactPoint: { '@type': 'ContactPoint', contactType: 'editorial', email: SITE.email, url: abs('/submit/') },
    /* sameAs: links Ahrefs' AI Discoverability check flagged this Organization entity as missing
       (2026-12-08). Only list profiles that are genuinely ours; added the social accounts below
       once they existed (2026-12-13), rather than inventing placeholders. */
    sameAs: [SITE.buyMeACoffee, SITE.social.instagram, SITE.social.linkedin, SITE.social.pinterest],
    publishingPrinciples: abs('/how-we-test/'),
    correctionsPolicy: abs('/how-we-test/#corrections'),
    ethicsPolicy: abs('/how-we-test/#ai'),
    actionableFeedbackPolicy: abs('/submit/'),
    founder: Object.values(AUTHORS).slice(0, 1).map((a) => ({ '@id': personId(a) }))[0],
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    description: SITE.description,
    inLanguage: 'en-US',
    publisher: { '@id': ORG_ID },
  };
}

export function webPageSchema(o: {
  path: string;
  title: string;
  description: string;
  type: string;
  image: string;
  published?: string;
  modified?: string;
  hasBreadcrumb: boolean;
  mainEntity?: string;
}) {
  const url = abs(o.path);
  return {
    '@type': o.type,
    '@id': `${url}#webpage`,
    url,
    name: o.title,
    description: o.description,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: o.image, width: 1200, height: 630 },
    ...(o.published ? { datePublished: o.published } : {}),
    ...(o.modified ? { dateModified: o.modified } : {}),
    ...(o.mainEntity ? { mainEntity: { '@id': o.mainEntity } } : {}),
    ...(o.hasBreadcrumb ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  const last = abs(items[items.length - 1].path);
  return {
    '@type': 'BreadcrumbList',
    '@id': `${last}#breadcrumb`,
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

export function personSchema(a: Author) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(a),
    name: a.name,
    jobTitle: a.role,
    description: a.bio,
    url: abs(authorPath(a.id)),
    worksFor: { '@id': ORG_ID },
  };
}

export function articleSchema(o: {
  path: string;
  title: string;
  description: string;
  published: string;
  modified: string;
  author: Author;
  image: string;
  section?: string;
}) {
  const url = abs(o.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: o.title,
    description: o.description,
    datePublished: o.published,
    dateModified: o.modified,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    image: { '@type': 'ImageObject', url: o.image, width: 1200, height: 630 },
    author: { '@type': 'Person', '@id': personId(o.author), name: o.author.name, url: abs(authorPath(o.author.id)) },
    publisher: { '@id': ORG_ID },
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    ...(o.section ? { articleSection: o.section } : {}),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: strip(i.a) },
    })),
  };
}

export function howToSchema(o: { name: string; description: string; path: string; totalTime?: string; supply?: string[]; tool?: string[]; steps: { name: string; text: string; anchor?: string }[] }) {
  const url = abs(o.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: o.name,
    description: o.description,
    url,
    ...(o.totalTime ? { totalTime: o.totalTime } : {}),
    ...(o.supply ? { supply: o.supply.map((name) => ({ '@type': 'HowToSupply', name })) } : {}),
    ...(o.tool ? { tool: o.tool.map((name) => ({ '@type': 'HowToTool', name })) } : {}),
    step: o.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: strip(s.text),
      ...(s.anchor ? { url: `${url}#${s.anchor}` } : {}),
    })),
  };
}

/**
 * Recipe markup for a simple, non-baked drink/dessert recipe. Deliberately minimal and
 * non-fabricated, same discipline as grinderProduct above: no aggregateRating, review or nutrition
 * fields, and no image unless a real photo is passed in, because we have not collected ratings or
 * verified nutrition data and don't fabricate either. Add those fields only once they're genuinely
 * earned (real reader ratings, a verified nutrition panel).
 */
export function recipeSchema(o: {
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime?: string;
  recipeYield?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: o.name,
    description: o.description,
    recipeIngredient: o.ingredients,
    recipeInstructions: o.instructions.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text: strip(text) })),
    ...(o.prepTime ? { prepTime: o.prepTime } : {}),
    ...(o.recipeYield ? { recipeYield: o.recipeYield } : {}),
  };
}

/**
 * Markup for an in-browser tool page (calculator, quiz, grid). Deliberately typed as WebPage, not
 * WebApplication/SoftwareApplication: Google's structured-data guidelines require an aggregateRating
 * or review on any SoftwareApplication subtype, and (per grinderProduct's comment above) we don't
 * fabricate ratings we haven't earned. Semrush's site audit flagged 75 "Software App" items as
 * invalid for exactly this missing field (2026-12-08) -- the fix is the honest type, not a rating.
 */
export function webAppSchema(name: string, path: string, description: string, featureList: string[] = [], inLanguage = 'en-US') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${abs(path)}#app`,
    name,
    url: abs(path),
    description,
    isAccessibleForFree: true,
    inLanguage,
    ...(featureList.length ? { about: featureList.map((f) => ({ '@type': 'Thing', name: f })) } : {}),
    publisher: { '@id': ORG_ID },
  };
}

/**
 * Product markup for grinders: name, brand, burr spec and a dated price offer.
 * Deliberately no Review / AggregateRating: we have not published reviews or collected ratings, and
 * Google treats review markup without visible, genuine reviews as spam (manual-action risk).
 * Add them alongside real hands-on reviews or reader ratings, never before.
 *
 * `image` is included only when we hold a real photo of that exact grinder (public/images/grinders/
 * {id}.png); we don't license or hotlink manufacturer/retailer product shots. Ahrefs flags every
 * grinder lacking one as "Missing required image property for Merchant listing" (2026-12-08) --
 * that's accurate and accepted: it costs us eligibility for Google's Merchant-listing rich result on
 * those 32 entries, which is the honest trade-off, not a bug to silently paper over with a stock or
 * placeholder image. Add `image` only as real per-grinder photos are sourced.
 */
export function grinderProduct(g: Grinder) {
  return {
    '@type': 'Product',
    '@id': abs(`/grinders/#${g.id}`),
    name: displayName(g),
    ...(g.brand ? { brand: { '@type': 'Brand', name: g.brand } } : {}),
    category: 'Coffee grinder',
    url: abs(grinderHref(g.id)),
    ...(fs.existsSync(`public/images/grinders/${g.id}.png`) ? { image: abs(`/images/grinders/${g.id}.png`) } : {}),
    ...(g.step_note ? { description: g.step_note } : {}),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Grinder type', value: g.category },
      { '@type': 'PropertyValue', name: 'Burr type', value: g.burr_type },
      { '@type': 'PropertyValue', name: 'Burr size', value: g.burr_size_mm, unitCode: 'MMT' },
      { '@type': 'PropertyValue', name: 'Adjustment', value: g.adjustment_type },
      ...(['espresso_um', 'filter_um', 'coarse_um'] as const)
        .filter((k) => g[k])
        .map((k) => ({ '@type': 'PropertyValue', name: `${k.split('_')[0]} range (approx.)`, minValue: g[k]!.min, maxValue: g[k]!.max, unitText: 'µm' })),
    ],
    offers: {
      '@type': 'Offer',
      price: g.price_usd,
      priceCurrency: g.price_currency,
      priceSpecification: { '@type': 'PriceSpecification', price: g.price_usd, priceCurrency: g.price_currency, validFrom: g.price_checked },
    },
  };
}

export function grinderItemList(list: Grinder[], name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: list.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, item: grinderProduct(g) })),
  };
}

export function pageItemList(name: string, pages: { path: string; title: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: pages.length,
    itemListElement: pages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(p.path), name: p.title })),
  };
}

export function datasetSchema(opts: { name: string; description: string; path: string; modified?: string; size?: number }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${abs(opts.path)}#dataset`,
    name: opts.name,
    description: opts.description,
    url: abs(opts.path),
    creator: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    license: abs('/terms/'),
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    keywords: ['coffee grinder', 'grind size', 'burr grinder', 'espresso grind', 'pour-over grind', 'microns'],
    measurementTechnique:
      'Specs and prices cross-checked against at least two independent sources (manufacturer and retailers). Micron ranges are reasoned estimates per grinder, not laboratory measurements.',
    variableMeasured: [
      'Burr type',
      'Burr diameter (mm)',
      'Adjustment mechanism',
      'Price (with date checked)',
      'Approximate espresso, filter and coarse particle-size ranges (µm)',
    ],
    ...(opts.size ? { size: `${opts.size} grinders` } : {}),
    ...(opts.modified ? { dateModified: opts.modified } : {}),
  };
}

/** Glossary page: one DefinedTerm per entry, each addressable by its #anchor. */
export function definedTermSetSchema(o: { name: string; path: string; terms: { id: string; name: string; description: string }[] }) {
  const url = abs(o.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${url}#terms`,
    name: o.name,
    url,
    hasDefinedTerm: o.terms.map((t) => ({
      '@type': 'DefinedTerm',
      '@id': `${url}#${t.id}`,
      name: t.name,
      description: strip(t.description),
      url: `${url}#${t.id}`,
      inDefinedTermSet: `${url}#terms`,
    })),
  };
}
