/*
 * Draws a still picture of every 3D model into public/models: the one shown
 * before the model has loaded, on the cards, and where WebGL is missing.
 * CHROME names a browser when Playwright's own is not installed.
 *
 *   npm run posters            all parts
 *   npm run posters -- mcb led only these
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { createServer } from 'vite';
import { PART_TYPES } from '../../src/lib/sim/index.ts';

const FOLDER = process.env.OUT ?? 'public/models';
const asked = process.argv.slice(2);
mkdirSync(FOLDER, { recursive: true });
const server = await createServer({
  root: process.cwd(),
  configFile: false,
  logLevel: 'error',
  server: { port: 4899 },
});
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.goto('http://localhost:4899/.tools/posters/index.html');
await page.waitForFunction(() => 'snap' in window);
for (const type of asked.length ? asked : PART_TYPES)
  for (const side of ['front', 'ends']) {
    const url = await page.evaluate(([part, view]) => window.snap(part, view), [type, side]);
    await sharp(Buffer.from(url.split(',')[1], 'base64'))
      .resize(640)
      .webp({ quality: 82, alphaQuality: 90 })
      .toFile(`${FOLDER}/${type}-${side}.webp`);
  }
await browser.close();
await server.close();
