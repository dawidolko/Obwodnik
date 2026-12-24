/*
 * Fetches the photographs listed in src/lib/content/photos.ts from Wikimedia
 * Commons, scales them to two widths and writes them as WebP into
 * public/photos, with their sizes in src/lib/content/photo-sizes.json. A
 * photograph that is already there is left alone. The one behind the title of
 * the home page gets a third, wider copy for screens it has to fill.
 *
 *   npm run photos
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { ALL_PHOTOS } from '../../src/lib/content/photos.ts';

const API = 'https://commons.wikimedia.org/w/api.php?';
const HEADERS = { 'user-agent': 'static-site-photo-fetch/1.0' };
const FOLDER = 'public/photos';
const LIST = 'src/lib/content/photo-sizes.json';
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function get(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const response = await fetch(url, { headers: HEADERS });
    if (response.ok) return response;
    await pause(Number(response.headers.get('retry-after') ?? 2 + i * 3) * 1000);
  }
  throw new Error(`No answer for ${url}`);
}

mkdirSync(FOLDER, { recursive: true });
const sizes = JSON.parse(readFileSync(LIST, 'utf8'));
const missing = ALL_PHOTOS.filter(
  ({ id }) =>
    !sizes[id] || !existsSync(`${FOLDER}/${id}.webp`) || !existsSync(`${FOLDER}/${id}-s.webp`),
);

const title = (photo) => decodeURIComponent(photo.page.split('/wiki/')[1]).replaceAll('_', ' ');
const urls = new Map();
for (let i = 0; i < missing.length; i += 40) {
  const answer = await get(
    API +
      new URLSearchParams({
        action: 'query',
        format: 'json',
        formatversion: '2',
        prop: 'imageinfo',
        iiprop: 'url',
        iiurlwidth: '1280',
        titles: missing
          .slice(i, i + 40)
          .map(title)
          .join('|'),
      }),
  );
  for (const page of (await answer.json()).query.pages)
    urls.set(page.title, page.imageinfo[0].thumburl);
}

const queue = [...missing];
await Promise.all(
  [0, 1].map(async () => {
    for (let photo = queue.shift(); photo; photo = queue.shift()) {
      const file = Buffer.from(await (await get(urls.get(title(photo)))).arrayBuffer());
      const large = await sharp(file)
        .rotate()
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 76 })
        .toFile(`${FOLDER}/${photo.id}.webp`);
      await sharp(file)
        .rotate()
        .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 72 })
        .toFile(`${FOLDER}/${photo.id}-s.webp`);
      sizes[photo.id] = [large.width, large.height];
      await pause(300);
    }
  }),
);
for (const id of ['boardSlovakia']) {
  if (existsSync(`${FOLDER}/${id}-l.webp`)) continue;
  await sharp(`${FOLDER}/${id}.webp`)
    .resize({ width: 2000, kernel: 'lanczos3' })
    .sharpen({ sigma: 1.1, m1: 0.6, m2: 1.6 })
    .webp({ quality: 60, effort: 6 })
    .toFile(`${FOLDER}/${id}-l.webp`);
}
writeFileSync(
  LIST,
  `${JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, 2)}\n`,
);
console.log(`${missing.length} fetched, ${Object.keys(sizes).length} in all`);
