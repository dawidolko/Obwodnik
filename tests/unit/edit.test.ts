/*
 * Editing, link and storage format, and the wire router.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathData, routeWires, terminalPoint } from '../../src/lib/draw/router.ts';
import { sceneMarkup } from '../../src/lib/draw/scene.ts';
import {
  addPart,
  autoColour,
  connect,
  freeSpot,
  movePart,
  removePart,
} from '../../src/lib/edit.ts';
import { LESSONS, lessonById, solvedCircuit } from '../../src/lib/lessons.ts';
import { decodeCircuit, encodeCircuit, pack, unpack } from '../../src/lib/share.ts';
import { CATALOG, type Circuit, PART_TYPES, simulate } from '../../src/lib/sim/index.ts';

const empty: Circuit = { parts: [], wires: [] };

test('a circuit survives the trip through a link', async () => {
  for (const lesson of LESSONS) {
    const circuit = solvedCircuit(lesson);
    const back = await decodeCircuit(await encodeCircuit(circuit));
    assert.ok(back);
    assert.deepEqual(pack(back), pack(circuit));
  }
});

test('a tampered link gives nothing', async () => {
  assert.equal(await decodeCircuit('not-a-circuit'), null);
  assert.equal(await decodeCircuit('<script>'), null);
  const good = pack(solvedCircuit(lessonById('lamp')!));
  assert.equal(unpack({ ...good, w: [['X1.L', 'ZZ9.1', 0, 1.5]] }), null);
  assert.equal(unpack({ ...good, w: [['X1.L', 'F1.i1', 0, 99]] }), null);
  assert.equal(unpack({ ...good, p: [['<img>', 0, 0, 0]] }), null);
  assert.equal(unpack({ ...good, p: [['X1', 0, 0.5, 0]] }), null);
  assert.equal(unpack({ ...good, p: [['F1', 3, 0, 0, { rating: 9999 }]] }), null);
});

test('parts get the next free name and wires go when a part goes', () => {
  let circuit = addPart(empty, 'mcb', { x: 3, y: 4 }).circuit;
  const second = addPart(circuit, 'mcb', { x: 200, y: 0 });
  circuit = second.circuit;
  assert.equal(second.id, 'F2');
  const joined = connect(circuit, 'F1.o1', 'F2.i1', 'brown', 2.5);
  assert.ok('circuit' in joined);
  assert.deepEqual(connect(joined.circuit, 'F2.i1', 'F1.o1', 'brown', 2.5), { problem: 'double' });
  assert.deepEqual(connect(circuit, 'F1.o1', 'F1.o1', 'brown', 2.5), { problem: 'same' });
  assert.equal(removePart(joined.circuit, 'F1').wires.length, 0);
});

test('a rail device snaps to the rail and travels with it', () => {
  let circuit = addPart(empty, 'rail', { x: 0, y: 100 }).circuit;
  circuit = addPart(circuit, 'mcb', { x: 52, y: 120 }).circuit;
  assert.deepEqual([circuit.parts[1]!.x, circuit.parts[1]!.y], [50, 100]);
  circuit = movePart(circuit, 'TH1', 0, 200);
  assert.equal(circuit.parts[1]!.y, 200);
});

test('a tapped part lands on a free place', () => {
  let circuit = empty;
  for (const type of PART_TYPES.slice(0, 12))
    circuit = addPart(circuit, type, freeSpot(circuit, type, 200, 200)).circuit;
  const solid = circuit.parts.filter((part) => part.type !== 'rail');
  for (const a of solid)
    for (const b of solid.filter((part) => part.id > a.id)) {
      const p = CATALOG[a.type];
      const q = CATALOG[b.type];
      const apart = a.x + p.w <= b.x || b.x + q.w <= a.x || a.y + p.h <= b.y || b.y + q.h <= a.y;
      assert.ok(apart, `${a.id} covers ${b.id}`);
    }
});

test('the automatic colour follows the job of the wire', () => {
  for (const id of [
    'lamp',
    'twoGang',
    'twoWay',
    'intermediate',
    'socketRow',
    'contactor',
    'motion',
    'stairs',
    'twoLamps',
    'residual',
  ]) {
    const solved = solvedCircuit(lessonById(id)!);
    let circuit: Circuit = { ...solved, wires: [] };
    for (const wire of solved.wires) {
      const colour = autoColour(circuit, wire.a, wire.b);
      assert.equal(colour, wire.color, `${id}: ${wire.a} to ${wire.b}`);
      circuit = { ...circuit, wires: [...circuit.wires, wire] };
    }
  }
});

test('every wire is routed at right angles between its terminals', () => {
  for (const lesson of LESSONS) {
    const circuit = solvedCircuit(lesson);
    const routes = routeWires(circuit);
    for (const wire of circuit.wires) {
      const points = routes.get(wire.id)!;
      assert.deepEqual(points[0], terminalPoint(circuit, wire.a)!.at);
      assert.deepEqual(points.at(-1), terminalPoint(circuit, wire.b)!.at);
      for (let i = 1; i < points.length; i += 1)
        assert.ok(points[i]![0] === points[i - 1]![0] || points[i]![1] === points[i - 1]![1]);
      assert.match(pathData(points), /^M[\d .LQ-]+$/);
    }
  }
});

test('the scene is plain markup without scripts or undefined values', () => {
  for (const lesson of LESSONS)
    for (const view of ['picture', 'schematic'] as const) {
      const circuit = solvedCircuit(lesson);
      const { inner } = sceneMarkup(circuit, simulate(circuit), { view });
      assert.doesNotMatch(inner, /NaN|undefined|<script/);
    }
});
