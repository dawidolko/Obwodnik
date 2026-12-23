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
const fonts = ['Unbounded', 'Onest']
  .flatMap((face) =>
    [
      ['polish', 'U+0104-017C'],
      ['latin', 'U+0000-00FF, U+2013-2212'],
    ].map(
      ([part, range]) =>
        `@font-face{font-family:'${face}';font-weight:400 800;unicode-range:${range};src:url(data:font/woff2;base64,${readFileSync(`src/assets/fonts/${face.toLowerCase()}-${part}.woff2`).toString('base64')}) format('woff2')}`,
    ),
  )
  .join('');
const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = ({ viewBox, inner }) => `<svg viewBox="${viewBox}">${inner}</svg>`;

const page = (title, text, stage, kind) => `<!doctype html><meta charset="utf-8"><style>
${fonts}${tokens}${css('figures')}${css('drawing')}${css('project')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;display:grid;grid-template-columns:510px 1fr;gap:40px;padding:56px 56px 78px 64px;background:var(--band);color:var(--on-band);font-family:Onest;overflow:hidden}
.name{display:flex;align-items:center;gap:12px;font:700 27px Unbounded}
.name i{width:30px;height:36px;border-radius:5px;background:#fff;border:3px solid #ffc21a}
h1{margin-top:44px;font:750 ${title.length > 26 ? 40 : 50}px/1.14 Unbounded;letter-spacing:-.025em;overflow-wrap:break-word}
p{margin-top:22px;font-size:25px;line-height:1.38;color:var(--on-band-soft)}
.plate{display:flex;align-items:center;justify-content:center;gap:14px;min-width:0;min-height:0;height:496px;padding:22px;border-radius:18px;background:#fff;color:var(--ink)}
.plate svg{min-width:0;max-width:100%;max-height:100%;flex:1 1 0;height:100%}
.part{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:250px 1fr;align-items:stretch;background:none;padding:0}
.part>div{display:flex;align-items:center;justify-content:center;min-height:0;padding:14px;border-radius:18px;background:#fff}
.part .model{grid-column:1/-1;background:radial-gradient(60% 90% at 50% 40%,#56616a,#22282c 80%)}
.part img{height:250px;width:auto}
.wire{position:absolute;left:0;right:0;height:7px}
</style><div><div class="name"><i></i>Obwodnik</div><h1>${escape(title)}</h1><p>${escape(text)}</p></div>
<div class="plate ${kind}">${stage}</div>
<div class="wire" style="bottom:42px;background:#84532f"></div><div class="wire" style="bottom:26px;background:#2b62a8"></div><div class="wire" style="bottom:10px;background:repeating-linear-gradient(90deg,#2f7a45 0 16px,#c9a81a 16px 30px)"></div>`;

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
