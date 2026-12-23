/*
 * Tasks made by visitors: the author's circuit passes its own checks, another
 * wiring with the same behaviour passes too, a wrong one fails, and a link
 * gives back either a sound task or nothing.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { lessonById, LESSONS, runChecks, solvedCircuit } from '../../src/lib/lessons.ts';
import {
  decodeTask,
  encodeTask,
  GOAL_MAX,
  HINTS,
  ownLesson,
  trouble,
} from '../../src/lib/own-task.ts';
import { encodeText, pack } from '../../src/lib/share.ts';
import type { Circuit } from '../../src/lib/sim/index.ts';

const model = (id: string) => solvedCircuit(lessonById(id)!);
const task = (circuit: Circuit) => ({ goal: 'Cel', hints: [], circuit });

test('every finished circuit without a hazard passes as its own task', () => {
  let made = 0;
  for (const { id } of LESSONS) {
    const circuit = model(id);
    if (trouble(circuit)) continue;
    made += 1;
    assert.deepEqual(runChecks(ownLesson(task(circuit)), circuit), [true, true], id);
    assert.equal(runChecks(ownLesson(task(circuit)), { ...circuit, wires: [] })[0], false, id);
  }
  assert.ok(made > LESSONS.length / 2, `only ${made} circuits can be tasks`);
});

test('the travellers of a two-way circuit may be swapped, a lamp on one switch may not', () => {
  const circuit = model('twoWay');
  const lesson = ownLesson(task(circuit));
  const swap = (ref: string) => (ref === 'S2.1' ? 'S2.2' : ref === 'S2.2' ? 'S2.1' : ref);
  const other = circuit.wires.map((wire) => ({ ...wire, a: swap(wire.a), b: swap(wire.b) }));
  const crossed = runChecks(lesson, { ...circuit, wires: other });
  assert.equal(crossed[1], true);
  const mirrored = {
    ...circuit,
    wires: circuit.wires.map((wire) => {
      const both = (ref: string) => ref.replace(/^(S[12])\.([12])$/, (_, s, n) => `${s}.${3 - n}`);
      return { ...wire, a: both(wire.a), b: both(wire.b) };
    }),
  };
  assert.deepEqual(runChecks(lesson, mirrored), [true, true]);
  const missing = circuit.wires.filter((wire) => !(wire.a + wire.b).includes('S2.2'));
  assert.equal(runChecks(lesson, { ...circuit, wires: missing })[0], false);
});

test('a circuit with a hazard, without wires or without effect is refused with the reason', () => {
  const lamp = model('lamp');
  assert.equal(trouble({ ...lamp, wires: [] }), 'wires');
  assert.equal(trouble({ ...lamp, wires: lamp.wires.slice(0, 1) }), 'idle');
  const shorted = [...lamp.wires, { ...lamp.wires[0]!, id: 'w99', a: 'X1.L', b: 'X1.N' }];
  assert.equal(trouble({ ...lamp, wires: shorted }), 'danger');
});

test('a link gives the task back and shortens or refuses what does not fit', async () => {
  const circuit = model('lamp');
  const code = await encodeTask({ goal: ' Zapal\nlampę ', hints: ['a', '', 'b'], circuit });
  const read = await decodeTask(code);
  assert.equal(read?.goal, 'Zapal lampę');
  assert.deepEqual(read?.hints, ['a', 'b']);
  assert.equal(read?.circuit.wires.length, circuit.wires.length);

  const long = { g: 'x'.repeat(5000), h: Array(20).fill('y'), c: pack(circuit) };
  const cut = await decodeTask(await encodeText(JSON.stringify(long)));
  assert.equal(cut?.goal.length, GOAL_MAX);
  assert.equal(cut?.hints.length, HINTS);

  for (const bad of ['', 'null', '[]', '{"g":"x"}', JSON.stringify({ g: 7, c: pack(circuit) })])
    assert.equal(await decodeTask(await encodeText(bad)), null, bad);
  assert.equal(await decodeTask('%%%'), null);
});
