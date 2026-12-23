/*
 * The parts that came with the technical review: a connector of any size,
 * also from links made when there were two, the energy meter, the surge
 * device and the phase lamps.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setParam } from '../../src/lib/edit.ts';
import { pack, unpack } from '../../src/lib/share.ts';
import {
  type Circuit,
  defaultParams,
  initialState,
  type Part,
  type PartType,
  simulate,
  specOf,
} from '../../src/lib/sim/index.ts';

const part = (id: string, type: PartType, params = {}): Part => ({
  id,
  type,
  x: 0,
  y: 0,
  params: { ...defaultParams(type), ...params },
});
const wires = (...pairs: [string, string][]): Circuit['wires'] =>
  pairs.map(([a, b], i) => ({ id: `w${i + 1}`, a, b, color: 'brown', mm2: 2.5 }));

test('a connector has as many terminals as ways, and all of them are joined', () => {
  for (const ways of [2, 3, 4, 5, 8]) {
    const spec = specOf(part('Z1', 'joint', { ways }));
    assert.equal(spec.terminals.length, ways);
    assert.ok(spec.terminals.every(({ x }) => x < spec.w));
  }
  const circuit: Circuit = {
    parts: [part('X1', 'supply1'), part('Z1', 'joint', { ways: 8 }), part('E1', 'lamp')],
    wires: wires(['X1.L', 'Z1.1'], ['Z1.8', 'E1.L'], ['X1.N', 'E1.N'], ['X1.PE', 'E1.PE']),
  };
  assert.ok(simulate(circuit, initialState(circuit)).solution.readings.E1!.works);
});

test('a smaller connector drops the wires of the ways it loses', () => {
  const circuit: Circuit = {
    parts: [part('X1', 'supply1'), part('Z1', 'joint', { ways: 5 })],
    wires: wires(['X1.L', 'Z1.1'], ['X1.N', 'Z1.5']),
  };
  const smaller = setParam(circuit, 'Z1', 'ways', 3);
  assert.deepEqual(
    smaller.wires.map((wire) => wire.b),
    ['Z1.1'],
  );
});

test('links made with the three-way and the five-way connector still open', () => {
  const old = {
    v: 1,
    p: [
      ['X1', 0, 0, 0],
      ['Z1', 11, 200, 0],
      ['Z2', 12, 400, 0],
    ],
    w: [['Z1.3', 'Z2.5', 0, 2.5]],
  };
  const circuit = unpack(old);
  assert.deepEqual(
    circuit?.parts.map(({ type, params }) => [type, params.ways]),
    [
      ['supply1', undefined],
      ['joint', 3],
      ['joint', 5],
    ],
  );
  assert.deepEqual(unpack(pack(circuit!)), circuit);
});

test('the meter shows the power of what is behind it', () => {
  const circuit: Circuit = {
    parts: [part('X1', 'supply1'), part('P1', 'meter'), part('E1', 'heater', { watts: 2000 })],
    wires: wires(
      ['X1.L', 'P1.li'],
      ['X1.N', 'P1.ni'],
      ['P1.lo', 'E1.L'],
      ['P1.no', 'E1.N'],
      ['X1.PE', 'E1.PE'],
    ),
  };
  const { power, works } = simulate(circuit, initialState(circuit)).solution.readings.P1!;
  assert.ok(works);
  assert.ok(power > 1850 && power < 2050, String(power));
});

test('each phase lamp follows its own line, and a surge device carries nothing', () => {
  const circuit: Circuit = {
    parts: [part('X1', 'supply3'), part('H1', 'phaseLamps'), part('F1', 'spd')],
    wires: wires(
      ['X1.L1', 'H1.L1'],
      ['X1.L3', 'H1.L3'],
      ['X1.N', 'H1.N'],
      ['X1.L1', 'F1.L'],
      ['X1.N', 'F1.N'],
      ['X1.PE', 'F1.PE'],
    ),
  };
  const { solution, events } = simulate(circuit, initialState(circuit));
  assert.equal(solution.readings.H1!.level, 0b101);
  assert.equal(solution.wires.w4!.amps, 0);
  assert.equal(events.length, 0);
});
