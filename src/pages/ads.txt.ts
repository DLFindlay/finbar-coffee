/**
 * ads.txt (IAB): lists who may sell ad space on this site. Generated so it can't drift from the
 * configured publisher ID: set PUBLIC_ADSENSE_CLIENT (ca-pub-…) and the Google line appears. Until
 * then the file says there are no authorized sellers, which is true.
 * When moving to Journey/Mediavine/Raptive, their onboarding supplies the full line list; it goes here.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const client = import.meta.env.PUBLIC_ADSENSE_CLIENT?.trim();
  const pub = client?.replace(/^ca-/, '');
  const lines = ['# Finbar Coffee ads.txt (generated from src/pages/ads.txt.ts)'];
  if (pub && /^pub-\d{16}$/.test(pub)) lines.push(`google.com, ${pub}, DIRECT, f08c47fec0942fa0`);
  else lines.push('# No ad networks are authorized yet.');
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
