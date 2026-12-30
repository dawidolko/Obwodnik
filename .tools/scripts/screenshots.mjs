/*
 * Takes the README pictures from the served build: the home page, a step of the
 * course, the fault finder, the safety page and a cheat sheet, the project
 * of a flat with its consumer unit, the meter, a part in 3D, a solved task, a small consumer unit as devices and as a diagram, and
 * the phone views.
 *
 *   npm run build && npm run serve & npm run screenshots
 */
import { launch, open } from '../../tests/pages.mjs';

const browser = await launch();
const file = (name) => ({ path: `docs/readme/${name}.png` });
const phone = { viewport: { width: 390, height: 844 } };

for (const colorScheme of ['light', 'dark']) {
  const home = await open(browser, '/en/', { colorScheme });
  await home.waitForTimeout(6000);
  await home.screenshot(file(`home-${colorScheme}`));
  await home.context().close();

  if (colorScheme === 'light') {
    for (const [name, path] of [
      ['course', '/en/course/'],
      ['fault-finder', '/en/fault-finder/'],
      ['safety', '/en/safety/'],
      ['documents', '/en/documents/'],
    ]) {
      const page = await open(browser, path, { colorScheme });
      await page.waitForTimeout(600);
      await page.screenshot(file(name));
      await page.context().close();
    }
  }

  const flat = await open(browser, '/en/project/', { colorScheme });
  await flat.waitForSelector('astro-island:not([ssr]) .project');
  await flat.locator('.project').screenshot(file(`project-${colorScheme}`));
  if (colorScheme === 'light') {
    await flat.locator('.steps').getByRole('button', { name: 'Consumer unit' }).click();
    await flat.getByRole('button', { name: '3D view' }).click();
    await flat.waitForTimeout(2500);
    await flat.locator('.project').screenshot(file('project-board'));
  }
  await flat.context().close();

  const part = await open(browser, '/en/symbols/contactor/', { colorScheme });
  await part.waitForSelector('.device.live');
  await part.waitForTimeout(1800);
  await part.screenshot(file(`part-${colorScheme}`));
  await part.context().close();

  const symbols = await open(browser, '/en/symbols/switch-inter/', { colorScheme });
  await symbols
    .locator('.pairs')
    .first()
    .screenshot(file(`symbols-${colorScheme}`));
  await symbols.context().close();

  const small = await open(browser, '/en/', { colorScheme, ...phone });
  await small.waitForTimeout(1800);
  await small.screenshot(file(`home-phone-${colorScheme}`));
  await small.context().close();

  const lesson = await open(browser, '/en/lessons/two-way-switching/', { colorScheme });
  await lesson.getByRole('button', { name: 'Show a solution' }).click();
  await lesson.locator('[data-part="S1"] [data-act="toggle"]').first().click();
  await lesson.screenshot(file(`task-${colorScheme}`));
  await lesson.context().close();

  const task = await open(browser, '/en/lessons/one-lamp/', { colorScheme, ...phone });
  await task.getByRole('button', { name: 'Show a solution' }).click();
  await task.evaluate(() => window.scrollTo(0, 230));
  await task.screenshot(file(`task-phone-${colorScheme}`));
  await task.context().close();

  const bench = await open(browser, '/en/bench/', { colorScheme });
  await bench.getByRole('tab', { name: 'Save' }).click();
  await bench.getByLabel('Examples').selectOption('smallBoard');
  await bench.getByRole('tab', { name: 'What happens' }).click();
  if (colorScheme === 'dark')
    await bench.getByRole('button', { name: 'Diagram', exact: true }).click();
  await bench.waitForTimeout(600);
  await bench.locator('.bench').screenshot(file(`bench-${colorScheme}`));
  await bench.context().close();
}
const meter = await open(browser, '/en/meter/');
await meter.waitForSelector('astro-island:not([ssr]) .meter');
await meter.locator('astro-island:has(.meter)').evaluate((island) => island.scrollIntoView());
await meter.screenshot(file('meter'));
await meter.context().close();

for (const [page, name] of [
  ['protection', 'earthing'],
  ['underground-cables', 'trench'],
]) {
  const chapter = await open(browser, `/en/${page}/`, { viewport: { width: 1100, height: 900 } });
  await chapter.locator(`.drawing-${name}`).screenshot(file(name));
  await chapter.context().close();
}
await browser.close();
