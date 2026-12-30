/*
 * The length of a wire: what it takes from the voltage, when the bench speaks
 * up, and that a link carries it without breaking the links made before.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dropOf } from '../../src/lib/calc.ts';
import {
  lessonById,
  runChecks,
  solvedCircuit,
  startCircuit,
  wires,
} from '../../src/lib/lessons.ts';
import { pack, unpack } from '../../src/lib/share.ts';
import { type Circuit, diagnose, simulate } from '../../src/lib/sim/index.ts';

const lesson = lessonById('longRun')!;
const change = (circuit: Circuit, patch: { mm2?: number; m?: number }): Circuit => ({
  ...circuit,
  wires: circuit.wires.map((wire, i) => (i > 0 ? { ...wire, ...patch } : wire)),
});
const drop = (circuit: Circuit) =>
  diagnose(circuit, simulate(circuit)).find((item) => item.code === 'voltageDrop');

test('forty metres of 1.5 mm² lose more than 3% and 2.5 mm² does not', () => {
  const thin = startCircuit(lesson);
  assert.deepEqual(drop(thin)?.parts, ['E1']);
  assert.equal(drop(change(thin, { mm2: 2.5 })), undefined);
  assert.equal(drop(change(thin, { m: 20 })), undefined);
});

test('the bench and the calculator agree about the drop', () => {
  const shown = Number(drop(startCircuit(lesson))!.values!.percent);
  const counted = dropOf(2000, 40, 1.5, 1);
  assert.ok(Math.abs(shown - counted) < 0.3, `${shown} and ${counted}`);
});

test('a shorter wire does not solve the task of the long cable', () => {
  const short = change(startCircuit(lesson), { m: 5 });
  const passed = Object.fromEntries(
    lesson.checks.map((item, i) => [item.id, runChecks(lesson, short)[i]]),
  );
  assert.equal(passed.stillLong, false);
  assert.equal(passed.smallDrop, false);
});

test('two lamps in a row are not taken for a voltage drop', () => {
  const parts = startCircuit(lesson).parts;
  const lamp = (id: string, watts: number) => ({
    ...parts[2]!,
    id,
    type: 'lamp' as const,
    params: { watts },
  });
  const circuit: Circuit = {
    parts: [parts[0]!, lamp('E1', 10), lamp('E2', 100)],
    wires: wires('X1.L E1.L brown; E1.N E2.L black; E2.N X1.N blue'),
  };
  assert.equal(simulate(circuit).solution.readings.E1!.works, true);
  assert.equal(drop(circuit), undefined);
});

test('a link carries the length, with corners and without', () => {
  const circuit = solvedCircuit(lesson);
  circuit.wires[1] = {
    ...circuit.wires[1]!,
    via: [
      [200, 300],
      [260, 300],
    ],
  };
  const back = unpack(JSON.parse(JSON.stringify(pack(circuit))))!;
  assert.deepEqual(back.wires, circuit.wires);
  const packed = pack(circuit);
  for (const bad of [41, 0, -5, '40', null]) {
    const broken = JSON.parse(JSON.stringify(packed));
    broken.w[2][4] = bad;
    assert.equal(unpack(broken), null, String(bad));
  }
});
