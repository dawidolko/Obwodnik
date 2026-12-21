/*
 * The nodal analysis against circuits one can solve on paper.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { type Branch, branchCurrent, GROUND, size, solve } from '../../src/lib/sim/solver.ts';

const near = (value: number, wanted: number, by = 1e-3) =>
  assert.ok(Math.abs(value - wanted) <= by, `${value} is not ${wanted}`);

test('a divider of two equal resistors halves the voltage', () => {
  const volts = solve([
    { a: 'top', b: GROUND, ohms: 0.001, emf: [10, 0, 0] },
    { a: 'top', b: 'middle', ohms: 100 },
    { a: 'middle', b: GROUND, ohms: 100 },
  ]);
  near(size(volts.get('middle')!), 5);
});

test('two resistors side by side share the current by their conductance', () => {
  const big: Branch = { a: 'top', b: GROUND, ohms: 20 };
  const small: Branch = { a: 'top', b: GROUND, ohms: 10 };
  const volts = solve([{ a: 'top', b: GROUND, ohms: 1e-6, emf: [230, 0, 0] }, big, small]);
  near(size(branchCurrent(big, volts)), 11.5);
  near(size(branchCurrent(small, volts)), 23);
});

test('between two phases 120 degrees apart there are 400 volts', () => {
  const half = -115;
  const side = 230 * Math.sin((2 * Math.PI) / 3);
  const load: Branch = { a: 'L1', b: 'L2', ohms: 1000 };
  const volts = solve([
    { a: 'L1', b: GROUND, ohms: 1e-6, emf: [230, 0, 0] },
    { a: 'L2', b: GROUND, ohms: 1e-6, emf: [half, -side, 0] },
    load,
  ]);
  near(size(branchCurrent(load, volts)) * 1000, 398.37, 0.01);
});

test('three equal loads in a star leave no current in the neutral', () => {
  const side = 230 * Math.sin((2 * Math.PI) / 3);
  const neutral: Branch = { a: 'star', b: GROUND, ohms: 0.1 };
  const volts = solve([
    { a: 'L1', b: GROUND, ohms: 1e-3, emf: [230, 0, 0] },
    { a: 'L2', b: GROUND, ohms: 1e-3, emf: [-115, -side, 0] },
    { a: 'L3', b: GROUND, ohms: 1e-3, emf: [-115, side, 0] },
    ...['L1', 'L2', 'L3'].map((a) => ({ a, b: 'star', ohms: 50 })),
    neutral,
  ]);
  near(size(branchCurrent(neutral, volts)), 0);
});

test('an island without a source stays at zero', () => {
  const volts = solve([
    { a: 'top', b: GROUND, ohms: 1, emf: [9, 0, 0] },
    { a: 'x', b: 'y', ohms: 5 },
  ]);
  near(size(volts.get('x')!), 0);
});
