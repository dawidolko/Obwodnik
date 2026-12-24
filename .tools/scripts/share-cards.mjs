/*
 * Draws the sharing picture of every part, chapter, guide and tool, 1200 by
 * 630, in both languages, into public/og: a part with its model and its two
 * printed symbols, a chapter with its main drawing, a guide and a practice
 * page with their circuit, the flat project with a plan. Run it after a change
 * to a model, a symbol, a drawing or a name. CHROME may name another browser.
 *
 *   npm run share:cards
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { figure } from '../../src/lib/draw/figures.ts';
import { SYMBOLS } from '../../src/lib/draw/standard.ts';
import { sceneMarkup } from '../../src/lib/draw/scene.ts';
import { lessonById, solvedCircuit } from '../../src/lib/lessons.ts';
import { planPaper } from '../../src/lib/project/papers.ts';
import { preset } from '../../src/lib/project/plan.ts';
import { PART_TYPES, simulate } from '../../src/lib/sim/index.ts';

const DRAWINGS = {
  basics: 'waves',
  conductors: 'cable',
  protection: 'earthing',
  'surge-protection': 'spdLeads',
  'energy-meter': 'meterChain',
  'consumer-unit': 'protection',
  'phase-lamps': 'phaseLamps',
  rooms: 'plan',
  accessories: 'mounting',
  'underground-cables': 'trench',
  measurements: 'curves',
  faults: 'socketTnc',
  tools: 'socketFront',
};
const CIRCUITS = {
  'socket-wiring': 'socket',
  'two-way-switch-diagram': 'twoWay',
  'rcd-wiring': 'residual',
  'consumer-unit-diagram': 'spdBoard',
  'sockets-per-circuit': 'socketRow',
  'cable-size-calculator': 'overload',
  meter: 'smallBoard',
  exam: 'examStairs',
};
const slug = (type) => type.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const css = (name) => readFileSync(`src/styles/${name}.css`, 'utf8');
const tokens = css('global').match(/:root \{[\s\S]*?\n\}/)[0];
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
const logo = readFileSync('public/favicon.svg', 'utf8');
const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = ({ viewBox, inner }) => `<svg viewBox="${viewBox}">${inner}</svg>`;

const size = (title) => {
  const longest = Math.max(...title.split(' ').map((word) => word.length));
  return Math.min(title.length > 34 ? 40 : title.length > 20 ? 46 : 58, Math.floor(630 / longest));
};
const tie = (value) =>
  escape(value)
    .replace(/(?<=(^|\s)\p{L}) /gu, '\u00a0')
    .replace(/(?<=\d)-(?=\p{L})/gu, '\u2011');

const page = (title, text, stage, kind) => `<!doctype html><meta charset="utf-8"><style>
${fonts}${tokens}${css('figures')}${css('drawing')}${css('project')}
*{box-sizing:border-box;margin:0}
body{position:relative;width:1200px;height:630px;display:grid;grid-template-columns:480px 1fr;gap:40px;padding:0 0 12px 56px;background:#fff;color:var(--ink);font-family:Onest;overflow:hidden}
.words{display:flex;flex-direction:column;padding:40px 0 44px}
.name{display:flex;align-items:center;gap:12px;font:800 32px 'Mona Sans';font-stretch:112%;letter-spacing:-.03em}
.name svg{width:48px;height:48px;margin-left:-4px}
h1{margin-top:auto;font:880 ${size(title)}px/1.02 'Mona Sans';font-stretch:118%;letter-spacing:-.028em;overflow-wrap:break-word}
p{margin-top:20px;font-size:26px;line-height:1.36;color:var(--ink-soft)}
.plate{display:flex;align-items:center;justify-content:center;gap:14px;min-width:0;min-height:0;height:618px;padding:34px;background:var(--stage);color:var(--ink)}
.plate svg{min-width:0;max-width:100%;max-height:100%;flex:1 1 0;height:100%}
.chapter{padding:24px;border:24px solid var(--stage);background:#fff}
.part{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 210px;align-items:stretch;gap:0;padding:0}
.part>div{display:flex;align-items:center;justify-content:center;min-height:0;padding:18px;background:#fff;border:solid var(--line);border-width:2px 0 0 2px}
.part .model{grid-column:1/-1;border:0;background:none}
.part .model+div:last-child{grid-column:1/-1}
.part img{height:380px;width:auto}
.stripe{position:absolute;inset:auto 0 0;height:12px;background:var(--stripe)}
</style><div class="words"><div class="name">${logo}Obwodnik</div><h1>${tie(title)}</h1><p>${tie(text)}</p></div>
<div class="plate ${kind}">${stage}</div><div class="stripe"></div>`;

const partStage = (type) => {
  const model = readFileSync(`public/models/${type}-front.webp`).toString('base64');
  const { plan, circuit } = SYMBOLS[type];
  const boxes = [plan, circuit].filter(Boolean).map((item) => `<div>${svg(item)}</div>`);
  return `<div class="model"><img src="data:image/webp;base64,${model}"></div>${boxes.join('')}`;
};
const chapterStage = (id, lang) => {
  const drawing = figure(DRAWINGS[id], lang);
  /* Panels past the second would be too small to read. */
  const shown =
    id === 'protection' ? [drawing.panels[2]] : (drawing.panels ?? [drawing]).slice(0, 2);
  return shown.map(svg).join('');
};

/* The first sentence of a description says enough beside a picture. */
const first = (text) => text.split(/(?<=[.?]) /)[0];
const circuitStage = (id) => {
  const circuit = solvedCircuit(lessonById(CIRCUITS[id]));
  const { box, inner } = sceneMarkup(circuit, simulate(circuit), { view: 'picture', margin: 20 });
  return svg({ viewBox: `${box.x} ${box.y} ${box.w} ${box.h}`, inner });
};

mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let count = 0;
for (const lang of ['pl', 'en']) {
  const t = JSON.parse(readFileSync(`lang/${lang}.json`, 'utf8'));
  const cards = [
    ...PART_TYPES.map((type) => [
      `part-${slug(type)}`,
      page(t.parts[type].name, t.parts[type].does, partStage(type), 'part'),
    ]),
    ...Object.keys(DRAWINGS).map((id) => [
      id,
      page(t.pages[id].name, t.articleBlurbs[id], chapterStage(id, lang), 'chapter'),
    ]),
    ...Object.keys(CIRCUITS).map((id) => [
      id,
      page(t.pages[id].h1, first(t.pages[id].description), circuitStage(id), 'chapter'),
    ]),
    [
      'project',
      page(
        t.pages.project.h1,
        first(t.pages.project.description),
        planPaper(preset('flat2', lang), lang),
        'chapter',
      ),
    ],
  ];
  for (const [name, html] of cards) {
    await tab.setContent(html, { waitUntil: 'load' });
    await tab.evaluate(() => document.fonts.ready);
    await sharp(await tab.screenshot({ type: 'png' }))
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(`public/og/${lang}-${name}.jpg`);
    count += 1;
  }
}
await browser.close();
console.log(`${count} sharing pictures written`);
