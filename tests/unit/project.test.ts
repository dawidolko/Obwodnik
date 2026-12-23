/*
 * The flat project: the ready plans divide into circuits that break no rule,
 * each rule finds its own mistake, the board and the papers follow from the
 * circuits, the trial trips for the right reason and a link comes back whole.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  autoCircuits,
  boardOf,
  boardWires,
  type Names,
  phaseLoad,
  ROW,
  rowsOf,
} from '../../src/lib/project/circuits.ts';
import { hide, probe, REST, runs, settle } from '../../src/lib/project/live.ts';
import { circuitTable, materials, planPaper, singleLine } from '../../src/lib/project/papers.ts';
import {
  centreOf,
  nameSpots,
  outline,
  preset,
  PRESET_IDS,
  presetName,
  roomOf,
  toWall,
  zoneOf,
} from '../../src/lib/project/plan.ts';
import { check } from '../../src/lib/project/rules.ts';
import { fromLink, readProject, toLink } from '../../src/lib/project/store.ts';
import type { Project } from '../../src/lib/project/types.ts';

const names = new Proxy({}, { get: (_, key) => String(key) }) as Names;
const ready = (id: string) => autoCircuits(preset(id, 'pl'), names);
const codes = (project: Project) => check(project).map((item) => item.rule);

for (const id of PRESET_IDS) {
  test(`${id}: divided automatically it breaks no rule`, () => {
    const project = ready(id);
    assert.deepEqual(
      check(project).filter((item) => item.rule !== 'main'),
      [],
    );
  });
  test(`${id}: every circuit has a device, rows fit the rail, papers are drawn`, () => {
    const project = ready(id);
    const board = boardOf(project);
    assert.equal(board.filter((item) => item.line).length, project.lines.length);
    for (const row of rowsOf(board))
      assert.ok(row.reduce((sum, item) => sum + item.modules, 0) <= ROW);
    assert.equal(circuitTable(project).length, project.lines.length);
    assert.ok(boardWires(project).length > project.lines.length * 2);
    assert.ok(materials(project).size > 5);
    for (const svg of [planPaper(project, 'pl'), singleLine(project, 'pl')])
      assert.doesNotMatch(svg, /NaN|undefined/);
  });
}

for (const id of PRESET_IDS)
  test(`${id}: the name tells the true area, nothing stands in a doorway or on another thing`, () => {
    const project = preset(id, 'pl');
    const area = project.rooms
      .filter((room) => room.kind !== 'outside')
      .reduce((sum, room) => sum + (room.w * room.h) / 10000, 0);
    assert.ok(presetName(id, 'pl').includes(`${Math.round(area)} m²`), String(area));
    const things = project.points
      .filter((item) => item.type !== 'lamp')
      .map((item) => ({
        id: `${item.type} ${item.id}`,
        room: roomOf(project, item),
        ...outline(item),
      }));
    const meets = (a: (typeof things)[0], b: Omit<(typeof things)[0], 'room' | 'id'>) =>
      Math.max(a.x - b.x - b.w, b.x - a.x - a.w, a.y - b.y - b.h, b.y - a.y - a.h) < 0;
    for (const a of things) {
      for (const b of things)
        if (a !== b && a.room === b.room) assert.ok(!meets(a, b), `${a.id} on ${b.id}`);
      for (const door of project.openings.filter((item) => item.kind === 'door')) {
        const [w, h] = door.upright ? [20, door.w] : [door.w, 20];
        assert.ok(
          !meets(a, { x: door.x - w / 2, y: door.y - h / 2, w, h }),
          `${a.id} in ${door.id}`,
        );
      }
    }
  });

test('the name of a room covers no lamp and no symbol', () => {
  const project = preset('flat3', 'pl');
  for (const [id, spot] of nameSpots(project)) {
    const room = project.rooms.find((item) => item.id === id)!;
    for (const point of project.points.filter((item) => roomOf(project, item) === room)) {
      const { x, y } = centreOf(point);
      assert.ok(
        Math.abs(x - spot.x) > room.name.length * 5 || Math.abs(y - spot.y) > 28,
        `${room.name} on ${point.type}`,
      );
    }
  }
});

test('phases are shared so that none carries more than half of the load', () => {
  const load = Object.values(phaseLoad(ready('flat3')));
  assert.ok(Math.max(...load) < load.reduce((a, b) => a + b, 0) / 2);
});

test('each mistake is found by its own rule', () => {
  const base = ready('flat3');
  const line = (kind: string) => base.lines.find((item) => item.kind === kind)!;
  const change = (id: string, patch: object) => ({
    ...base,
    lines: base.lines.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  });
  const move = (from: string, to: string) => ({
    ...base,
    points: base.points.map((item) => (item.circuit === from ? { ...item, circuit: to } : item)),
  });
  assert.ok(codes(change(line('sockets').id, { rcd: 0 })).includes('rcd'));
  assert.ok(codes(change(line('sockets').id, { mm2: 1.5 })).includes('cable'));
  assert.ok(codes(move(line('light').id, line('sockets').id)).includes('mixed'));
  assert.ok(codes(move(line('hob').id, line('kitchen').id)).includes('hobAlone'));
  assert.ok(codes(move(line('bathroom').id, line('sockets').id)).includes('wetApart'));
  assert.ok(
    codes({ ...base, points: base.points.filter((item) => item.type !== 'board') }).includes(
      'noBoard',
    ),
  );
  assert.ok(
    codes({
      ...base,
      points: base.points.map((item) => (item.type === 'push' ? { ...item, z: 150 } : item)),
    }).includes('bellHeight'),
  );
  assert.ok(codes(preset('flat3', 'pl')).includes('unassigned'));
});

test('a socket by the bath stands in a zone and is reported', () => {
  const base = ready('flat3');
  const bath = base.points.find((item) => item.type === 'bath')!;
  const socket = base.points.find((item) => item.type === 'socket')!;
  const near = { ...socket, x: bath.x + 70, y: bath.y, z: 60 };
  const project = {
    ...base,
    points: base.points.map((item) => (item.id === socket.id ? near : item)),
  };
  assert.equal(zoneOf(project, near), 2);
  assert.ok(codes(project).includes('zone'));
});

test('a point snaps to the nearest wall and turns into the room', () => {
  const place = toWall(preset('flat2', 'pl'), 'socket', 20, 200);
  assert.deepEqual([place.x, place.turn], [0, 270]);
});

test('kettles overload a circuit, a leak trips its group, a short its breaker', () => {
  const project = ready('flat2');
  const line = project.lines.find((item) => item.kind === 'sockets')!;
  const sockets = project.points.filter((item) => item.circuit === line.id);
  const three = settle(project, { ...REST, on: sockets.slice(0, 3).map((item) => item.id) });
  assert.equal(three.trips[0]?.cause, 'overload');
  assert.equal(runs(project, three.trial, sockets[0]!), false);
  const leak = settle(project, { ...REST, hidden: { point: sockets[0]!.id, kind: 'leak' } });
  assert.deepEqual(leak.trial.offRcd, [line.rcd]);
  const short = settle(project, { ...REST, hidden: { point: sockets[0]!.id, kind: 'short' } });
  assert.deepEqual(short.trial.off, [line.id]);
});

test('the tester tells a broken neutral from a broken earth', () => {
  const project = ready('flat2');
  const point = project.points.find((item) => item.type === 'socket')!;
  const at = (kind: 'neutral' | 'earth') =>
    probe(project, { ...REST, hidden: { point: point.id, kind } }, point);
  assert.deepEqual([at('neutral').ln, at('neutral').lpe], [0, 230]);
  assert.deepEqual([at('earth').ln, at('earth').lpe], [230, 0]);
  assert.ok(hide(project, () => 0.5));
});

test('a link brings the same project back and a damaged one is refused', async () => {
  const project = ready('house');
  assert.deepEqual(await fromLink(await toLink(project)), JSON.parse(JSON.stringify(project)));
  assert.equal(await fromLink('abc'), null);
  assert.equal(
    readProject({ ...project, points: [{ id: 'p1', type: 'bomb', x: 0, y: 0, z: 0, turn: 0 }] }),
    null,
  );
});
