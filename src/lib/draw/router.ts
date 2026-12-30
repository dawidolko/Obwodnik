/*
 * Tidy orthogonal wire routing. Every wire leaves its terminal straight, then
 * a shortest-path search on a 10-unit grid finds a way round the parts, with
 * a price for each bend, for hugging a part or its name and for running on top of a wire
 * already laid, so parallel wires end up side by side like in a real panel.
 * The result depends only on the input, so the server and the browser draw
 * the same picture.
 * simplify: Drops points on a straight run, and the spur left when a path comes back on itself, unless a
 * hand-set corner stands at its end.
 * quickRoute: A quick bent line with no search, for the rare wire that finds no way.
 * search: The cheapest way between two cells, as the visited nodes, or nothing. A wire with hand-set corners is
 * searched leg by leg, so it passes every corner and still goes round the parts in between.
 * elbow: One plain bend, for a leg whose corner was put on top of a part. It does not start by going back.
 * cornerIndex: Where a new corner belongs among those the wire already has, counted along the drawn path.
 * roomForCorner: The middle of the longest straight run that has no corner yet.
 */
import { GRID } from '../edit.ts';
import { placed } from '../pose.ts';
import { type Side, splitRef } from '../sim/catalog.ts';
import type { Circuit, Part, Wire } from '../sim/types.ts';

export type Point = [x: number, y: number];

const CELL = GRID;
const STUB = 3;
const MARGIN = 8;
const BEND = 6;
const NEAR_PART = 3;
const SHARED = 14;
const CROSS = 2;

const STEP: Record<Side, Point> = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const DIRS: Point[] = [STEP.up, STEP.right, STEP.down, STEP.left];
const SIDE_INDEX: Record<Side, number> = { up: 0, right: 1, down: 2, left: 3 };

export function terminalPoint(circuit: Circuit, ref: string): { at: Point; side: Side } | null {
  const [partId, terminalId] = splitRef(ref);
  const part = circuit.parts.find((item) => item.id === partId);
  const terminal = part && placed(part).terminals.find((item) => item.id === terminalId);
  if (!part || !terminal) return null;
  return { at: [part.x + terminal.x, part.y + terminal.y], side: terminal.side };
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function boundsOf(parts: Part[], margin = 40): Box {
  if (parts.length === 0) return { x: 0, y: 0, w: 640, h: 480 };
  const left = Math.min(...parts.map((part) => part.x));
  const top = Math.min(...parts.map((part) => part.y));
  const right = Math.max(...parts.map((part) => part.x + placed(part).w));
  const bottom = Math.max(...parts.map((part) => part.y + placed(part).h));
  return {
    x: left - margin,
    y: top - margin,
    w: right - left + margin * 2,
    h: bottom - top + margin * 2,
  };
}

function around(box: Box, points: Point[]): Box {
  if (points.length === 0) return box;
  const x = Math.min(box.x, ...points.map((point) => point[0]));
  const y = Math.min(box.y, ...points.map((point) => point[1]));
  return {
    x,
    y,
    w: Math.max(box.x + box.w, ...points.map((point) => point[0])) - x,
    h: Math.max(box.y + box.h, ...points.map((point) => point[1])) - y,
  };
}

class Heap {
  private keys: number[] = [];
  private items: number[] = [];
  get length() {
    return this.items.length;
  }
  push(key: number, item: number) {
    let i = this.items.length;
    this.keys.push(key);
    this.items.push(item);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.keys[up]! <= key) break;
      this.keys[i] = this.keys[up]!;
      this.items[i] = this.items[up]!;
      i = up;
    }
    this.keys[i] = key;
    this.items[i] = item;
  }
  pop(): number {
    const top = this.items[0]!;
    const key = this.keys.pop()!;
    const item = this.items.pop()!;
    const n = this.items.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let child = i * 2 + 1;
        if (child >= n) break;
        if (child + 1 < n && this.keys[child + 1]! < this.keys[child]!) child += 1;
        if (this.keys[child]! >= key) break;
        this.keys[i] = this.keys[child]!;
        this.items[i] = this.items[child]!;
        i = child;
      }
      this.keys[i] = key;
      this.items[i] = item;
    }
    return top;
  }
}

function simplify(points: Point[], corners: Point[] = []): Point[] {
  const out: Point[] = [];
  for (const point of points) {
    const a = out.at(-2);
    const b = out.at(-1);
    if (b && b[0] === point[0] && b[1] === point[1]) continue;
    const straight =
      a && b && ((a[0] === b[0] && b[0] === point[0]) || (a[1] === b[1] && b[1] === point[1]));
    const back =
      straight && (b[0] - a[0]) * (point[0] - b[0]) + (b[1] - a[1]) * (point[1] - b[1]) < 0;
    if (straight && !(back && corners.some(([x, y]) => x === b[0] && y === b[1]))) out.pop();
    out.push(point);
  }
  return out;
}

export function quickRoute(a: { at: Point; side: Side }, b: { at: Point; side: Side }): Point[] {
  const out = (end: { at: Point; side: Side }): Point => [
    end.at[0] + STEP[end.side][0] * STUB * CELL,
    end.at[1] + STEP[end.side][1] * STUB * CELL,
  ];
  const p = out(a);
  const q = out(b);
  return simplify([a.at, p, [q[0], p[1]], q, b.at]);
}

export function routeWires(circuit: Circuit, only?: Wire[]): Map<string, Point[]> {
  const routes = new Map<string, Point[]>();
  const solid = circuit.parts.filter((part) => part.type !== 'rail');
  const list = only ?? circuit.wires;
  const box = around(
    boundsOf(solid, 0),
    list.flatMap((wire) => wire.via ?? []),
  );
  const x0 = Math.floor(box.x / CELL) - MARGIN;
  const y0 = Math.floor(box.y / CELL) - MARGIN;
  const cols = Math.ceil(box.w / CELL) + MARGIN * 2 + 1;
  const rows = Math.ceil(box.h / CELL) + MARGIN * 2 + 1;
  const cells = cols * rows;
  const blocked = new Uint8Array(cells);
  const near = new Uint8Array(cells);
  const usedH = new Uint8Array(cells);
  const usedV = new Uint8Array(cells);
  const at = (x: number, y: number) => (y - y0) * cols + (x - x0);
  for (const part of solid) {
    const { w, h } = placed(part);
    const left = Math.round(part.x / CELL);
    const top = Math.round(part.y / CELL);
    const right = left + Math.round(w / CELL);
    const bottom = top + Math.round(h / CELL);
    for (let y = top - 1; y <= bottom + 1; y += 1)
      for (let x = left - 1; x <= right + 1; x += 1) {
        if (x < x0 || y < y0 || x >= x0 + cols || y >= y0 + rows) continue;
        if (x >= left && x <= right && y >= top && y <= bottom) blocked[at(x, y)] = 1;
        else near[at(x, y)] = 1;
      }
    const named = placed(part).terminals.some((terminal) => terminal.side === 'up')
      ? { x: Math.round((left + right) / 2) - 1, y: bottom + 1 }
      : { x: left, y: top - 2 };
    for (let y = named.y; y <= named.y + 1; y += 1)
      for (let x = named.x; x <= named.x + 2; x += 1)
        if (x >= x0 && y >= y0 && x < x0 + cols && y < y0 + rows) near[at(x, y)] = 1;
  }

  const cost = new Float64Array(cells * 4);
  const from = new Int32Array(cells * 4);
  const span = (wire: Wire) => {
    const a = terminalPoint(circuit, wire.a);
    const b = terminalPoint(circuit, wire.b);
    return a && b ? Math.abs(a.at[0] - b.at[0]) + Math.abs(a.at[1] - b.at[1]) : 0;
  };
  const queue = [...list].sort((p, q) => span(p) - span(q) || (p.id < q.id ? -1 : 1));

  const search = (start: Point, side: number, goal: Point, into?: number): number[] | null => {
    cost.fill(Infinity);
    const heap = new Heap();
    const guess = (x: number, y: number) => Math.abs(x - goal[0]) + Math.abs(y - goal[1]);
    const first = at(start[0], start[1]) * 4 + side;
    cost[first] = 0;
    from[first] = -1;
    heap.push(guess(start[0], start[1]), first);
    const goalCell = at(goal[0], goal[1]);
    while (heap.length > 0) {
      const node = heap.pop();
      const here = node >> 2;
      const dir = node & 3;
      if (here === goalCell) {
        const path: number[] = [];
        for (let step = node; step >= 0; step = from[step]!) path.push(step);
        return path.reverse();
      }
      const x = (here % cols) + x0;
      const y = Math.floor(here / cols) + y0;
      for (let next = 0; next < 4; next += 1) {
        if ((next + 2) % 4 === dir) continue;
        const nx = x + DIRS[next]![0];
        const ny = y + DIRS[next]![1];
        if (nx < x0 || ny < y0 || nx >= x0 + cols || ny >= y0 + rows) continue;
        const there = at(nx, ny);
        if (blocked[there] && there !== goalCell) continue;
        const flat = next === 1 || next === 3;
        const along = flat ? usedH[there]! : usedV[there]!;
        const across = flat ? usedV[there]! : usedH[there]!;
        const price =
          cost[node]! +
          1 +
          (next === dir ? 0 : BEND) +
          (near[there] ? NEAR_PART : 0) +
          (along ? SHARED : 0) +
          (across ? CROSS : 0) +
          (there === goalCell && into !== undefined && next !== into ? BEND : 0);
        const key = there * 4 + next;
        if (price < cost[key]!) {
          cost[key] = price;
          from[key] = node;
          heap.push(price + guess(nx, ny), key);
        }
      }
    }
    return null;
  };
  const elbow = (start: Point, side: number, goal: Point): number[] => {
    const path = [at(start[0], start[1]) * 4 + side];
    let [x, y] = start;
    const run = (axis: 0 | 1) => {
      const way = goal[axis] > (axis ? y : x) ? 1 : -1;
      while ((axis ? y : x) !== goal[axis]) {
        if (axis) y += way;
        else x += way;
        path.push(at(x, y) * 4 + (axis ? 1 + way : 2 - way));
      }
    };
    const axis = side % 2 === 1 ? 0 : 1;
    const ahead = (goal[axis] - start[axis]) * DIRS[side]![axis] > 0;
    const first = ahead ? axis : axis === 0 ? 1 : 0;
    run(first);
    run(first === 0 ? 1 : 0);
    return path;
  };

  for (const wire of queue) {
    const a = terminalPoint(circuit, wire.a);
    const b = terminalPoint(circuit, wire.b);
    if (!a || !b) continue;
    const cell = (end: { at: Point; side: Side }, reach: number): Point => [
      Math.round(end.at[0] / CELL) + STEP[end.side][0] * reach,
      Math.round(end.at[1] / CELL) + STEP[end.side][1] * reach,
    ];
    const inside = ([x, y]: Point) => x >= x0 && y >= y0 && x < x0 + cols && y < y0 + rows;
    const corners = (wire.via ?? []).map(([x, y]): Point => [x / CELL, y / CELL]);
    const stops = [cell(a, STUB), ...corners, cell(b, STUB)];
    const nodes: number[] = [];
    if (stops.every(inside))
      for (let i = 1; i < stops.length; i += 1) {
        const start = stops[i - 1]!;
        const goal = stops[i]!;
        const side = i === 1 ? SIDE_INDEX[a.side] : nodes.at(-1)! & 3;
        const into = i === stops.length - 1 ? (SIDE_INDEX[b.side] + 2) % 4 : undefined;
        const leg =
          search(start, side, goal, into) ?? (corners.length > 0 ? elbow(start, side, goal) : []);
        nodes.push(...(i === 1 ? leg : leg.slice(1)));
        for (const node of leg) ((node & 1) === 1 ? usedH : usedV)[node >> 2] = 1;
      }
    if (nodes.length === 0) {
      routes.set(wire.id, quickRoute(a, b));
      continue;
    }
    const path = nodes.map((node): Point => {
      const here = node >> 2;
      return [((here % cols) + x0) * CELL, (Math.floor(here / cols) + y0) * CELL];
    });
    for (let i = 1; i < path.length - 1; i += 1) {
      const turn = path[i - 1]![0] !== path[i + 1]![0] && path[i - 1]![1] !== path[i + 1]![1];
      if (turn) {
        const corner = at(path[i]![0] / CELL, path[i]![1] / CELL);
        usedH[corner] = 1;
        usedV[corner] = 1;
      }
    }
    routes.set(wire.id, simplify([a.at, ...path, b.at], wire.via));
  }
  return routes;
}

function along(route: Point[], point: Point, after = 0): number {
  let gone = 0;
  let best = after;
  let least = Infinity;
  for (let i = 1; i < route.length; i += 1) {
    const [px, py] = route[i - 1]!;
    const [qx, qy] = route[i]!;
    const length = Math.hypot(qx - px, qy - py);
    const t = length ? ((point[0] - px) * (qx - px) + (point[1] - py) * (qy - py)) / length : 0;
    const on = Math.max(0, Math.min(length, t), Math.min(length, after - gone));
    const away = Math.hypot(
      px + ((qx - px) * on) / (length || 1) - point[0],
      py + ((qy - py) * on) / (length || 1) - point[1],
    );
    if (gone + on >= after && away < least - 0.01) {
      least = away;
      best = gone + on;
    }
    gone += length;
  }
  return best;
}

export function cornerIndex(route: Point[], via: Point[], point: Point): number {
  const place = along(route, point);
  let last = 0;
  let index = 0;
  for (const corner of via) {
    last = along(route, corner, last);
    if (last >= place) break;
    index += 1;
  }
  return index;
}

export function roomForCorner(route: Point[], via: Point[]): Point | null {
  const places = route.slice(1).map(([qx, qy], i) => {
    const [px, py] = route[i]!;
    const half = (sum: number): number => Math.round(sum / 2 / CELL) * CELL;
    return {
      length: Math.hypot(qx - px, qy - py),
      at: [px === qx ? px : half(px + qx), py === qy ? py : half(py + qy)] as Point,
    };
  });
  const free = places.filter(({ at }) => !via.some(([x, y]) => x === at[0] && y === at[1]));
  return free.toSorted((a, b) => b.length - a.length)[0]?.at ?? null;
}

export function pathData(points: Point[], radius = 7): string {
  if (points.length < 2) return '';
  let d = `M${points[0]![0]} ${points[0]![1]}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [px, py] = points[i - 1]!;
    const [x, y] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    const inLength = Math.hypot(x - px, y - py);
    const outLength = Math.hypot(nx - x, ny - y);
    const r = Math.min(radius, inLength / 2, outLength / 2);
    const ax = x - ((x - px) / (inLength || 1)) * r;
    const ay = y - ((y - py) / (inLength || 1)) * r;
    const bx = x + ((nx - x) / (outLength || 1)) * r;
    const by = y + ((ny - y) / (outLength || 1)) * r;
    d += `L${ax} ${ay}Q${x} ${y} ${bx} ${by}`;
  }
  const last = points.at(-1)!;
  return `${d}L${last[0]} ${last[1]}`;
}
