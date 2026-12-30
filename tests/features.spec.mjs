/*
 * Every main feature once on a wide window and once on a phone, by the means
 * a visitor has there: the flat on the home page, the menus, the language and
 * the theme, the flat project from the plan to a trial, the meter with its
 * report, an exam sheet wired to the end, a task made from a circuit, a guide
 * that opens its circuit, the accessibility panel, a step of the course, the
 * fault finder, a round of questions with the progress in a file, the search,
 * one cheat sheet sent to print, and the way from a photograph to an answer.
 *
 *   npm run build && npm run serve & npm run test:features
 * The meter: every row measured, judged, corrected and right in the end.
 * wrong: The first correction clears the marks, so the wrong rows are listed before.
 */
import { readFileSync } from 'node:fs';
import { specOf } from '../src/lib/sim/index.ts';
import { lessonById } from '../src/lib/lessons.ts';
import { HOME, launch, open, reporter } from './pages.mjs';

const browser = await launch();
const { check, finish } = reporter();
const SIZES = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

for (const viewport of SIZES) {
  const phone = viewport.width < 768;
  const at = `${viewport.width}:`;
  const visit = (path, options = {}) =>
    open(browser, path, { viewport, hasTouch: phone, ...options });
  const press = (locator) => (phone ? locator.tap() : locator.click());
  const done = async (page, name) => {
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    check(wide <= viewport.width, `${at} ${name}: no sideways scroll`, String(wide));
    check(page.errors.length === 0, `${at} ${name}: no errors`, page.errors.join('; '));
    await page.context().close();
  };

  {
    const page = await visit('/', { reducedMotion: 'reduce' });
    await page.waitForSelector('astro-island:not([ssr]) .house');
    const lit = () => page.locator('.lamp.on').count();
    const said = page.locator('.house .said');
    check((await lit()) === 11, `${at} house: every lamp is on at the start`, String(await lit()));
    const breaker = page.getByRole('switch', { name: 'Światło, parter' });
    await press(breaker);
    check((await lit()) === 8, `${at} house: a breaker darkens its three lamps`);
    const salon = page.getByRole('button', { name: 'Światło: Salon' });
    await salon.focus();
    await page.keyboard.press('Enter');
    check(/nie ma zasilania/.test(await said.innerText()), `${at} house: a dead lamp is explained`);
    await press(breaker);
    await page.keyboard.press('Tab');
    await salon.focus();
    await page.keyboard.press('Space');
    check((await lit()) === 10, `${at} house: a room turns its own lamp`);
    await press(page.getByRole('switch', { name: 'Główny' }));
    check((await lit()) === 0, `${at} house: the main switch cuts off everything`);
    await done(page, 'house');
  }

  {
    const page = await visit('/');
    const kitchen = page.getByRole('button', { name: 'Światło: Aneks' });
    await kitchen.scrollIntoViewIfNeeded();
    await page.waitForSelector('astro-island:not([ssr]) .flat');
    await press(kitchen);
    check((await kitchen.getAttribute('aria-pressed')) === 'true', `${at} hero: a room lights up`);
    const more = page.getByRole('button', { name: 'Dołącz grzejnik' });
    for (let i = 0; i < 3; i += 1) await press(more);
    const said = page.locator('.flat .said');
    check(/28,7/.test(await said.innerText()), `${at} hero: three heaters trip the breaker`);
    await press(page.getByRole('button', { name: 'Odłącz grzejnik' }));
    await press(page.getByRole('button', { name: /^F4 B16/ }));
    check(
      /19,1/.test(await said.innerText()),
      `${at} hero: with two it holds`,
      await said.innerText(),
    );
    await done(page, 'hero');
  }

  {
    const page = await visit('/meter/');
    if (phone) {
      await page
        .getByRole('button', { name: 'Menu' })
        .or(page.locator('[data-menu-open]'))
        .first()
        .tap();
      const sheet = page.locator('dialog.menu');
      check(await sheet.isVisible(), `${at} menu: the sheet opens`);
      await page.keyboard.press('Escape');
      check(!(await sheet.isVisible()), `${at} menu: Escape closes it`);
      await page.locator('[data-menu-open]').tap();
      await sheet.getByRole('link', { name: 'Egzamin ELE.02' }).tap();
    } else {
      const opener = page.getByRole('button', { name: 'Ćwiczenia' });
      await opener.focus();
      await page.keyboard.press('Enter');
      const menu = page.locator('#menu-learn');
      check(await menu.isVisible(), `${at} menu: it opens from the keyboard`);
      await page.keyboard.press('Escape');
      check(!(await menu.isVisible()), `${at} menu: Escape closes it`);
      await opener.click();
      await menu.getByRole('link', { name: /Egzamin/ }).click();
    }
    await page.waitForURL('**/exam/');
    check(true, `${at} menu: a link leads to the exam`);
    if (phone) await page.locator('[data-menu-open]').tap();
    await press(
      page.locator(phone ? 'dialog.menu a[hreflang=en]' : '.languages a[hreflang=en]').first(),
    );
    await page.waitForURL('**/en/exam/');
    check(true, `${at} language: the switch keeps the page`);
    const dark = () => page.evaluate(() => document.documentElement.dataset.theme ?? 'light');
    const before = await dark();
    await press(page.locator('[data-theme-toggle]'));
    const after = await dark();
    await page.reload({ waitUntil: 'networkidle' });
    check(
      before !== after && (await dark()) === after,
      `${at} theme: chosen and kept`,
      `${before} ${after}`,
    );
    await done(page, 'menus');
  }

  {
    const page = await visit('/project/', { permissions: ['clipboard-read', 'clipboard-write'] });
    await page.waitForSelector('astro-island:not([ssr]) .project');
    const step = (name) => press(page.locator('.steps').getByRole('button', { name }));
    const points = () => page.locator('.canvas [data-kind=point]').count();
    const count = await points();
    await press(page.locator('.tools').getByRole('button', { name: 'Gniazdo', exact: true }));
    const room = await page.locator('.canvas [data-kind=room]').first().boundingBox();
    const [x, y] = [room.x + room.width * 0.3, room.y + room.height * 0.35];
    if (phone) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    check((await points()) === count + 1, `${at} project: a socket lands on the plan`);
    await press(page.getByRole('button', { name: 'Cofnij' }));
    check((await points()) === count, `${at} project: undo takes it back`);
    await press(page.getByRole('button', { name: 'Ponów' }));
    await step('Obwody');
    await press(page.getByRole('button', { name: 'Podziel automatycznie' }));
    check(
      (await page.locator('.lines > li').count()) >= 6,
      `${at} project: the points are divided`,
    );
    await step('Rozdzielnica');
    await page.waitForTimeout(500);
    await press(page.getByRole('button', { name: 'Widok 3D' }));
    await page.waitForTimeout(1500);
    check((await page.locator('.canvas canvas').count()) === 1, `${at} project: the unit in 3D`);
    await press(page.getByRole('button', { name: 'Widok płaski' }));
    check(await page.locator('.canvas svg').first().isVisible(), `${at} project: the flat view`);
    await step('Dokumenty');
    for (const paper of await page.locator('.choices').getByRole('button').all()) {
      await press(paper);
      const shown = await page.locator('.canvas > *').first().boundingBox();
      check(shown && shown.height > 80, `${at} project: ${await paper.innerText()}`);
    }
    await step('Próba');
    await press(page.getByRole('button', { name: 'Załącz wszystko' }));
    await page.waitForTimeout(300);
    check((await page.locator('.canvas .lit').count()) >= 4, `${at} project: the rooms light up`);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      (async () => {
        await step('Dokumenty');
        await press(page.locator('.side').getByRole('button', { name: 'Zapisz plik' }));
      })(),
    ]);
    const saved = JSON.parse(readFileSync(await file.path(), 'utf8'));
    check(JSON.stringify(saved).length > 500, `${at} project: the file holds the project`);
    await press(page.locator('.side').getByRole('button', { name: 'Skopiuj link' }));
    await page.waitForTimeout(300);
    const url = await page.evaluate(() => navigator.clipboard.readText());
    const other = await visit(url.slice(HOME.length));
    await other.waitForSelector('astro-island:not([ssr]) .project');
    await other.waitForTimeout(400);
    check(
      (await other.locator('.canvas [data-kind=point]').count()) === count + 1,
      `${at} project: the link opens the same flat`,
    );
    await other.context().close();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await step('Plan');
    check((await points()) === count + 1, `${at} project: kept after a reload`);
    await done(page, 'project');
  }

  {
    const page = await visit('/meter/');
    await page.waitForSelector('astro-island:not([ssr]) .meter');
    const rows = await page.locator('.report tbody tr').all();
    for (const row of rows) {
      const [dial, ends] = (await row.locator('td').first().innerText()).trim().split(': ');
      const [a, b] = ends.trim().split(', ');
      await press(page.locator('.meter').getByRole('button', { name: dial, exact: true }));
      const leads = page.locator('.leads select');
      await leads.nth(0).selectOption({ label: a });
      await leads.nth(1).selectOption({ label: b });
      await press(page.locator('.save'));
      await press(row.getByRole('button', { name: 'dobry' }));
    }
    await press(page.getByRole('button', { name: 'Sprawdź protokół' }));
    const wrong = [];
    for (const row of rows)
      if (((await row.getAttribute('class')) ?? '').split(' ').includes('no')) wrong.push(row);
    for (const row of wrong) await press(row.getByRole('button', { name: 'zły' }));
    const again = page.getByRole('button', { name: 'Sprawdź protokół' });
    if (await again.count()) await press(again);
    check(
      (await page.getByText('Wszystkie oceny są trafne.').count()) === 1,
      `${at} meter: a report measured and judged row by row`,
    );
    await done(page, 'meter');
  }

  {
    const page = await visit('/exam/');
    await page.waitForSelector('astro-island:not([ssr]) .room');
    await press(page.getByRole('button', { name: 'Zacznij pracę' }));
    await page.waitForTimeout(500);
    const lesson = lessonById('examStairs');
    const parts = new Map(lesson.parts.map((part) => [part.id, part]));
    const spot = async (ref) => {
      const [id, terminal] = ref.split('.');
      const index = specOf(parts.get(id)).terminals.findIndex((item) => item.id === terminal);
      const box = await page
        .locator(`.stage [data-ends="${id}"] .t-clamp, .stage [data-ends="${id}"] .t-open`)
        .nth(index)
        .boundingBox();
      return [box.x + box.width / 2, box.y + box.height / 2];
    };
    await page.locator('.stage').evaluate((stage) => stage.scrollIntoView({ block: 'center' }));
    for (const wire of lesson.solution) {
      await page.locator('.desk select').first().selectOption(String(wire.mm2));
      for (const end of [wire.a, wire.b]) {
        const [x, y] = await spot(end);
        if (phone) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
      }
    }
    const laid = await page.locator('.stage [data-wire]').count();
    check(laid === lesson.solution.length, `${at} exam: the sheet is wired`, `${laid} wires`);
    for (const answer of await page.locator('.card fieldset').all())
      await answer.getByText('tak', { exact: true }).click();
    await press(page.getByRole('button', { name: 'Oddaj pracę' }));
    const total = await page.locator('.marks .total').innerText();
    check(/100 na 100/.test(total), `${at} exam: full marks for sound work`, total);
    await done(page, 'exam');
  }

  {
    const page = await visit('/bench/', { permissions: ['clipboard-read', 'clipboard-write'] });
    await press(page.locator('.starters button').first());
    await press(page.locator('#tab-file'));
    await page.getByLabel('Co trzeba zrobić').fill('Lampa ma świecić po załączeniu S1.');
    await press(page.getByRole('button', { name: 'Zrób link do zadania' }));
    const url = await page.getByLabel('Link do zadania').inputValue();
    const other = await visit(url.slice(HOME.length));
    await other.waitForSelector('.goal');
    check(
      (await other.locator('.goal').innerText()).startsWith('Lampa ma') &&
        (await other.locator('[data-wire]').count()) === 0,
      `${at} own task: the link brings the goal and the parts without wires`,
    );
    await press(other.getByRole('button', { name: 'Pokaż rozwiązanie' }));
    check((await other.locator('.solved').count()) === 1, `${at} own task: the model passes`);
    await press(other.getByRole('button', { name: 'Zakończ i wróć na swój stół' }));
    check((await other.locator('.goal').count()) === 0, `${at} own task: back to the bench`);
    await other.context().close();
    await done(page, 'own task');
  }

  {
    const page = await visit('/socket-wiring/');
    await press(page.getByRole('link', { name: 'Otwórz na stole' }).first());
    await page.waitForSelector('.bench[data-ready=yes]');
    await page.waitForTimeout(300);
    check((await page.locator('[data-wire]').count()) > 3, `${at} guide: its circuit opens`);
    await page.goto(`${HOME}/cable-size-calculator/`, { waitUntil: 'networkidle' });
    const answer = () => page.locator('.prose output, .prose [aria-live]').first().innerText();
    const first = await answer();
    await page.getByLabel(/^Moc/).fill('7200');
    check((await answer()) !== first, `${at} guide: the calculator answers`, first);
    await press(page.locator('.a11yp__toggle'));
    check(await page.locator('#a11yp-panel').isVisible(), `${at} accessibility: the panel opens`);
    await done(page, 'guide');
  }

  {
    const page = await visit('/course/current/');
    const first = page.locator('fieldset').first();
    await first.scrollIntoViewIfNeeded();
    await page.waitForSelector('astro-island:not([ssr]) fieldset');
    for (const option of await first.getByRole('button').all()) {
      await press(option);
      if (await first.locator('.right').count()) break;
    }
    check((await first.locator('.right').count()) === 1, `${at} course: a question is answered`);
    await page.goto(`${HOME}/course/`, { waitUntil: 'networkidle' });
    check((await page.locator('i.on').count()) === 1, `${at} course: the step is remembered`);
    check(
      /^\s*Dalej/.test(await page.locator('[data-course] a').innerText()),
      `${at} course: the button leads on`,
    );
    await done(page, 'course');
  }

  {
    const page = await visit('/search/');
    await page.getByRole('searchbox').fill('roznicowka');
    await page.waitForSelector('.found a');
    check(
      (await page.locator('.found a').allInnerTexts()).some((name) => /różnicow/i.test(name)),
      `${at} search: a word without Polish letters finds the device`,
    );
    check(/q=roznicowka/.test(page.url()), `${at} search: the address keeps the question`);
    await page.getByRole('searchbox').fill('qqzzxx');
    await page.waitForFunction(() => !document.querySelector('.found a'));
    check(
      await page.locator('.state[role=status]').isVisible(),
      `${at} search: nothing found is said aloud`,
    );
    await done(page, 'search');
  }

  {
    const page = await visit('/cheat-sheets/');
    await page.evaluate(() => {
      window.print = () => {
        window.printed = [...document.querySelectorAll('.card')].filter((card) =>
          card.hasAttribute('data-chosen'),
        ).length;
      };
    });
    await press(page.locator('.card [data-print]').nth(2));
    check(
      (await page.evaluate(() => window.printed)) === 1,
      `${at} cheat sheets: one sheet goes to print`,
    );
    await done(page, 'cheat sheets');
  }

  {
    const page = await visit('/safety/');
    const first = page.locator('.hazards li').first();
    await first.scrollIntoViewIfNeeded();
    await page.waitForSelector('.hazards li:first-child astro-island:not([ssr])');
    await press(first.getByRole('button', { name: 'Słaby styk, który się grzał' }));
    check(
      /Tak/.test(await first.innerText()),
      `${at} safety: a photograph is judged and explained`,
      await first.innerText(),
    );
    await done(page, 'safety');
  }

  {
    const page = await visit('/fault-finder/');
    await press(page.getByRole('button', { name: 'Coś wyłącza w rozdzielnicy' }));
    await press(page.getByRole('button', { name: 'Szeroki, z przyciskiem TEST' }));
    await press(page.getByRole('button', { name: 'Trzyma, a opada przy jednym urządzeniu' }));
    check(
      await page.getByRole('heading', { name: 'Upływ w urządzeniu' }).isVisible(),
      `${at} fault finder: a symptom leads to its cause`,
    );
    await press(page.locator('.path').getByRole('button', { name: /^Szeroki/ }));
    check(
      (await page.locator('.answers button').count()) === 3,
      `${at} fault finder: an answer can be taken back`,
    );
    await done(page, 'fault finder');
  }

  {
    const page = await visit('/questions/');
    await press(page.getByRole('button', { name: /^Bezpieczna praca/ }));
    for (let i = 0; i < 90 && (await page.locator('.answers').count()); i += 1) {
      const last = (i + Math.floor(i / 7)) % 3;
      await press(page.locator('.answers button').nth(last));
      await press(page.locator('.round > .btn'));
    }
    check(await page.locator('.result').isVisible(), `${at} questions: a round comes to its end`);
    const cards = await page.evaluate(() => localStorage.getItem('obwodnik:cards'));
    await page.locator('#file').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const saved = page.waitForEvent('download');
    await press(page.getByRole('button', { name: 'Zapisz postępy do pliku' }));
    const file = await (await saved).path();
    await page.evaluate(() => localStorage.clear());
    await page.locator('#file input').setInputFiles({
      name: 'postepy.json',
      mimeType: 'application/json',
      buffer: readFileSync(file),
    });
    await Promise.all([
      page.waitForEvent('load'),
      press(page.getByRole('button', { name: 'Zastąp' })),
    ]);
    check(
      (await page.evaluate(() => localStorage.getItem('obwodnik:cards'))) === cards,
      `${at} questions: progress comes back from a file`,
    );
    await done(page, 'questions');
  }
}

await browser.close();
finish();
