import { SITE } from './site';
import type { Grinder } from './grinder-schema';
import { displayName } from './grinders';

const strip = (html: string) => html.replace(/<[^>]+>/g, '');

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

export function webAppSchema(name: string, path: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url: `${SITE.url}${path}`,
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (runs in the browser)',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
  };
}

/**
 * Product markup for grinders: name, brand, burr spec and a dated price offer.
 * No Review / AggregateRating: we have not published reviews or collected ratings, and marking up
 * reviews that don't exist breaks Google's structured-data policy. Add them only alongside real reviews.
 */
export function grinderProduct(g: Grinder) {
  return {
    '@type': 'Product',
    name: displayName(g),
    ...(g.brand ? { brand: { '@type': 'Brand', name: g.brand } } : {}),
    category: 'Coffee grinder',
    url: `${SITE.url}/grinders/#${g.id}`,
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Burr type', value: g.burr_type },
      { '@type': 'PropertyValue', name: 'Burr size', value: g.burr_size_mm, unitCode: 'MMT' },
      { '@type': 'PropertyValue', name: 'Adjustment', value: g.adjustment },
    ],
    offers: {
      '@type': 'Offer',
      price: g.price,
      priceCurrency: g.price_currency,
    },
  };
}

export function grinderItemList(list: Grinder[], name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: list.length,
    itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, item: grinderProduct(g) })),
  };
}

export function datasetSchema(opts: { name: string; description: string; path: string; modified?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: opts.name,
    description: opts.description,
    url: `${SITE.url}${opts.path}`,
    creator: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    license: `${SITE.url}/terms/`,
    isAccessibleForFree: true,
    ...(opts.modified ? { dateModified: opts.modified } : {}),
  };
}
