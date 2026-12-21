/*
 * Makes the brand files from the site's own drawings: favicon.svg and .ico,
 * the app icons, the sharing images in both languages and the README banner.
 * The circuit on them is a real solved task, simulated and drawn by the same
 * code as the bench. CHROME may name a browser other than Playwright's own.
 *
 *   npm run brand:assets
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { sceneMarkup } from '../../src/lib/draw/scene.ts';
import { lessonById, solvedCircuit } from '../../src/lib/lessons.ts';
import { initialState, simulate } from '../../src/lib/sim/index.ts';

const mark = (x, y, scale) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="2" y="2" width="36" height="44" rx="4" fill="#fbfcfb" stroke="#18242b" stroke-width="2.4"/><path d="M2 14H38M2 35H38" stroke="#18242b" stroke-width="1.8"/><rect x="13" y="17.5" width="14" height="14.5" rx="1.5" fill="#18242b"/><rect x="15" y="19" width="10" height="7" rx="1" fill="#f2b600"/><circle cx="20" cy="8" r="2.8" fill="#d8b25a" stroke="#18242b" stroke-width="1.4"/><circle cx="20" cy="40.5" r="2.8" fill="#d8b25a" stroke="#18242b" stroke-width="1.4"/></g>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${mark(4, 0, 1)}</svg>`;
const icon = (scale) => {
  const side = 48 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M0 0H100V100H0z" fill="#7b3f1d"/><path d="M0 ${50 - side * 0.2}H100V${50 + side * 0.2}H0z" fill="#c3ccca" stroke="#18242b" stroke-width="1.5"/>${mark(50 - 20 * scale, 50 - 24 * scale, scale)}</svg>`;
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

const font = (name) =>
  readFileSync(`src/assets/fonts/encode-sans-${name}-wdth-normal.woff2`).toString('base64');
const fonts = [
  ['latin-ext', 'U+0100-02BA'],
  ['latin', 'U+0000-00FF, U+2190-2193, U+2212'],
]
  .map(
    ([name, range]) =>
      `@font-face{font-family:'Encode Sans';font-weight:100 900;font-stretch:75% 125%;unicode-range:${range};src:url(data:font/woff2;base64,${font(name)}) format('woff2')}`,
  )
  .join('');
const tokens = readFileSync('src/styles/global.css', 'utf8').match(/:root \{[\s\S]*?\n\}/)[0];

function drawing(id) {
  const circuit = solvedCircuit(lessonById(id));
  const result = simulate(circuit, initialState(circuit));
  const { box, inner } = sceneMarkup(circuit, result, { margin: 12 });
  return `<svg viewBox="${box.x} ${box.y} ${box.w} ${box.h}">${inner}</svg>`;
}

const card = (width, height, title, text) =>
  `<!doctype html><meta charset="utf-8"><style>${fonts}${tokens}${readFileSync('src/styles/drawing.css', 'utf8')}
*{box-sizing:border-box;margin:0}
body{width:${width}px;height:${height}px;display:grid;grid-template-columns:1fr ${Math.round(width * 0.43)}px;background:var(--wall);color:var(--ink);font-family:'Encode Sans';overflow:hidden}
.words{padding:${height * 0.1}px ${height * 0.06}px 0 ${height * 0.11}px}
.name{display:flex;align-items:center;gap:${height * 0.025}px;font-weight:740;font-stretch:116%;font-size:${height * 0.06}px}
.name svg{height:${height * 0.105}px}
h1{margin-top:${height * 0.1}px;font-size:${width * 0.05}px;font-weight:740;font-stretch:112%;line-height:1.08;letter-spacing:-0.01em}
p{margin-top:${height * 0.045}px;font-size:${height * 0.045}px;line-height:1.4;color:var(--ink-soft)}
.board{background:var(--board);border-left:3px solid var(--edge);display:grid;place-items:center;padding:${height * 0.04}px ${height * 0.04}px ${height * 0.07}px}
.board svg{width:100%;height:${height * 0.87}px}
.stripe{position:absolute;inset:auto 0 0;height:${height * 0.03}px;background:repeating-linear-gradient(115deg,#2f8a3a 0 ${height * 0.05}px,#f2c400 ${height * 0.05}px ${height * 0.1}px)}
</style><div class="words"><div class="name"><svg viewBox="0 0 40 48">${mark(0, 0, 1)}</svg>Obwodnik</div><h1>${title}</h1><p>${text}</p></div><div class="board">${drawing('twoWay')}</div><div class="stripe"></div>`;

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
      'Obwody, które łączysz na ekranie',
      'Osiemnaście zadań, od jednej lampy do małej rozdzielnicy. Symulacja mówi, co nie działa i dlaczego.',
    ),
    1200,
    630,
  ),
);
const english = [
  'Circuits you wire on the screen',
  'Eighteen tasks, from one lamp to a small consumer unit. The simulation says what does not work and why.',
];
writeFileSync('public/og-en.png', await shot(card(1200, 630, ...english), 1200, 630));
writeFileSync('docs/readme/banner.png', await shot(card(1600, 640, ...english), 1600, 640));
await browser.close();
console.log('Brand assets written');
