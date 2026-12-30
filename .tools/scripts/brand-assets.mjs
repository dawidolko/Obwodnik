/*
 * Makes the brand files: favicon.svg and .ico, the app icons and the README
 * banner. The icons are the mark of the header; the banner is the title of the
 * home page beside its house with every lamp on, laid together from the same
 * pictures the page uses. CHROME may name a browser other than Playwright's own. The pictures of shared links
 * (public/og, public/og-pl.jpg, public/og-en.jpg) are not drawn here:
 * standard/share in github.com/dawidolko/dawidolko photographs the pages and
 * adds the band.
 *
 *   npm run brand:assets
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const mark = (x, y, scale) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="2" y="2" width="36" height="44" fill="#ffffff" stroke="#0a0a0a" stroke-width="2.4"/><path d="M2 14H38M2 35H38" stroke="#0a0a0a" stroke-width="1.8"/><rect x="13" y="17.5" width="14" height="14.5" fill="#0a0a0a"/><rect x="15" y="19" width="10" height="7" fill="#00a04e"/><circle cx="20" cy="8" r="2.8" fill="#c3ccc7" stroke="#0a0a0a" stroke-width="1.4"/><circle cx="20" cy="40.5" r="2.8" fill="#c3ccc7" stroke="#0a0a0a" stroke-width="1.4"/></g>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${mark(4, 0, 1)}</svg>`;
const icon = (scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M0 0H100V100H0z" fill="#00753a"/>${mark(50 - 20 * scale, 50 - 24 * scale, scale)}</svg>`;

function ico(png) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(32, 6);
  header.writeUInt8(32, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
}

const fonts = [
  ['Mona Sans', 'mona-sans', '600 900', 'font-stretch:100% 125%;'],
  ['Onest', 'onest', '400 800', ''],
]
  .flatMap(([face, file, weights, more]) =>
    [
      ['polish', 'U+0104-017C'],
      ['latin', 'U+0000-00FF, U+2013-2212'],
    ].map(
      ([part, range]) =>
        `@font-face{font-family:'${face}';font-weight:${weights};${more}unicode-range:${range};src:url(data:font/woff2;base64,${readFileSync(`src/assets/fonts/${file}-${part}.woff2`).toString('base64')}) format('woff2')}`,
    ),
  )
  .join('');
const { HOUSE_CIRCUITS } = await import('../../src/lib/content/house.ts');
const house = await sharp('public/house/dusk-2400.webp')
  .composite(
    HOUSE_CIRCUITS.flatMap((circuit) => circuit.lamps).map(({ id, box }) => ({
      input: `public/house/${id}.webp`,
      left: box[0],
      top: box[1],
      blend: 'lighten',
    })),
  )
  .jpeg({ quality: 92 })
  .toBuffer();
const photo = house.toString('base64');
const stripe = 'repeating-linear-gradient(115deg,#00853f 0 22px,#f5cf00 22px 30px)';

const card = (width, height, title, text) =>
  `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}
body{position:relative;width:${width}px;height:${height}px;background:#0a1620;color:#fff;font-family:Onest;overflow:hidden}
img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:0 18%}
.stripe{position:absolute;inset:auto 0 0;height:10px;background:${stripe}}
.words{position:absolute;left:56px;top:0;bottom:10px;width:${Math.round(width * 0.325)}px;display:flex;flex-direction:column;justify-content:center}
.name{display:flex;align-items:center;gap:14px;margin-bottom:44px;font:900 34px 'Mona Sans';font-stretch:125%;letter-spacing:-.03em}
.name svg{height:50px}
h1{font:700 ${Math.round(width * 0.036)}px/1.1 'Mona Sans';letter-spacing:-.02em;text-wrap:balance}
p{margin-top:22px;color:#e6edf1;font-size:22px;line-height:1.5}
</style><img src="data:image/webp;base64,${photo}"><div class="words"><div class="name"><svg viewBox="0 0 40 48">${mark(0, 0, 1)}</svg>Obwodnik</div><h1>${title}</h1><p>${text}</p></div><div class="stripe"></div>`;

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
async function shot(html, width, height, options = {}) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png', ...options });
  await page.close();
  return png;
}
const picture = (svg, size) =>
  shot(
    `<!doctype html><style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
    size,
    size,
    { omitBackground: true },
  );

mkdirSync('docs/readme', { recursive: true });
writeFileSync('public/favicon.svg', `${favicon}\n`);
writeFileSync('public/favicon.ico', ico(await picture(favicon, 32)));
writeFileSync('public/apple-touch-icon.png', await picture(icon(1.5), 180));
writeFileSync('public/icon-192.png', await picture(icon(1.5), 192));
writeFileSync('public/icon-512.png', await picture(icon(1.5), 512));
writeFileSync('public/icon-maskable-512.png', await picture(icon(1.15), 512));
const { home } = JSON.parse(readFileSync('lang/en.json', 'utf8'));
const title = home.h1.replace(/ (\p{L}) /gu, ' $1\u00a0');
await sharp(await shot(card(1600, 680, title, home.lead), 1600, 680))
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile('docs/readme/banner.jpg');
await browser.close();
console.log('Brand assets written');
