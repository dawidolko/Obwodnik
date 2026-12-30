/*
 * axe-core (WCAG 2.0, 2.1 and 2.2, levels A and AA) on every page in light
 * and dark, on a desktop and a phone, and on the bench with a circuit, an
 * open list, several parts chosen, a wire with a corner, the schematic view and a fault, on the steps of the flat project
 * and in the exam. With --states only these, without the walk through the
 * pages. Passing is a floor, not a certificate.
 *
 *   npm run build && npm run serve & npm run test:a11y
 * clear: The bar at the thumb covers whatever lies under it, so the row is reached
 * by focus first, which has to bring it out whole.
 * reducedMotion: Without fades, so no colour is measured half way.
 * The four combinations share nothing, so they run side by side.
 */
import { AxeBuilder } from '@axe-core/playwright';
import { HOME, launch, open, pagePaths, reporter } from './pages.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const browser = await launch();
const { check, finish } = reporter();

async function audit(page, name) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  check(
    violations.length === 0,
    name,
    violations
      .map((item) => `${item.id} ×${item.nodes.length} ${item.nodes[0]?.html.slice(0, 140)}`)
      .join('\n      '),
  );
}

const sizes = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
async function walk(colorScheme, size, viewport) {
  const page = await open(browser, '/', {
    colorScheme,
    viewport,
    reducedMotion: 'reduce',
  });
  for (const path of process.argv.includes('--states') ? [] : [...pagePaths(), '/404.html']) {
    await page.goto(`${HOME}${path}`, { waitUntil: 'networkidle' });
    await audit(page, `${colorScheme} ${size} ${path}`);
  }
  await page.goto(`${HOME}/bench/`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Zapis' }).click();
  await page.getByLabel('Przykłady').selectOption('smallBoard');
  await audit(page, `${colorScheme} ${size} bench with a circuit, files`);
  await page.getByRole('tab', { name: 'Połączenia' }).click();
  await page.locator('#bench-panel .line').first().click();
  await audit(page, `${colorScheme} ${size} bench with a wire selected, list`);
  await page.locator('.chosen').getByRole('button', { name: 'Dodaj zagięcie' }).click();
  await page.locator('#bench-panel li.chosen .cut').focus();
  const clear = await page.evaluate(() => {
    const { top, bottom } = document.activeElement.getBoundingClientRect();
    const bar = document.querySelector('.dock').getBoundingClientRect();
    return top >= 0 && bottom <= (bar.height > 0 ? bar.top : window.innerHeight);
  });
  check(clear, `${colorScheme} ${size} a focused button of the list is clear of the bar`);
  await audit(page, `${colorScheme} ${size} bench with a corner on a wire`);
  await page.locator('.bench .board').focus();
  await page.keyboard.press('Control+a');
  await page
    .locator(size === 'phone' ? '.gather' : '.several')
    .first()
    .click();
  await audit(page, `${colorScheme} ${size} bench with several parts chosen`);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Schemat', exact: true }).click();
  await page.getByRole('tab', { name: /Co się dzieje/ }).click();
  await audit(page, `${colorScheme} ${size} bench as a schematic, findings`);
  await page.goto(`${HOME}/project/`, { waitUntil: 'networkidle' });
  for (const step of ['Obwody', 'Rozdzielnica', 'Dokumenty', 'Próba']) {
    await page.locator('.steps').getByRole('button', { name: step }).click();
    await audit(page, `${colorScheme} ${size} project, ${step}`);
  }
  await page.getByRole('button', { name: 'Załącz wszystko' }).click();
  await audit(page, `${colorScheme} ${size} project under voltage`);
  await page.goto(`${HOME}/exam/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Zacznij pracę' }).click();
  await audit(page, `${colorScheme} ${size} exam, at work`);
  for (const answer of await page.locator('.card fieldset').all())
    await answer.getByText('nie', { exact: true }).click();
  await page.getByRole('button', { name: 'Oddaj pracę' }).click();
  await audit(page, `${colorScheme} ${size} exam, the score`);
  await page.goto(`${HOME}/fault-finder/`, { waitUntil: 'networkidle' });
  await page.locator('.wall button').nth(3).click();
  await audit(page, `${colorScheme} ${size} fault finder, a question`);
  await page.locator('.answers button').first().click();
  await audit(page, `${colorScheme} ${size} fault finder, a cause`);
  await page.goto(`${HOME}/questions/`, { waitUntil: 'networkidle' });
  await page.locator('.today .btn').click();
  await page.locator('.answers button').first().click();
  await audit(page, `${colorScheme} ${size} questions, answered`);
  await page.goto(`${HOME}/search/?q=gniazdo`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.found a');
  await audit(page, `${colorScheme} ${size} search, with results`);
  await page.context().close();
}

await Promise.all(
  ['light', 'dark'].flatMap((scheme) =>
    Object.entries(sizes).map(([size, viewport]) => walk(scheme, size, viewport)),
  ),
);

await browser.close();
finish();
