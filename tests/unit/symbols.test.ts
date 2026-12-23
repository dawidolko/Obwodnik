/*
 * The printed symbols: every part has the ones it should, drawn on one scale
 * with one set of strokes, and a plan symbol says whether it is the part's own
 * or stands for the whole consumer unit.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SYMBOLS } from '../../src/lib/draw/standard.ts';
import { CATALOG, PART_TYPES } from '../../src/lib/sim/index.ts';

const NO_PLAN = ['battery', 'resistor', 'led', 'button', 'buzzer'];

test('every part has its printed symbols', () => {
  assert.deepEqual(Object.keys(SYMBOLS).sort(), [...PART_TYPES].sort());
  for (const type of PART_TYPES) {
    const { plan, circuit } = SYMBOLS[type];
    assert.equal(Boolean(plan), !NO_PLAN.includes(type), `${type} on a plan`);
    assert.equal(Boolean(circuit), type !== 'rail', `${type} in a circuit`);
    if (CATALOG[type].din && type !== 'meter') assert.equal(plan?.kind, 'board', type);
  }
});

test('symbols share one scale and one set of strokes', () => {
  for (const type of PART_TYPES)
    for (const printed of Object.values(SYMBOLS[type])) {
      const [, , width, height] = printed.viewBox.split(' ').map(Number);
      assert.equal(width, printed.width, type);
      assert.ok(height === 140 || height === 200, type);
      assert.ok(!/undefined|NaN/.test(printed.inner), type);
      for (const [, names] of printed.inner.matchAll(/class="([^"]+)"/g))
        for (const name of names!.split(' ')) assert.match(name, /^p-/, type);
      if (printed.code) assert.match(printed.code, /^\d\d-\d\d-\d\d$/, type);
    }
});

test('the switches carry the numbers of the standard', () => {
  assert.equal(SYMBOLS.switch1.plan?.code, '11-14-03');
  assert.equal(SYMBOLS.switchTwoWay.plan?.code, '11-14-06');
  assert.equal(SYMBOLS.switchInter.plan?.code, '11-14-07');
  assert.equal(SYMBOLS.socket.plan?.code, '11-13-04');
});
