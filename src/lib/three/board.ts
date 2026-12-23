/*
 * The consumer unit of a flat project as one model: an enclosure with rails,
 * the devices of the board on them, the bars, a strip of names and the wires
 * joined so far. It reuses the devices of models.ts without their own rails.
 */
import { Group, Vector3 } from 'three';
import type { BoardDevice, BoardWire } from '../project/circuits.ts';
import type { PartType } from '../sim/index.ts';
import { at, box, disc, type Jacket, MAT, point, print, screw, wire } from './kit.ts';
import { bareDevice, type Model, railBody, railPiece } from './models.ts';

const MODULE = 1.8;
const PITCH = 13.5;
const ROOM = 12;

const typeOf = ({ kind, modules }: BoardDevice): PartType => {
  if (kind === 'rcd') return modules === 2 ? 'rcd2' : 'rcd4';
  return kind === 'mcb' || kind === 'mcb3' ? kind : kind === 'spd' ? 'spd' : 'isolator';
};
/* Three small lamps in one module. */
function lamps(): Group {
  const group = new Group();
  group.add(railBody(1));
  [1, 0, -1].forEach((row, i) => {
    group.add(at(disc(0.36, 0.14, MAT.dark), 0, row * 1.15, 6.15));
    group.add(at(disc(0.26, 0.2, MAT.glow), 0, row * 1.15, 6.18));
    group.add(at(print(0.6, 0.4, `L${i + 1}`, { size: 0.3 }), 0.55, row * 1.15 + 0.5, 6.115));
  });
  return group;
}
const jacketFor = (core: string): Jacket =>
  core === 'N'
    ? 'blue'
    : core === 'PE'
      ? 'earth'
      : core === 'L2'
        ? 'black'
        : core === 'L3'
          ? 'grey'
          : 'brown';

export function buildBoard(rows: BoardDevice[][], wires: BoardWire[], names: string[]): Model {
  const root = new Group();
  const width = ROOM * MODULE;
  const height = rows.length * PITCH;
  const low = -height / 2 - 2;
  root.add(at(box(width + 5, height + 9, 0.5, MAT.cabinet, 0.2), 0, -1.5, -1.6));
  for (const sign of [-1, 1]) {
    root.add(at(box(0.5, height + 9, 5, MAT.white, 0.2), (sign * (width + 5)) / 2, -1.5, 0.7));
    root.add(at(box(width + 5, 0.5, 5, MAT.white, 0.2), 0, -1.5 + (sign * (height + 9)) / 2, 0.7));
  }
  const places = new Map<string, { x: number; y: number; w: number }>();
  rows.forEach((row, r) => {
    const y = height / 2 - PITCH * (r + 0.5) + 1;
    root.add(at(railPiece(width + 2), 0, y, -0.06));
    let used = 0;
    for (const item of row) {
      const w = item.modules * MODULE;
      const x = -width / 2 + used * MODULE + w / 2;
      used += item.modules;
      places.set(item.id, { x, y, w });
      const mark = item.kind.startsWith('mcb') ? item.label : undefined;
      if (item.kind === 'lamps') root.add(at(lamps(), x, y, 0));
      else if (item.modules === 4 && item.kind !== 'rcd') {
        for (const side of [-1, 1])
          root.add(at(bareDevice(typeOf(item)).root, x + side * MODULE, y, 0));
      } else root.add(at(bareDevice(typeOf(item), mark).root, x, y, 0));
      root.add(
        at(print(Math.max(w - 0.2, 1.5), 0.7, item.id, { size: 0.56, weight: 800 }), x, y - 5.2, 3),
      );
    }
  });
  const bars = ['PE', ...new Set(wires.map((item) => item.to).filter((to) => /^N\d+$/.test(to)))];
  if (bars.length === 1) bars.push('N');
  const step = width / bars.length;
  bars.forEach((bar, i) => {
    const x = -width / 2 + step * (i + 0.5);
    const group = new Group();
    group.add(box(step - 1, 1, 1, MAT.brass, 0.1));
    group.add(at(box(step - 1, 0.4, 1.3, bar === 'PE' ? MAT.green : MAT.blue, 0.1), 0, -0.6, 0));
    const holes = Math.max(3, Math.floor((step - 1) / 0.9));
    for (let n = 0; n < holes; n += 1)
      group.add(at(screw(0.28), (n - (holes - 1) / 2) * 0.85, 0.1, 0.51));
    group.add(at(print(2, 0.8, bar, { size: 0.62, weight: 800 }), 0, -1.35, 0.4));
    root.add(at(group, x, low, 0.6));
    places.set(bar, { x, y: low + 4.9, w: step - 1 });
  });
  const count = new Map<string, number>();
  for (const item of wires) {
    const from = places.get(item.from);
    const cores = (item.cores.replace(/\(.*?\)/g, '').match(/L\d?|N|PE/g) ?? ['L']).slice(0, 5);
    cores.forEach((core, i) => {
      /* The outgoing cable leaves downwards, its N and PE go to the bars. */
      const target =
        places.get(item.to) ??
        (item.from === 'WLZ' || !names.includes(item.to)
          ? undefined
          : core === 'PE'
            ? places.get('PE')
            : undefined);
      const near = (id: string, place: { x: number; w: number }) => {
        const used = count.get(id) ?? 0;
        count.set(id, used + 1);
        const across = Math.min(place.w - 0.8, 0.42 * cores.length);
        return place.x - across / 2 + (across * (i + 0.5)) / cores.length + ((used % 5) - 2) * 0.05;
      };
      const start: Vector3 = from
        ? point(near(item.from, from), from.y - 4.2, 3.2)
        : point(-width / 2 - 1.6 + i * 0.36, height / 2 + 2.4, 1.2);
      if (core === 'N' && names.includes(item.to)) return;
      if (!target && from) {
        if (core === 'PE') return;
        root.add(
          wire(
            start,
            [point(start.x, start.y - 1, 3.1), point(start.x + 0.3, start.y - 2, 0.6)],
            jacketFor(core),
            0.17,
          ),
        );
        return;
      }
      if (!target) return;
      const end = point(
        near(item.to, target),
        target.y + (/^(PE|N\d*)$/.test(item.to) ? -4.2 : 4.2),
        3.2,
      );
      const lane = ((count.get(item.to) ?? 0) % 6) * 0.22;
      const under = start.y - 1.2 - lane;
      const over = end.y + 1.1 + lane;
      const way =
        Math.abs(start.y - end.y) < PITCH * 0.4 || end.y > start.y
          ? [
              point(start.x, under, 3 - lane),
              point((start.x + end.x) / 2, under - 0.3, 1.4),
              point(end.x - MODULE * 0.5, under, 0.9),
              point(end.x - MODULE * 0.5, over, 0.9),
              point(end.x, over, 3),
              end,
            ]
          : [
              point(start.x, under, 2.6),
              point(start.x + (end.x - start.x) * 0.5, (under + over) / 2, 1.2),
              point(end.x, over, 2.6),
              end,
            ];
      root.add(wire(start, way, jacketFor(core), item.mm2 >= 6 ? 0.21 : 0.17));
    });
  }
  return { root, anchors: [], front: [-0.32, 0.14], ends: [0, 0], fit: 0.9 };
}
