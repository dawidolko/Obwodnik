/*
 * Makes the brand files: favicon.svg and .ico, the app icons, the sharing
 * images in both languages and the README banner. The icons are the mark of
 * the header; the sharing images and the banner are the photograph of the home
 * page with its title and the name of the photographer. CHROME may name a
 * browser other than Playwright's own.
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

/* A Windows icon that wraps one 32 pixel PNG. */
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
const photo = readFileSync('public/photos/heroCabinet-l.webp').toString('base64');
const stripe = 'repeating-linear-gradient(115deg,#00853f 0 22px,#f5cf00 22px 30px)';

const card = (width, height, title, text, credit) =>
  `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}
body{position:relative;width:${width}px;height:${height}px;background:#000;color:#fff;font-family:Onest;overflow:hidden}
img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:0 62%}
.shade{position:absolute;inset:0;background:radial-gradient(90% 105% at 0 100%,rgb(0 0 0/.88) 0,rgb(0 0 0/.58) 46%,transparent 78%),linear-gradient(to top,rgb(0 0 0/.5) 0,transparent 30%)}
.stripe{position:absolute;inset:auto 0 0;height:12px;background:${stripe}}
.words{position:absolute;left:40px;bottom:52px;width:${Math.round(width * 0.62)}px}
.name{position:absolute;right:0;top:0;padding:14px 28px 14px 22px;background:#fff;color:#0a0a0a;display:flex;align-items:center;gap:14px;font:800 34px 'Mona Sans';font-stretch:112%;letter-spacing:-.03em}
.name svg{height:50px}
h1{font:900 ${Math.round(width * 0.062)}px/.98 'Mona Sans';font-stretch:125%;letter-spacing:-.028em;text-wrap:balance}
p{max-width:30em;margin-top:16px;font-size:24px;line-height:1.35}
.by{position:absolute;right:0;bottom:12px;padding:4px 16px;background:#000;font-size:15px}
</style><img src="data:image/webp;base64,${photo}"><div class="shade"></div><div class="name"><svg viewBox="0 0 40 48">${mark(0, 0, 1)}</svg>Obwodnik</div><div class="words"><h1>${title}</h1><p>${text}</p></div><div class="by">${credit}</div><div class="stripe"></div>`;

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
const words = (lang) => {
  const { home } = JSON.parse(readFileSync(`lang/${lang}.json`, 'utf8'));
  return [
    home.h1.replace(/ (\p{L}) /gu, ' $1\u00a0'),
    home.lead,
    `${lang === 'pl' ? 'Zdjęcie' : 'Photo'}: AndGra, CC0`,
  ];
};
for (const lang of ['pl', 'en']) {
  await sharp(await shot(card(1200, 630, ...words(lang)), 1200, 630))
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public/og-${lang}.jpg`);
}
await sharp(await shot(card(1600, 680, ...words('en')), 1600, 680))
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile('docs/readme/banner.jpg');
await browser.close();
console.log('Brand assets written');
