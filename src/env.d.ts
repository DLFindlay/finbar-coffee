/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** Set once the first affiliate link on a page has rendered its "(affiliate)" marker. */
    affiliateMarked?: boolean;
  }
}

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_GTM_ID?: string;
  readonly PUBLIC_FORMSPREE_ID?: string;
  readonly PUBLIC_ADS_ENABLED?: string;
  readonly PUBLIC_AMAZON_TAG_US?: string;
  readonly PUBLIC_AMAZON_TAG_UK?: string;
  readonly PUBLIC_AWIN_PUBLISHER_ID?: string;
  readonly PUBLIC_ADSENSE_CLIENT?: string;
}
