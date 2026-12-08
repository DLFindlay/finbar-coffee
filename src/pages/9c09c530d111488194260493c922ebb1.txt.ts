/**
 * Bing Webmaster Tools IndexNow API key file, hosted at the site root per
 * https://www.bing.com/indexnow/getstarted#implementation (key generated 2026-12-08).
 * Must return exactly the key as plain text so Bing/other search engines can verify URL
 * submissions to the `/indexnow` endpoint are made by the site owner.
 */
import type { APIRoute } from 'astro';

const KEY = '9c09c530d111488194260493c922ebb1';

export const GET: APIRoute = () =>
  new Response(KEY, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
