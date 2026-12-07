/**
 * Ping IndexNow (Bing, Yandex, Seznam, Naver and other participating engines) with every URL in the
 * built sitemap. Run after a production deploy:  npm run indexnow
 * The key file public/0ceadc05dcea3d8e9c9cf96e029fb4af.txt must be live on the site for the ping to be accepted.
 */
import fs from 'node:fs';

const KEY = '0ceadc05dcea3d8e9c9cf96e029fb4af';
const HOST = 'finbarcoffee.com';
const xml = fs.readFileSync('dist/sitemap-0.xml', 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok && res.status !== 202) process.exit(1);
