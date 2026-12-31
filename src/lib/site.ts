import { resolveSiteUrl } from './site-url.mjs';

export const SITE = {
  name: 'Finbar Coffee',
  /** Canonical origin, from src/lib/site-url.mjs. */
  url: resolveSiteUrl(import.meta.env.PUBLIC_SITE_URL),
  email: 'hello@finbarcoffee.com',
  buyMeACoffee: 'https://buymeacoffee.com/finbarcoffee',
  social: {
    instagram: 'https://www.instagram.com/finbarcoffeeco/',
    linkedin: 'https://www.linkedin.com/company/finbar-coffee/',
    pinterest: 'https://www.pinterest.com/FinbarCoffeeCo/',
  },
  description:
    'Grinder reviews and comparisons, a grind size chart and a coffee-to-water ratio calculator built on a dated, audited dataset.',
};

export const NAV = [
  { href: '/grinders/', label: 'Compare grinders' },
  { href: '/grind-size-chart/', label: 'Grind size chart' },
  { href: '/coffee-ratio-calculator/', label: 'Ratio calculator' },
  { href: '/brew-recipe-finder/', label: 'Recipe finder' },
  { href: '/tools/', label: 'All tools' },
  { href: '/guides/', label: 'Guides' },
];

export const FOOTER_LINKS = [
  { href: '/about/', label: 'About & masthead' },
  { href: '/how-we-test/', label: 'How we test' },
  { href: '/submit/', label: 'Write for us / send a correction' },
  { href: '/affiliate-disclosure/', label: 'Affiliate disclosure' },
  { href: '/privacy/', label: 'Privacy policy' },
  { href: '/terms/', label: 'Terms of service' },
];
