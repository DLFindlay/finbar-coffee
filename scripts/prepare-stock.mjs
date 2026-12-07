// Caps stock photo originals at 2400px on the long edge and re-encodes JPEGs at quality 82, in place.
// Astro generates the responsive AVIF/WebP sizes at build; this only keeps the committed originals small.
import { readdir, stat, rename } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('src/assets/stock');
const MAX = 2400;

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(jpe?g|png|webp)$/i.test(e.name)) yield p;
  }
}

for await (const file of walk(ROOT)) {
  const before = (await stat(file)).size;
  const img = sharp(file).rotate();
  const { width = 0, height = 0 } = await img.metadata();
  const ext = path.extname(file).toLowerCase();
  const out = file.replace(/\.[a-z]+$/i, ext === '.png' ? '.png' : ext === '.webp' ? '.webp' : '.jpg');
  let pipe = img.resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true });
  pipe = ext === '.png' ? pipe.png({ compressionLevel: 9 }) : ext === '.webp' ? pipe.webp({ quality: 82 }) : pipe.jpeg({ quality: 82, mozjpeg: true });
  await pipe.toFile(out + '.tmp');
  await rename(out + '.tmp', out);
  const after = (await stat(out)).size;
  console.log(`${path.relative(ROOT, out)}  ${width}x${height}  ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
}
