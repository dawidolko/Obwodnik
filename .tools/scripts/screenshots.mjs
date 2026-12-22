/*
 * Takes the README pictures from the served build: the home page, a part in
 * 3D, a solved task, a small consumer unit as devices and as a diagram, and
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
  await home.waitForSelector('.device.live');
  await home.waitForTimeout(1800);
  await home.screenshot(file(`home-${colorScheme}`));
  await home.context().close();

  const part = await open(browser, '/en/symbols/contactor/', { colorScheme });
  await part.waitForSelector('.device.live');
  await part.waitForTimeout(1800);
  await part.screenshot(file(`part-${colorScheme}`));
  await part.context().close();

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
  await bench.locator('.bench').screenshot(file(`bench-${colorScheme}`));
  await bench.context().close();
}
await browser.close();
