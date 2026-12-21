/*
 * The formulas of the calculators against values worked out by hand, and the
 * resistor code both ways.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAPACITY_TABLE,
  currentOf,
  dropOf,
  ratingFor,
  sectionFor,
  yearlyCost,
} from '../../src/lib/calc.ts';
import { closestBands, resistorValue } from '../../src/lib/resistor.ts';
import { CAPACITY } from '../../src/lib/sim/diagnose.ts';

const near = (value: number, wanted: number, by = 0.005) =>
  assert.ok(Math.abs(value - wanted) <= by, `${value} is not ${wanted}`);

test('current of a kettle and of a motor', () => {
  near(currentOf(2300, 1, 1), 10);
  near(currentOf(4000, 3, 0.8), 7.217);
});

test('the breaker is the next rating up, and none above the list', () => {
  assert.equal(ratingFor(9.6), 10);
  assert.equal(ratingFor(10.1), 13);
  assert.equal(ratingFor(16), 16);
  assert.equal(ratingFor(64), undefined);
});

test('voltage drop on 20 metres of 2.5 mm² copper with 2300 watts', () => {
  near(dropOf(2300, 20, 2.5, 1), 1.242);
  near(dropOf(2300, 20, 2.5, 3), 0.205);
});

test('the chosen size keeps the breaker below what the cable carries', () => {
  const lights = sectionFor(1000, 10, 'conduit', 30)!;
  assert.deepEqual([lights.mm2, lights.rating], [1.5, 6]);
  const kettle = sectionFor(3000, 15, 'conduit', 30)!;
  assert.deepEqual([kettle.mm2, kettle.rating], [1.5, 16]);
  const wool = sectionFor(3000, 15, 'insulated', 30)!;
  assert.deepEqual([wool.mm2, wool.rating], [2.5, 16]);
  assert.ok(sectionFor(3000, 60, 'conduit', 30)!.mm2 > kettle.mm2, 'a long run needs more copper');
  assert.equal(sectionFor(20_000, 10, 'conduit', 30), null);
});

test('the calculator and the simulation use the same capacities', () => {
  for (const [mm2, amps] of CAPACITY_TABLE.conduit) assert.equal(CAPACITY[mm2], amps);
});

test('energy cost of a lamp over a year', () => {
  near(yearlyCost(60, 5, 365, 1), 109.5);
});

test('resistor bands to a value and back', () => {
  assert.equal(resistorValue('yellow', 'violet', 'brown'), 470);
  assert.equal(resistorValue('brown', 'black', 'gold'), 1);
  for (const ohms of [1, 4.7, 10, 220, 470, 1000, 2200, 47_000, 1_000_000]) {
    const [first, second, by] = closestBands(ohms);
    assert.equal(resistorValue(first!, second!, by!), ohms);
  }
});
