/*
 * Makes the brand files from the site's own drawings: favicon.svg and .ico,
 * the app icons, the sharing images in both languages and the README banner.
 * The devices on them are the stills of the 3D models, so run `npm run
 * posters` first. CHROME may name a browser other than Playwright's own.
 *
 *   npm run brand:assets
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const mark = (x, y, scale) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="2" y="2" width="36" height="44" rx="4" fill="#ffffff" stroke="#15191c" stroke-width="2.4"/><path d="M2 14H38M2 35H38" stroke="#15191c" stroke-width="1.8"/><rect x="13" y="17.5" width="14" height="14.5" rx="1.5" fill="#15191c"/><rect x="15" y="19" width="10" height="7" rx="1" fill="#ffc21a"/><circle cx="20" cy="8" r="2.8" fill="#d8b25a" stroke="#15191c" stroke-width="1.4"/><circle cx="20" cy="40.5" r="2.8" fill="#d8b25a" stroke="#15191c" stroke-width="1.4"/></g>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${mark(4, 0, 1)}</svg>`;
const icon = (scale) => {
  const side = 48 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M0 0H100V100H0z" fill="#191d20"/><path d="M0 ${50 - side * 0.2}H100V${50 + side * 0.2}H0z" fill="#8d989d" stroke="#15191c" stroke-width="1.5"/>${mark(50 - 20 * scale, 50 - 24 * scale, scale)}</svg>`;
};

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
  ['Unbounded', '500 800'],
  ['Onest', '400 800'],
]
  .flatMap(([face, weights]) =>
    [
      ['polish', 'U+0104-017C'],
      ['latin', 'U+0000-00FF, U+2013-2212'],
    ].map(
      ([part, range]) =>
        `@font-face{font-family:'${face}';font-weight:${weights};unicode-range:${range};src:url(data:font/woff2;base64,${readFileSync(`src/assets/fonts/${face.toLowerCase()}-${part}.woff2`).toString('base64')}) format('woff2')}`,
    ),
  )
  .join('');
const tokens = readFileSync('src/styles/global.css', 'utf8').match(/:root \{[\s\S]*?\n\}/)[0];

const still = (type) =>
  `<img class="${type}" src="data:image/webp;base64,${readFileSync(`public/models/${type}-front.webp`).toString('base64')}">`;

/* The ground of the site's heroes: the slots of a mounting plate and three wires below. */
const wires = (width, height) => {
  const line = (n, colour, dash = '') =>
    `<path d="M0 ${height * (0.915 + n * 0.028)}H${width}" stroke="${colour}" stroke-width="${height * 0.012}" ${dash}/>`;
  const slots = `<pattern id="p" width="48" height="40" patternUnits="userSpaceOnUse"><path d="M8 10H20M32 30H44" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/></pattern><rect width="100%" height="100%" fill="url(#p)" opacity="0.07"/>`;
  return `<svg class="ground" width="${width}" height="${height}" fill="none">${slots}${line(0, '#84532f')}${line(1, '#2b62a8')}${line(2, '#2f7a45')}${line(2, '#c9a81a', 'stroke-dasharray="14 18"')}</svg>`;
};

const card = (width, height, title, text) =>
  `<!doctype html><meta charset="utf-8"><style>${fonts}${tokens}
*{box-sizing:border-box;margin:0}
body{width:${width}px;height:${height}px;display:grid;grid-template-columns:1fr ${Math.round(width * 0.44)}px;background:radial-gradient(60% 90% at 74% 45%,#56616a,var(--band) 78%);color:var(--on-band);font-family:'Onest';overflow:hidden}
.words{padding:${height * 0.1}px ${height * 0.06}px 0 ${height * 0.11}px}
.name{display:flex;align-items:center;gap:${height * 0.025}px;font:700 ${height * 0.05}px Unbounded}
.name svg{height:${height * 0.105}px}
h1{margin-top:${height * 0.1}px;font:750 ${width * 0.04}px/1.12 Unbounded;letter-spacing:-0.025em}
p{margin-top:${height * 0.045}px;font-size:${height * 0.045}px;line-height:1.4;color:var(--on-band-soft)}
.ground{position:absolute;inset:0}.words,.stage{position:relative}
.stage img{position:absolute;height:${height * 0.98}px}
.stage .rcd2{left:${-height * 0.22}px;top:${height * 0.01}px}
.stage .socket{left:${height * 0.3}px;top:${height * 0.36}px;height:${height * 0.62}px}
.stage .joint{left:${height * 0.34}px;top:${-height * 0.02}px;height:${height * 0.44}px}
</style>${wires(width, height)}<div class="words"><div class="name"><svg viewBox="0 0 40 48">${mark(0, 0, 1)}</svg>Obwodnik</div><h1>${title}</h1><p>${text}</p></div><div class="stage">${still('joint')}${still('socket')}${still('rcd2')}</div>`;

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
writeFileSync(
  'public/og-pl.png',
  await shot(
    card(
      1200,
      630,
      'Obróć, rozpoznaj, podłącz.',
      '37 części w 3D, ich symbole, zaciski i 18 obwodów do połączenia na ekranie.',
    ),
    1200,
    630,
  ),
);
const english = [
  'Turn it, name it, wire it.',
  '37 parts in 3D with their symbols and terminals, and 18 circuits to wire on the screen.',
];
writeFileSync('public/og-en.png', await shot(card(1200, 630, ...english), 1200, 630));
writeFileSync('docs/readme/banner.png', await shot(card(1600, 640, ...english), 1600, 640));
await browser.close();
console.log('Brand assets written');
