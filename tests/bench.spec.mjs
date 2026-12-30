/*
 * The bench driven like a visitor would: a mouse, a finger, the keyboard and
 * the text list each wire a real circuit in the built site, and the lamp has
 * to answer. Also undo, moving, panning, the schematic view, sharing by link,
 * saving, the files, faults and their explanation, progress of the tasks and
 * work without a network. Turning, mirroring, several parts at once and the
 * corners of a wire, each by mouse, finger and keyboard, and a link made by
 * version 2.3.1. And the models: the names on the stage, the choice
 * by photograph, and the still picture where the browser has no WebGL.
 *
 *   npm run build && npm run serve & npm run test:bench
 * Showing the solution is help, not a solved task.
 * A finger on a phone: parts from the palette, tap and tap, no page scroll lost.
 * Keyboard only: walk to the terminals on the drawing.
 * swipe: A finger that moves, which Playwright's own touchscreen cannot do.
 * tied: Every wire starts and ends in the middle of a terminal.
 * Without a network the bench works after one visit to the home page.
 */
import { readFileSync } from 'node:fs';
import { pathData } from '../src/lib/draw/router.ts';
import { CATALOG } from '../src/lib/sim/index.ts';
import { lessonById } from '../src/lib/lessons.ts';
import { HOME, launch, open, reporter } from './pages.mjs';

const browser = await launch();
const { check, finish } = reporter();
const TYPES = { X: 'supply1', F: 'mcb', S: 'switch1', E: 'lamp' };

async function spot(page, ref, type) {
  const [part, id] = ref.split('.');
  const index = CATALOG[type ?? TYPES[part[0]]].terminals.findIndex((item) => item.id === id);
  const box = await page
    .locator(`[data-ends="${part}"] .t-clamp, [data-ends="${part}"] .t-open`)
    .nth(index)
    .boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
}
const wires = (page) => page.locator('[data-wire]').count();
const tab = (page, name) => page.getByRole('tab', { name }).click();

{
  const page = await open(browser, '/');
  const status = page.locator('.hero-board .status');
  await status.scrollIntoViewIfNeeded();
  await page.waitForSelector('astro-island:not([ssr]) .hero-board');
  await page.mouse.click(...(await spot(page, 'S1.1')));
  await page.mouse.click(...(await spot(page, 'E1.L')));
  check((await status.getAttribute('class')) !== null, 'home: status line is present');
  check((await page.locator('.hero-board.on').count()) === 1, 'home: two clicks light the lamp');
  await page.getByRole('button', { name: 'Od początku' }).click();
  await page.mouse.click(...(await spot(page, 'S1.1')));
  await page.mouse.click(...(await spot(page, 'E1.N')));
  check(
    (await page.locator('.hero-board.wrong').count()) === 1,
    'home: a wire to the wrong terminal is explained',
    await status.innerText(),
  );
  check(page.errors.length === 0, 'home: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

{
  const page = await open(browser, '/');
  await page.locator('.turn').scrollIntoViewIfNeeded();
  await page.waitForSelector('.device.live .tag.seen');
  check((await page.locator('.tag.seen').count()) === 4, 'model: four terminals carry names');
  await page.getByRole('button', { name: 'Gniazdo z uziemieniem' }).click();
  check(
    /^Gniazdo z\suziemieniem$/.test(await page.locator('.now strong').innerText()),
    'model: a photograph changes the device',
  );
  await page.waitForTimeout(900);
  check((await page.locator('.tag.seen').count()) === 0, 'model: hidden terminals have no names');
  await page.getByRole('button', { name: 'Pokaż zaciski' }).click();
  await page.waitForTimeout(1500);
  check((await page.locator('.tag.seen').count()) === 3, 'model: the back shows L, N and PE');
  check(page.errors.length === 0, 'model: no errors in the console', page.errors.join('; '));

  await page.goto(`${HOME}/symbols/socket/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.device.live');
  await page.getByRole('button', { name: /^PE Uziemienie/ }).focus();
  await page.waitForTimeout(1500);
  check(
    (await page.locator('.tag.seen.active').count()) === 1,
    'model: a terminal from the list turns the model to it',
  );
  await page.context().close();

  const bare = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await bare.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  const plain = await bare.newPage();
  await plain.goto(`${HOME}/symbols/mcb/`, { waitUntil: 'networkidle' });
  await plain.waitForTimeout(400);
  check(
    (await plain.locator('.device.live').count()) === 0 &&
      (await plain.locator('.device img').evaluate((image) => image.naturalWidth > 0)),
    'model: without WebGL the still picture stays',
  );
  await bare.close();
}

{
  const page = await open(browser, '/lessons/one-lamp/');
  const lesson = lessonById('lamp');
  let drag = true;
  for (const wire of lesson.solution) {
    const from = await spot(page, wire.a);
    const to = await spot(page, wire.b);
    if (drag) {
      await page.mouse.move(...from);
      await page.mouse.down();
      await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 });
      await page.mouse.move(...to, { steps: 4 });
      await page.mouse.up();
    } else {
      await page.mouse.click(...from);
      await page.mouse.click(...to);
    }
    drag = !drag;
  }
  check((await wires(page)) === lesson.solution.length, 'mouse: every wire is on the board');
  check((await page.locator('.solved').count()) === 1, 'mouse: the task is recognised as solved');
  await page.locator('[data-ends="S1"]').waitFor();
  const lever = await page.locator('[data-part="S1"] [data-act="toggle"]').first().boundingBox();
  await page.mouse.click(lever.x + lever.width / 2, lever.y + lever.height / 2);
  check((await page.locator('.w-flow').count()) > 0, 'mouse: current flows once the switch is on');
  await page.getByRole('button', { name: 'Cofnij' }).click();
  check((await wires(page)) < lesson.solution.length, 'mouse: undo takes a wire back');
  await page.getByRole('button', { name: 'Ponów' }).click();
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'networkidle' });
  check((await wires(page)) === lesson.solution.length, 'task: the wiring is kept after a reload');
  await page.goto(`${HOME}/lessons/`, { waitUntil: 'networkidle' });
  check(
    await page.locator('[data-lesson="lamp"] .stars').isVisible(),
    'task: the list marks it as done',
  );
  check(page.errors.length === 0, 'mouse: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

{
  const page = await open(browser, '/lessons/two-way-switching/');
  await page.getByRole('button', { name: 'Pokaż rozwiązanie' }).click();
  check((await page.locator('.solved').count()) === 1, 'solution: it passes its own checklist');
  await page.waitForTimeout(400);
  const done = await page.evaluate(() => localStorage.getItem('obwodnik:done'));
  check(!done?.includes('twoWay'), 'solution: showing it does not mark the task as done', done);
  await page.context().close();
}

{
  const page = await open(browser, '/bench/', {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await page.getByRole('button', { name: /^Dodaj: Bateria/ }).tap();
  await page.getByRole('button', { name: /^Dodaj: Rezystor/ }).tap();
  await page.getByRole('button', { name: /^Dodaj: Dioda LED/ }).tap();
  check((await page.locator('[data-part]').count()) === 3, 'touch: three parts land on the board');
  await page.getByRole('button', { name: 'Pokaż całość' }).tap();
  const ends = [
    ['G1.+', 'battery', 'R1.1', 'resistor'],
    ['R1.2', 'resistor', 'D1.+', 'led'],
    ['D1.-', 'led', 'G1.-', 'battery'],
  ];
  for (const [a, typeA, b, typeB] of ends) {
    await page.touchscreen.tap(...(await spot(page, a, typeA)));
    await page.touchscreen.tap(...(await spot(page, b, typeB)));
  }
  check((await wires(page)) === 3, 'touch: tap and tap makes a wire');
  check((await page.locator('.w-flow').count()) > 0, 'touch: the diode circuit works');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  check(wide <= 390, 'touch: nothing is wider than the phone', String(wide));
  check(page.errors.length === 0, 'touch: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

{
  const page = await open(browser, '/bench/');
  await page.getByLabel('Szukaj części').fill('lacznik schod');
  const found = await page.getByRole('button', { name: /^Dodaj:/ }).allInnerTexts();
  check(
    found.length < 4 && found.some((text) => text.includes('Łącznik schodowy')),
    'start: the search finds a part without Polish letters',
    found.join('; '),
  );
  await page.getByLabel('Szukaj części').fill('');
  await page.locator('.starters .btn').first().click();
  check((await wires(page)) === 5, 'start: the first ready circuit opens');
  await page.locator('[data-part="S1"]').click();
  const quick = page.getByRole('group', { name: /Szybkie działania/ });
  check(await quick.isVisible(), 'start: the chosen part has its quick actions');
  await quick.getByRole('button', { name: 'Usuń' }).click();
  check((await page.locator('[data-part="S1"]').count()) === 0, 'start: a part can be taken away');
  check(page.errors.length === 0, 'start: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

{
  const page = await open(browser, '/lessons/one-lamp/');
  const board = page.locator('.bench .board');
  await board.focus();
  const said = page.locator('.said');
  const go = async (ref) => {
    const [part, id] = ref.split('.');
    const mark = CATALOG[TYPES[part[0]]].terminals.findIndex((item) => item.id === id);
    await page.keyboard.press('ArrowDown');
    for (let i = 0; i < 6 && !(await said.innerText()).startsWith(`${part},`); i += 1)
      await page.keyboard.press('ArrowDown');
    for (let i = 0; i <= mark; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
  };
  for (const wire of lessonById('lamp').solution) {
    await go(wire.a);
    await go(wire.b);
  }
  check(
    (await page.locator('.solved').count()) === 1,
    'keyboard: the lamp circuit is wired without a pointer',
    await said.innerText(),
  );
  await page.keyboard.press('Control+z');
  check((await page.locator('.solved').count()) === 0, 'keyboard: Ctrl+Z takes the wire back');
  await page.context().close();
}

{
  const page = await open(browser, '/lessons/one-lamp/');
  await tab(page, 'Połączenia');
  for (const wire of lessonById('lamp').solution) {
    await page.getByLabel('Od zacisku').selectOption(wire.a);
    await page.getByLabel('Do zacisku').selectOption(wire.b);
    await page.getByRole('button', { name: 'Połącz', exact: true }).click();
  }
  await page.getByRole('button', { name: /Przełącz.*S1/ }).click();
  const list = await page.locator('#bench-panel').innerText();
  check((await wires(page)) === 5, 'list: the form wires the circuit');
  check(/pod napięciem/.test(list), 'list: live wires are named in words');
  check((await page.locator('.w-flow').count()) > 0, 'list: its switch lights the lamp');
  await page.locator('.cut').first().click();
  check((await wires(page)) === 4, 'list: a wire can be removed');
  await page.context().close();
}

{
  const page = await open(browser, '/bench/', { permissions: ['clipboard-write'] });
  await tab(page, 'Zapis');
  await page.getByLabel('Przykłady').selectOption('smallBoard');
  const count = await wires(page);
  check(count > 10, 'bench: an example opens', String(count));
  await page.getByRole('button', { name: 'Schemat', exact: true }).click();
  check((await page.locator('.board.schematic .s-line').count()) > 5, 'bench: the schematic view');
  await page.getByRole('button', { name: 'Kopiuj link do obwodu' }).click();
  const url = await page.locator('input[readonly]').inputValue();
  check(url.includes('/bench/#c='), 'bench: a link with the circuit', url.slice(0, 80));
  const other = await open(browser, url.slice(HOME.length));
  check((await wires(other)) === count, 'bench: the link opens the same circuit');
  await other.context().close();
  const bad = await open(browser, '/bench/#c=AAAA');
  check((await bad.locator('.said').innerText()).length > 0, 'bench: a broken link is reported');
  await bad.context().close();
  for (const [name, start] of [
    ['SVG', '<svg'],
    ['PNG', '\x89PNG'],
  ]) {
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: new RegExp(name) }).click(),
    ]);
    const body = readFileSync(await file.path()).toString('latin1');
    check(body.startsWith(start) && body.length > 5000, `bench: ${name} file`, body.slice(0, 40));
  }
  await page.getByLabel('Nazwa obwodu').fill('Moja rozdzielnica');
  await page.getByRole('button', { name: 'Zapisz', exact: true }).click();
  await page.getByRole('button', { name: 'Wyczyść planszę' }).click();
  check((await wires(page)) === 0, 'bench: clearing');
  await page.getByRole('button', { name: /Wczytaj.*Moja/ }).click();
  check((await wires(page)) === count, 'bench: a saved copy comes back');

  await page.getByRole('button', { name: 'Aparaty', exact: true }).click();
  await page.getByLabel('Przykłady').selectOption('lamp');
  const before = await page.locator('[data-part="E1"]').getAttribute('transform');
  const lamp = await page.locator('[data-part="E1"]').boundingBox();
  await page.mouse.move(lamp.x + lamp.width / 2, lamp.y + lamp.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(lamp.x + 140, lamp.y + 60, { steps: 5 });
  await page.mouse.up();
  const after = await page.locator('[data-part="E1"]').getAttribute('transform');
  check(before !== after, 'bench: a part can be dragged', `${before} ${after}`);
  await page.mouse.click(...(await spot(page, 'F1.2')));
  await page.mouse.click(...(await spot(page, 'X1.N')));
  await page.waitForTimeout(300);
  await tab(page, /Co się dzieje/);
  const words = await page.locator('#bench-panel').innerText();
  check(/zwarci/i.test(words), 'bench: a short circuit trips and is explained', words.slice(0, 90));
  check(page.errors.length === 0, 'bench: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

const place = (page, id) =>
  page.locator(`[data-part="${id}"]`).evaluate((part) => {
    const [x, y] = part.getAttribute('transform').match(/-?\d+/g);
    return [Number(x), Number(y)];
  });
const middle = async (page, id) => {
  const box = await page.locator(`[data-part="${id}"] > .a-hit`).first().boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const paths = (page) =>
  page.locator('[data-wire] .wire-hit').evaluateAll((all) => all.map((d) => d.getAttribute('d')));
const onWire = (page, index, share) =>
  page
    .locator('[data-wire] .wire-hit')
    .nth(index)
    .evaluate((path, at) => {
      const point = path.getPointAtLength(path.getTotalLength() * at);
      const { x, y } = point.matrixTransform(path.getScreenCTM());
      return [x, y];
    }, share);
const tied = (page) =>
  page.evaluate(() => {
    const ends = [...document.querySelectorAll('.t-clamp, .t-open')].map((end) => {
      const box = end.getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    });
    return [...document.querySelectorAll('.wire-hit')].every((path) =>
      [0, path.getTotalLength()].every((at) => {
        const { x, y } = path.getPointAtLength(at).matrixTransform(path.getScreenCTM());
        return ends.some((end) => Math.hypot(end[0] - x, end[1] - y) < 1.5);
      }),
    );
  });
const chosen = (page) => page.locator('.part > .chosen').count();
const drag = async (page, from, to) => {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 3 });
  await page.mouse.move(...to, { steps: 3 });
  await page.mouse.up();
};
const swipe = async (page, from, to) => {
  const client = await page.context().newCDPSession(page);
  const send = (type, points) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y]) => ({ x, y })),
    });
  await send('touchStart', [from]);
  for (let i = 1; i <= 6; i += 1)
    await send('touchMove', [from.map((value, axis) => value + ((to[axis] - value) * i) / 6)]);
  await send('touchEnd', []);
  await client.detach();
};
const shifted = (a, b) => [b[0] - a[0], b[1] - a[1]].join();

{
  const page = await open(browser, '/bench/', { permissions: ['clipboard-write'] });
  await page.locator('.starters .btn').first().click();
  const start = await paths(page);
  await page.mouse.click(...(await middle(page, 'E1')));
  const before = await place(page, 'E1');
  await page.keyboard.press('r');
  check(
    shifted(before, await place(page, 'E1')) !== '0,0' ||
      (await paths(page)).join() !== start.join(),
    'turn: the R key turns the chosen part',
  );
  check(await tied(page), 'turn: every wire stays on its terminal');
  const side = page.locator('.chosen');
  await side.getByRole('button', { name: 'Odbij lustrzanie' }).click();
  check(await tied(page), 'mirror: every wire stays on its terminal');
  await page.locator('[data-part="S1"] [data-act="toggle"]').first().click();
  check((await page.locator('.w-flow').count()) > 0, 'turn: the turned lamp still lights');
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  check((await paths(page)).join() === start.join(), 'turn: two steps back undo both');

  await page.keyboard.press('Escape');
  const lamp = await place(page, 'E1');
  const breaker = await place(page, 'F1');
  await page.keyboard.down('Shift');
  await page.mouse.click(...(await middle(page, 'F1')));
  await page.mouse.click(...(await middle(page, 'E1')));
  await page.keyboard.up('Shift');
  check((await chosen(page)) === 2, 'several: Shift and a click choose two parts');
  const grip = await middle(page, 'E1');
  await drag(page, grip, [grip[0] + 60, grip[1] + 45]);
  const went = shifted(lamp, await place(page, 'E1'));
  check(
    went !== '0,0' && went === shifted(breaker, await place(page, 'F1')),
    'several: dragging one moves both alike',
    went,
  );
  await page.keyboard.press('Control+z');
  check(
    (await paths(page)).join() === start.join() &&
      (await place(page, 'F1')).join() === breaker.join(),
    'several: one step back returns both',
  );
  const stage = await page.locator('.stage').boundingBox();
  await page.keyboard.down('Shift');
  await drag(
    page,
    [stage.x + 5, stage.y + 5],
    [stage.x + stage.width - 5, stage.y + stage.height - 5],
  );
  await page.keyboard.up('Shift');
  check((await chosen(page)) === 4, 'several: a frame takes all four parts');
  await page.getByRole('button', { name: 'Obróć' }).first().click();
  check(await tied(page), 'several: a turned group keeps its wires');
  await page.getByRole('button', { name: 'Cofnij' }).click();
  await page.getByRole('button', { name: 'Zaznacz kilka' }).click();
  await page.mouse.click(...(await middle(page, 'S1')));
  await page.mouse.click(...(await middle(page, 'E1')));
  await page
    .getByRole('group', { name: /Szybkie działania/ })
    .getByRole('button', { name: 'Usuń' })
    .click();
  check((await page.locator('[data-part]').count()) === 2, 'several: both are taken away');
  await page.keyboard.press('Control+z');
  check(
    (await page.locator('[data-part]').count()) === 4 &&
      (await paths(page)).join() === start.join(),
    'several: one step back brings parts and wires',
  );
  await page.getByRole('button', { name: 'Zaznacz kilka' }).click();

  const from = await onWire(page, 4, 0.5);
  await drag(page, from, [from[0] + 30, from[1] + 70]);
  check((await page.locator('.corner').count()) === 1, 'corner: dragging a wire sets one');
  const bent = await paths(page);
  check(bent[4] !== start[4] && (await tied(page)), 'corner: the wire goes another way');
  await tab(page, 'Zapis');
  await page.getByRole('button', { name: 'Kopiuj link do obwodu' }).click();
  const url = await page.locator('input[readonly]').inputValue();
  const other = await open(browser, url.slice(HOME.length));
  check((await paths(other)).join() === bent.join(), 'corner: it travels in a link');
  await other.context().close();
  await page.waitForTimeout(400);
  await page.reload({ waitUntil: 'networkidle' });
  check((await paths(page)).join() === bent.join(), 'corner: it is kept after a reload');
  await page.mouse.click(...(await onWire(page, 4, 0.3)));
  await side.getByRole('button', { name: 'Zagięcie 1' }).click();
  await side.getByRole('button', { name: 'Przesuń w lewo' }).click();
  await side.getByRole('button', { name: 'Przesuń w dół' }).click();
  check((await paths(page)).join() !== bent.join(), 'corner: the arrow buttons move it');
  await side.getByRole('button', { name: 'Przywróć automatyczny przebieg' }).click();
  check((await paths(page)).join() === start.join(), 'corner: back to the automatic path');
  check(page.errors.length === 0, 'arrange: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

for (const width of [390, 320]) {
  const page = await open(browser, '/bench/', {
    viewport: { width, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const at = `finger ${width}:`;
  const tap = async (point) => page.touchscreen.tap(...(await point));
  const top = () =>
    page.locator('.stage').evaluate((stage) => {
      window.scrollTo(0, stage.getBoundingClientRect().top + window.scrollY - 80);
    });
  await page.locator('.starters .btn').first().tap();
  await top();
  const start = await paths(page);
  const breaker = await place(page, 'F1');
  const lamp = await place(page, 'S1');
  const gather = page.locator('.gather');
  await gather.tap();
  await top();
  const scrolled = () => page.evaluate(() => window.scrollY);
  const held = await scrolled();
  await tap(middle(page, 'F1'));
  check((await scrolled()) === held, `${at} the board stays in place when a part is chosen`);
  await tap(middle(page, 'S1'));
  check((await chosen(page)) === 2, `${at} two taps choose two parts`);
  const grip = await middle(page, 'S1');
  await swipe(page, grip, [grip[0] + 30, grip[1] + 40]);
  const went = shifted(lamp, await place(page, 'S1'));
  check(
    went !== '0,0' && went === shifted(breaker, await place(page, 'F1')),
    `${at} a drag moves both`,
    went,
  );
  await page.getByRole('button', { name: 'Cofnij' }).tap();
  await top();
  check((await paths(page)).join() === start.join(), `${at} one step back`);
  const stage = await page.locator('.stage').boundingBox();
  await swipe(
    page,
    [stage.x + 4, stage.y + 8],
    [stage.x + stage.width - 4, stage.y + stage.height - 8],
  );
  check((await chosen(page)) === 4, `${at} a frame takes all four parts`);
  await page.locator('.chosen').getByRole('button', { name: 'Obróć' }).tap();
  check(await tied(page), `${at} a turned group keeps its wires`);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth);
  check((await wide()) <= width, `${at} no sideways scroll with a group`, String(await wide()));
  await page.getByRole('button', { name: 'Cofnij' }).tap();
  await gather.tap();
  await top();
  const from = await onWire(page, 4, 0.5);
  await swipe(page, from, [from[0] + 10, from[1] + 50]);
  await top();
  check((await paths(page)).join() === start.join(), `${at} a passing finger bends nothing`);
  const wire = await onWire(page, 4, 0.5);
  await page.touchscreen.tap(...wire);
  await swipe(page, wire, [wire[0] + 10, wire[1] + 50]);
  check(
    (await page.locator('.corner').count()) === 1 && (await paths(page))[4] !== start[4],
    `${at} a chosen wire gets a corner`,
  );
  check((await wide()) <= width, `${at} no sideways scroll with a corner`, String(await wide()));
  await page.locator('.chosen').getByRole('button', { name: 'Usuń zagięcie' }).tap();
  check((await paths(page)).join() === start.join(), `${at} the corner can be taken away`);
  check(page.errors.length === 0, `${at} no errors in the console`, page.errors.join('; '));
  await page.context().close();
}

{
  const page = await open(browser, '/bench/');
  await page.locator('.starters .btn').first().click();
  const start = await paths(page);
  const said = page.locator('.said');
  const keys = async (...all) => {
    for (const key of all) await page.keyboard.press(key);
  };
  const walk = async (id) => {
    await keys('ArrowDown');
    for (let i = 0; i < 6 && !(await said.innerText()).startsWith(`${id},`); i += 1)
      await keys('ArrowDown');
  };
  await page.locator('.bench .board').focus();
  await walk('F1');
  await keys('Shift+Enter');
  await walk('E1');
  const [breaker, lamp] = [await place(page, 'F1'), await place(page, 'E1')];
  await keys('Shift+Enter', 'Shift+ArrowRight');
  check(
    shifted(breaker, await place(page, 'F1')) === '20,0' &&
      shifted(lamp, await place(page, 'E1')) === '20,0',
    'keyboard: Shift with Enter chooses, Shift with an arrow moves both',
  );
  await keys('Control+z', 'Control+a');
  check((await chosen(page)) === 4, 'keyboard: Ctrl+A chooses all');
  await keys('r', 'm');
  check(await tied(page), 'keyboard: R and M arrange the group');
  await keys('Control+z', 'Control+z', 'Control+a', 'Delete');
  check((await page.locator('[data-part]').count()) === 0, 'keyboard: Delete takes the group away');
  await keys('Control+z');
  check((await paths(page)).join() === start.join(), 'keyboard: one step back brings it');
  await walk('E1');
  await keys('w', 'c', 'Shift+ArrowDown', 'Shift+ArrowDown', 'Shift+ArrowRight');
  check(
    (await page.locator('.corner.active').count()) === 1 &&
      (await paths(page)).join() !== start.join(),
    'keyboard: W and C set a corner, Shift with arrows moves it',
    await said.innerText(),
  );
  await keys('Delete');
  check(
    (await paths(page)).join() === start.join(),
    'keyboard: Delete takes the corner, not the wire',
  );
  check(page.errors.length === 0, 'keyboard: no errors in the console', page.errors.join('; '));
  await page.context().close();
}

{
  const page = await open(browser, '/bench/');
  await tab(page, 'Zapis');
  await page.getByLabel('Przykłady').selectOption('smallBoard');
  await page.mouse.click(...(await middle(page, 'F3')));
  const [, high] = await place(page, 'F3');
  await page.keyboard.press('Shift+ArrowDown');
  check((await place(page, 'F3'))[1] > high, 'rail: Shift with an arrow lifts a device off it');
  await page.keyboard.press('Delete');
  check(
    (await page.locator('[data-part="F3"]').count()) === 0 &&
      (await page.locator('[data-part="X1"]').count()) === 1,
    'keyboard: Delete takes the part that was clicked',
  );
  await page.context().close();
}

for (const old of JSON.parse(
  readFileSync(new URL('unit/links-2.3.1.json', import.meta.url), 'utf8'),
)) {
  const page = await open(browser, `/bench/#c=${old.code}`);
  const drawn = old.circuit.wires.map(({ id }) => {
    const flat = old.routes[id].split(' ').map(Number);
    return pathData(flat.flatMap((x, i) => (i % 2 ? [] : [[x, flat[i + 1]]])));
  });
  const parts = await Promise.all(old.circuit.parts.map((part) => place(page, part.id)));
  check(
    (await paths(page)).join() === drawn.join() &&
      parts.join() === old.circuit.parts.map((part) => [part.x, part.y]).join() &&
      (await page.locator('[data-part] > g[transform]').count()) === 0,
    `old link: ${old.name} from 2.3.1 opens as it was`,
  );
  await page.context().close();
}

{
  const page = await open(browser, '/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.goto(`${HOME}/bench/`);
  const ready = await page
    .locator('.bench[data-ready="yes"]')
    .waitFor({ timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  check(ready, 'offline: the bench starts without a network');
  await page.context().close();
}

for (const width of [320, 390, 768, 1024, 1440]) {
  const page = await open(browser, '/', { viewport: { width, height: 900 } });
  for (const path of [
    '/',
    '/en/',
    '/bench/',
    '/calculators/',
    '/symbols/',
    '/rooms/',
    '/lessons/',
  ]) {
    await page.goto(`${HOME}${path}`, { waitUntil: 'load' });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    if (wide > width) check(false, `width ${width} ${path}`, String(wide));
  }
  check(true, `width ${width}: pages checked for sideways scroll`);
  await page.context().close();
}

await browser.close();
finish();
