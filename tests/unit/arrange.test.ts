/*
 * Turning, mirroring, moving several parts and hand-set corners, and above
 * all that nothing made before them has changed: links-2.3.1.json holds links
 * and saved boards written by version 2.3.1 together with the circuit and the
 * path of every wire as that version read and drew them.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  cornerIndex,
  type Point,
  roomForCorner,
  routeWires,
  terminalPoint,
} from '../../src/lib/draw/router.ts';
import { partMarkup, sceneMarkup } from '../../src/lib/draw/scene.ts';
import {
  addCorner,
  LIMITS,
  mirrorParts,
  moveCorner,
  movePart,
  moveParts,
  removeCorner,
  removeParts,
  straighten,
  turnParts,
} from '../../src/lib/edit.ts';
import { LESSONS, lessonById, solvedCircuit } from '../../src/lib/lessons.ts';
import { placed } from '../../src/lib/pose.ts';
import { decodeCircuit, encodeCircuit, pack, unpack } from '../../src/lib/share.ts';
import {
  CATALOG,
  type Circuit,
  defaultParams,
  type Part,
  PART_TYPES,
  simulate,
} from '../../src/lib/sim/index.ts';

interface Old {
  name: string;
  code: string;
  packed: unknown;
  circuit: Circuit;
  routes: Record<string, string>;
}
const OLD: Old[] = JSON.parse(readFileSync(new URL('links-2.3.1.json', import.meta.url), 'utf8'));

const drawn = (circuit: Circuit) =>
  Object.fromEntries([...routeWires(circuit)].map(([id, points]) => [id, points.flat().join(' ')]));

const part = (id: string, type: Part['type'], x: number, y: number, more = {}): Part => ({
  id,
  type,
  x,
  y,
  params: defaultParams(type),
  ...more,
});
const find = (circuit: Circuit, id: string) => circuit.parts.find((item) => item.id === id)!;
const times = (n: number, change: (circuit: Circuit) => Circuit, circuit: Circuit) =>
  Array.from({ length: n }).reduce<Circuit>((now) => change(now), circuit);

test('links and saved boards of version 2.3.1 open and look exactly as they did', async () => {
  for (const old of OLD) {
    const expected: Circuit = {
      ...old.circuit,
      parts: old.circuit.parts.map((item) => ({
        ...item,
        params: { ...defaultParams(item.type), ...item.params },
      })),
    };
    const fromLink = await decodeCircuit(old.code);
    assert.deepEqual(fromLink, expected, old.name);
    assert.deepEqual(unpack(old.packed), expected, old.name);
    assert.deepEqual(drawn(fromLink!), old.routes, old.name);
    assert.deepEqual(pack(old.circuit), old.packed, old.name);
    assert.equal(await encodeCircuit(old.circuit), old.code, old.name);
  }
});

test('a part turned four times or mirrored twice is the part it was', () => {
  for (const type of PART_TYPES)
    for (const before of [{}, { flip: true }]) {
      const circuit: Circuit = { parts: [part('A1', type, 130, -70, before)], wires: [] };
      const turn = (now: Circuit) => turnParts(now, ['A1']);
      const mirror = (now: Circuit) => mirrorParts(now, ['A1']);
      assert.deepEqual(times(4, turn, circuit), circuit, type);
      assert.deepEqual(times(2, mirror, circuit), circuit, type);
      assert.deepEqual(
        times(2, (now) => mirror(turn(now)), circuit),
        circuit,
        type,
      );
      for (const item of times(3, turn, circuit).parts)
        assert.ok(item.x % 10 === 0 && item.y % 10 === 0, type);
    }
});

test('a turned terminal keeps its name and faces the way its wire leaves', () => {
  const lamp = part('E1', 'lamp', 0, 0);
  const sides = (item: Part) => placed(item).terminals.map(({ id, side }) => `${id} ${side}`);
  assert.deepEqual(sides(lamp), ['L up', 'PE up', 'N up']);
  assert.deepEqual(sides({ ...lamp, turn: 1 }), ['L right', 'PE right', 'N right']);
  assert.deepEqual(sides({ ...lamp, turn: 2, flip: true }), ['L down', 'PE down', 'N down']);
  assert.deepEqual(sides({ ...lamp, turn: 1, flip: true }), ['L right', 'PE right', 'N right']);
  assert.deepEqual(
    placed({ ...lamp, flip: true }).terminals.map(({ x, y }) => [x, y]),
    [
      [110, 0],
      [70, 0],
      [20, 0],
    ],
  );
  for (const type of PART_TYPES)
    for (const turn of [undefined, 1, 2, 3] as const)
      for (const flip of [undefined, true] as const) {
        const { w, h, terminals } = placed(part('A1', type, 0, 0, { turn, flip }));
        for (const { x, y, side } of terminals) {
          const edge = { up: y === 0, down: y === h, left: x === 0, right: x === w }[side];
          assert.ok(edge && x >= 0 && y >= 0 && x <= w && y <= h, `${type} ${turn} ${flip}`);
        }
        assert.deepEqual(
          terminals.map(({ id, role }) => [id, role]),
          CATALOG[type].terminals.map(({ id, role }) => [id, role]),
        );
      }
});

test('wires stay on their terminals and the circuit works the same when parts are turned', () => {
  for (const lesson of LESSONS) {
    const start = solvedCircuit(lesson);
    const ids = start.parts.map((item) => item.id);
    let circuit = start;
    ids.forEach((id, i) => {
      if (i % 3 !== 2) circuit = turnParts(circuit, [id]);
      if (i % 3 !== 0) circuit = mirrorParts(circuit, [id]);
    });
    const routes = routeWires(circuit);
    assert.deepEqual(
      circuit.wires.map(({ a, b }) => [a, b]),
      start.wires.map(({ a, b }) => [a, b]),
    );
    for (const wire of circuit.wires) {
      const points = routes.get(wire.id)!;
      assert.deepEqual(points[0], terminalPoint(circuit, wire.a)!.at);
      assert.deepEqual(points.at(-1), terminalPoint(circuit, wire.b)!.at);
    }
    assert.deepEqual(simulate(circuit).solution, simulate(start).solution, lesson.id);
  }
});

test('letters on a turned or mirrored part are never mirrored or upside down', () => {
  for (const type of PART_TYPES)
    for (const view of ['picture', 'schematic'] as const)
      for (const turn of [undefined, 1, 2, 3] as const)
        for (const flip of [undefined, true] as const) {
          const markup = partMarkup(part('A1', type, 0, 0, { turn, flip }), null, view);
          assert.doesNotMatch(markup, /NaN|undefined/);
          const outer = /^<g transform="matrix\(([^)]+)\)">/.exec(markup)?.[1];
          if (!outer) continue;
          const [a, b, c, d] = outer.split(' ').map(Number) as [number, number, number, number];
          for (const [, inner] of markup.matchAll(/<text[^>]*transform="matrix\(([^)]+)\)"/g)) {
            const [p, q, r, s] = inner!.split(' ').map(Number) as [number, number, number, number];
            const total = [a * p + c * q, b * p + d * q, a * r + c * s, b * r + d * s];
            assert.equal(total[0]! * total[3]! - total[1]! * total[2]!, 1, `${type} mirrored`);
            assert.ok(turn && turn % 2 ? total[0]! >= 0 : total[0] === 1, `${type} upside down`);
          }
        }
});

test('several parts move, turn and mirror as one body', () => {
  const start = solvedCircuit(lessonById('lamp')!);
  const ids = ['F1', 'E1'];
  const apart = (circuit: Circuit) => {
    const [f, e] = ids.map((id) => find(circuit, id));
    return [e!.x - f!.x, e!.y - f!.y];
  };
  const { x, y } = find(start, 'F1');
  const moved = moveParts(start, ids, 'F1', x + 60, y + 30);
  assert.deepEqual([find(moved, 'F1').x, find(moved, 'F1').y], [x + 60, y + 30]);
  assert.deepEqual(apart(moved), apart(start));
  assert.deepEqual(find(moved, 'S1'), find(start, 'S1'));
  const turn = (now: Circuit) => turnParts(now, ids);
  assert.deepEqual(times(4, turn, start), start);
  assert.deepEqual(
    times(2, (now) => mirrorParts(now, ids), start),
    start,
  );
  const removed = removeParts(start, ids);
  assert.equal(removed.parts.length, start.parts.length - 2);
  assert.ok(removed.wires.every((wire) => !/^(F1|E1)\./.test(`${wire.a} ${wire.b}`)));
});

test('a rail brings its devices along, lying down or standing, and catches those that fit', () => {
  const start: Circuit = {
    parts: [part('TH1', 'rail', 0, 100), part('F1', 'mcb', 60, 100), part('F2', 'mcb', 120, 100)],
    wires: [],
  };
  const standing = turnParts(start, ['TH1']);
  assert.deepEqual(
    standing.parts.map((item) => [item.turn, item.x === standing.parts[0]!.x]),
    [
      [1, true],
      [1, true],
      [1, true],
    ],
  );
  assert.deepEqual(
    times(3, (now) => turnParts(now, ['TH1']), standing),
    start,
  );
  const { x, y } = find(standing, 'F1');
  assert.equal(find(movePart(standing, 'F1', x + 30, y + 40), 'F1').x, x);
  assert.equal(find(movePart(standing, 'F1', x + 90, y), 'F1').x, x + 90);
  const across = turnParts(start, ['F1']);
  assert.notEqual(find(across, 'F1').y, 100);
  assert.deepEqual(
    times(3, (now) => turnParts(now, ['F1']), across),
    start,
  );
});

test('nothing leaves the board, however far a group is pushed or turned', () => {
  const far: Circuit = {
    parts: [part('E1', 'lamp', 5900, 0), part('E2', 'lamp', 5400, 5900)],
    wires: [
      {
        id: 'w1',
        a: 'E1.L',
        b: 'E2.L',
        color: 'black',
        mm2: 1.5,
        via: [
          [5990, 20],
          [5000, 40],
        ],
      },
    ],
  };
  const ids = ['E1', 'E2'];
  for (const circuit of [
    moveParts(far, ids, 'E2', 9000, 9000),
    turnParts(far, ids),
    mirrorParts(turnParts(far, ids), ids),
  ])
    assert.deepEqual(unpack(pack(circuit)), circuit);
});

test('a wire passes its hand-set corners and goes back to its own path without them', () => {
  const start = solvedCircuit(lessonById('lamp')!);
  const wire = start.wires[0]!;
  const auto = routeWires(start).get(wire.id)!;
  const room = roomForCorner(auto, [])!;
  const bent = addCorner(start, wire.id, 0, room[0] + 43, room[1] - 57);
  const corner = bent.wires[0]!.via![0]!;
  assert.deepEqual(corner, [
    Math.round((room[0] + 43) / 10) * 10,
    Math.round((room[1] - 57) / 10) * 10,
  ]);
  const passes = (points: Point[], [x, y]: Point) =>
    points.some((q, i) => {
      const p = points[i - 1];
      if (!p) return false;
      const flat = p[1] === y && q[1] === y && (p[0] - x) * (q[0] - x) <= 0;
      return flat || (p[0] === x && q[0] === x && (p[1] - y) * (q[1] - y) <= 0);
    });
  const path = routeWires(bent).get(wire.id)!;
  assert.ok(passes(path, corner));
  for (let i = 1; i < path.length; i += 1)
    assert.ok(path[i]![0] === path[i - 1]![0] || path[i]![1] === path[i - 1]![1]);
  const lamp = find(bent, 'E1');
  assert.ok(passes(routeWires(moveCorner(bent, wire.id, 0, 70, 60)).get(wire.id)!, [70, 60]));
  const over = moveCorner(bent, wire.id, 0, lamp.x + 60, lamp.y + 60);
  assert.ok(passes(routeWires(over).get(wire.id)!, over.wires[0]!.via![0]!));
  assert.deepEqual(removeCorner(bent, wire.id, 0), start);
  assert.deepEqual(straighten(addCorner(bent, wire.id, 1, 0, 0), wire.id), start);
  let full = start;
  for (let i = 0; i < 9; i += 1) full = addCorner(full, wire.id, 0, i * 20, 0);
  assert.equal(full.wires[0]!.via!.length, LIMITS.corners);
});

test('a new corner takes its place in the order of the path', () => {
  const route: Point[] = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ];
  const via: Point[] = [
    [50, 0],
    [100, 60],
  ];
  assert.equal(cornerIndex(route, via, [20, 4]), 0);
  assert.equal(cornerIndex(route, via, [96, 20]), 1);
  assert.equal(cornerIndex(route, via, [30, 100]), 2);
  assert.deepEqual(roomForCorner(route, []), [50, 0]);
  assert.deepEqual(roomForCorner(route, via), [100, 50]);
});

test('corners travel with both ends of their wire and stay when only one end moves', () => {
  const start = solvedCircuit(lessonById('lamp')!);
  const wire = start.wires.find((item) => /^F1/.test(item.a) || /^F1/.test(item.b))!;
  const ends = [wire.a, wire.b].map((ref) => ref.split('.')[0]!);
  const bent = addCorner(start, wire.id, 0, 100, 200);
  const via = (circuit: Circuit) => circuit.wires.find((item) => item.id === wire.id)!.via;
  const lead = find(bent, ends[0]!);
  const both = moveParts(bent, ends, ends[0]!, lead.x + 50, lead.y - 20);
  assert.deepEqual(via(both), [[150, 180]]);
  assert.deepEqual(via(movePart(bent, ends[0]!, lead.x + 50, lead.y - 20)), [[100, 200]]);
  assert.deepEqual(
    times(4, (now) => turnParts(now, ends), bent),
    bent,
  );
});

test('turned parts and corners survive a link, and a made-up one gives nothing', async () => {
  let circuit = unpack(pack(solvedCircuit(lessonById('twoWay')!)))!;
  circuit = mirrorParts(turnParts(circuit, ['S1']), ['S1', 'E1']);
  circuit = addCorner(addCorner(circuit, 'w1', 0, 40, 50), 'w1', 1, 40, 90);
  assert.deepEqual(await decodeCircuit(await encodeCircuit(circuit)), circuit);
  const { inner } = sceneMarkup(circuit, simulate(circuit));
  assert.doesNotMatch(inner, /NaN|undefined/);
  const row = ['F1', 3, 0, 0, {}];
  const read = (p: unknown[], w: unknown[] = []) => unpack({ v: 1, p: [p], w: [w].flat() });
  assert.ok(read([...row, 7]));
  for (const pose of [0, 8, -1, 1.5, '1', null]) assert.equal(read([...row, pose]), null);
  const wired = (corners: unknown) =>
    unpack({ v: 1, p: [row], w: [['F1.i1', 'F1.o1', 0, 1.5, corners]] });
  assert.deepEqual(wired([10, -20])!.wires[0]!.via, [[10, -20]]);
  for (const corners of [[], [10], [5, 10], [10, '20'], [10, 7000], 'x', null, Array(14).fill(0)])
    assert.equal(wired(corners), null);
});
