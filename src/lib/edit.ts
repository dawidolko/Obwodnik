/*
 * Pure changes to a circuit: adding, moving, joining, removing. Each returns
 * a new circuit, so the bench can keep a simple list for undo and redo.
 * Several parts change together: a rail takes the devices on it along, and a
 * wire with both ends among them takes its hand-set corners along.
 * snapped: A modular device is caught by a rail that lies the same way, upright or on its side.
 * carry: Applies one move, turn or mirroring to parts and corners, then brings all of it back within reach.
 * turnParts: Turns round the middle of the group. The middle may fall between two lines of the grid; it is
 * rounded one way and then the other, so four turns end exactly where they began.
 * autoColour: The colour a wire most likely needs: by the job of its two ends, or, at a connector, the colour
 * already arriving there.
 */
import { isUpright, placed, poseOf, withPose } from './pose.ts';
import { CATALOG, defaultParams, splitRef, terminalOf } from './sim/catalog.ts';
import type { Circuit, Part, PartType, Wire, WireColor } from './sim/types.ts';

export const GRID = 10;
export const LIMITS = { parts: 80, wires: 240, reach: 6000, corners: 6 };
const RAIL_CATCH = 45;

const snap = (value: number) =>
  Math.max(-LIMITS.reach, Math.min(LIMITS.reach, Math.round(value / GRID) * GRID));

export function freshId(circuit: Circuit, type: PartType): string {
  const { prefix } = CATALOG[type];
  const taken = new Set(circuit.parts.map((part) => part.id));
  let n = 1;
  while (taken.has(`${prefix}${n}`)) n += 1;
  return `${prefix}${n}`;
}

export function snapped(
  circuit: Circuit,
  part: Pick<Part, 'type' | 'params' | 'turn' | 'flip'>,
  x: number,
  y: number,
  without: string[] = [],
) {
  const at = { x: snap(x), y: snap(y) };
  const { din, w, h } = placed(part);
  if (!din) return at;
  const upright = isUpright(part);
  const rail = circuit.parts.find((item) => {
    if (item.type !== 'rail' || without.includes(item.id) || isUpright(item) !== upright)
      return false;
    const size = placed(item);
    return upright
      ? Math.abs(item.y - y) < RAIL_CATCH && x + w > item.x && x < item.x + size.w
      : Math.abs(item.x - x) < RAIL_CATCH && y + h > item.y && y < item.y + size.h;
  });
  if (!rail) return at;
  return upright ? { x: at.x, y: rail.y } : { x: rail.x, y: at.y };
}

const overlaps = (circuit: Circuit, type: PartType, x: number, y: number) => {
  const { w, h } = CATALOG[type];
  return circuit.parts.some((part) => {
    if ((part.type === 'rail') !== (type === 'rail')) return false;
    const spec = placed(part);
    return (
      x < part.x + spec.w + 30 &&
      x + w + 30 > part.x &&
      y < part.y + spec.h + 40 &&
      y + h + 40 > part.y
    );
  });
};

export function freeSpot(circuit: Circuit, type: PartType, x: number, y: number) {
  const { w, h } = CATALOG[type];
  const cx = snap(x - w / 2);
  const cy = snap(y - h / 2);
  for (let ring = 0; ring < 40; ring += 1)
    for (let dy = -ring; dy <= ring; dy += 1)
      for (let dx = -ring; dx <= ring; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const px = cx + dx * 40;
        const py = cy + dy * 40;
        if (!overlaps(circuit, type, px, py)) return { x: px, y: py };
      }
  return { x: cx, y: cy };
}

export function addPart(
  circuit: Circuit,
  type: PartType,
  at: { x: number; y: number },
): { circuit: Circuit; id: string } {
  if (circuit.parts.length >= LIMITS.parts) return { circuit, id: '' };
  const id = freshId(circuit, type);
  const params = defaultParams(type);
  const part: Part = { id, type, ...snapped(circuit, { type, params }, at.x, at.y), params };
  return { circuit: { ...circuit, parts: [...circuit.parts, part] }, id };
}

function onRail(circuit: Circuit, rail: Part): string[] {
  const upright = isUpright(rail);
  const size = placed(rail);
  return circuit.parts
    .filter((part) => {
      const { din, w, h } = placed(part);
      if (!din || isUpright(part) !== upright) return false;
      return upright
        ? part.y === rail.y && part.x + w > rail.x && part.x < rail.x + size.w
        : part.x === rail.x && part.y + h > rail.y && part.y < rail.y + size.h;
    })
    .map((part) => part.id);
}

export function withRiders(circuit: Circuit, ids: string[]): string[] {
  const all = new Set(ids);
  for (const part of circuit.parts)
    if (part.type === 'rail' && ids.includes(part.id))
      for (const rider of onRail(circuit, part)) all.add(rider);
  return [...all];
}

type Corner = NonNullable<Wire['via']>[number];

function carry(
  circuit: Circuit,
  ids: string[],
  part: (part: Part) => Part,
  corner: (at: Corner) => Corner,
): Circuit {
  const inside = (ref: string) => ids.includes(splitRef(ref)[0]);
  const parts = circuit.parts.map((item) => (ids.includes(item.id) ? part(item) : item));
  const wires = circuit.wires.map((wire) =>
    wire.via && inside(wire.a) && inside(wire.b) ? { ...wire, via: wire.via.map(corner) } : wire,
  );
  const moved: Corner[] = [
    ...parts.filter((item) => ids.includes(item.id)).map((item): Corner => [item.x, item.y]),
    ...wires.flatMap((wire, i) => (wire === circuit.wires[i] ? [] : wire.via!)),
  ];
  const back = (axis: 0 | 1) => {
    const values = moved.map((at) => at[axis]);
    const over = Math.max(...values) - LIMITS.reach;
    const under = -LIMITS.reach - Math.min(...values);
    return over > 0 ? -over : Math.max(under, 0);
  };
  const [dx, dy] = [back(0), back(1)];
  if (dx === 0 && dy === 0) return { parts, wires };
  return {
    parts: parts.map((item) =>
      ids.includes(item.id) ? { ...item, x: item.x + dx, y: item.y + dy } : item,
    ),
    wires: wires.map((wire, i) =>
      wire === circuit.wires[i]
        ? wire
        : { ...wire, via: wire.via!.map(([x, y]): Corner => [x + dx, y + dy]) },
    ),
  };
}

export function moveParts(
  circuit: Circuit,
  ids: string[],
  lead: string,
  x: number,
  y: number,
): Circuit {
  const part = circuit.parts.find((item) => item.id === lead);
  if (!part) return circuit;
  const all = withRiders(circuit, ids);
  const at = snapped(circuit, part, x, y, all);
  const dx = at.x - part.x;
  const dy = at.y - part.y;
  if (dx === 0 && dy === 0) return circuit;
  return carry(
    circuit,
    all,
    (item) => ({ ...item, x: item.x + dx, y: item.y + dy }),
    ([cx, cy]) => [cx + dx, cy + dy],
  );
}

export const movePart = (circuit: Circuit, id: string, x: number, y: number): Circuit =>
  moveParts(circuit, [id], id, x, y);

const HALF = GRID / 2;

function middle(parts: Part[]): [x: number, y: number] {
  const left = Math.min(...parts.map((part) => part.x));
  const top = Math.min(...parts.map((part) => part.y));
  const right = Math.max(...parts.map((part) => part.x + placed(part).w));
  const bottom = Math.max(...parts.map((part) => part.y + placed(part).h));
  const half = (sum: number) => Math.round(sum / 2 / HALF) * HALF;
  return [half(left + right), half(top + bottom)];
}

export function turnParts(circuit: Circuit, ids: string[]): Circuit {
  const all = withRiders(circuit, ids);
  const group = circuit.parts.filter((part) => all.includes(part.id));
  if (group.length === 0) return circuit;
  const [cx, cy] = middle(group);
  const px = (cx + cy) % GRID === 0 ? cx : cx + (isUpright(group[0]!) ? HALF : -HALF);
  const next = carry(
    circuit,
    all,
    (part) => ({
      ...withPose(part, ((poseOf(part) + 1) % 4) + (part.flip ? 4 : 0)),
      x: px + cy - part.y - placed(part).h,
      y: cy - px + part.x,
    }),
    ([x, y]) => [px + cy - y, cy - px + x],
  );
  const [only] = group;
  const lying = next.parts.find((part) => part.id === only!.id)!;
  return group.length === 1 ? movePart(next, only!.id, lying.x, lying.y) : next;
}

export function mirrorParts(circuit: Circuit, ids: string[]): Circuit {
  const all = withRiders(circuit, ids);
  const group = circuit.parts.filter((part) => all.includes(part.id));
  if (group.length === 0) return circuit;
  const left = Math.min(...group.map((part) => part.x));
  const right = Math.max(...group.map((part) => part.x + placed(part).w));
  return carry(
    circuit,
    all,
    (part) => ({
      ...withPose(part, ((4 - (part.turn ?? 0)) % 4) + (part.flip ? 0 : 4)),
      x: left + right - part.x - placed(part).w,
    }),
    ([x, y]) => [left + right - x, y],
  );
}

export function removeParts(circuit: Circuit, ids: string[]): Circuit {
  const gone = (ref: string) => ids.includes(splitRef(ref)[0]);
  return {
    parts: circuit.parts.filter((part) => !ids.includes(part.id)),
    wires: circuit.wires.filter((wire) => !gone(wire.a) && !gone(wire.b)),
  };
}

export const removePart = (circuit: Circuit, id: string): Circuit => removeParts(circuit, [id]);

export const removeWire = (circuit: Circuit, id: string): Circuit => ({
  ...circuit,
  wires: circuit.wires.filter((wire) => wire.id !== id),
});

export function setParam(
  circuit: Circuit,
  id: string,
  key: string,
  value: string | number,
): Circuit {
  const parts = circuit.parts.map((part) =>
    part.id === id ? { ...part, params: { ...part.params, [key]: value } } : part,
  );
  const changed = parts.find((part) => part.id === id);
  const held = (ref: string) => {
    const [owner, terminal] = splitRef(ref);
    return owner !== id || Boolean(changed && terminalOf(changed, terminal));
  };
  return { parts, wires: circuit.wires.filter((wire) => held(wire.a) && held(wire.b)) };
}

export const setWire = (circuit: Circuit, id: string, patch: Partial<Wire>): Circuit => ({
  ...circuit,
  wires: circuit.wires.map((wire) => (wire.id === id ? { ...wire, ...patch } : wire)),
});

function setCorners(circuit: Circuit, id: string, change: (via: Corner[]) => Corner[]): Circuit {
  return {
    ...circuit,
    wires: circuit.wires.map((wire) => {
      if (wire.id !== id) return wire;
      const { via = [], ...rest } = wire;
      const next = change(via);
      return next.length > 0 ? { ...rest, via: next } : rest;
    }),
  };
}

const cornerAt = (x: number, y: number): Corner => [snap(x), snap(y)];

export const addCorner = (circuit: Circuit, id: string, index: number, x: number, y: number) =>
  setCorners(circuit, id, (via) =>
    via.length < LIMITS.corners ? via.toSpliced(index, 0, cornerAt(x, y)) : via,
  );

export function moveCorner(circuit: Circuit, id: string, index: number, x: number, y: number) {
  const now = circuit.wires.find((wire) => wire.id === id)?.via?.[index];
  const next = cornerAt(x, y);
  if (!now || (now[0] === next[0] && now[1] === next[1])) return circuit;
  return setCorners(circuit, id, (via) => via.with(index, next));
}

export const removeCorner = (circuit: Circuit, id: string, index: number): Circuit =>
  setCorners(circuit, id, (via) => via.toSpliced(index, 1));

export const straighten = (circuit: Circuit, id: string): Circuit =>
  setCorners(circuit, id, () => []);

export type ConnectProblem = 'same' | 'double' | 'full';

export function connect(
  circuit: Circuit,
  a: string,
  b: string,
  color: WireColor,
  mm2: number,
): { circuit: Circuit; id: string } | { problem: ConnectProblem } {
  if (a === b) return { problem: 'same' };
  if (circuit.wires.length >= LIMITS.wires) return { problem: 'full' };
  if (
    circuit.wires.some((wire) => (wire.a === a && wire.b === b) || (wire.a === b && wire.b === a))
  )
    return { problem: 'double' };
  const last = circuit.wires.reduce((max, wire) => Math.max(max, Number(wire.id.slice(1)) || 0), 0);
  const id = `w${last + 1}`;
  return { circuit: { ...circuit, wires: [...circuit.wires, { id, a, b, color, mm2 }] }, id };
}

const SECOND_PHASE = /\.(L2|i2|o2|V|V1|U2)$/;
const THIRD_PHASE = /\.(L3|i3|o3|W|W1|V2)$/;

export function autoColour(circuit: Circuit, a: string, b: string): WireColor {
  const ends = [a, b].map((ref) => {
    const [id, terminal] = splitRef(ref);
    const part = circuit.parts.find((item) => item.id === id);
    return { ref, part, role: part && terminalOf(part, terminal)?.role };
  });
  const roles = ends.map((end) => end.role);
  if (roles.includes('earth')) return 'gy';
  if (roles.includes('neutral')) return 'blue';
  if (roles.includes('minus')) return 'black';
  if (roles.includes('plus')) return 'red';
  for (const { part } of ends) {
    if (part?.type !== 'joint') continue;
    const there = circuit.wires.find(
      (wire) => splitRef(wire.a)[0] === part.id || splitRef(wire.b)[0] === part.id,
    );
    if (there) return there.color;
  }
  if (roles.every((role) => role === 'line')) {
    const refs = [a, b];
    const contactorPole = (ref: string, terminals: string[]) =>
      circuit.parts.find((part) => part.id === splitRef(ref)[0])?.type === 'contactor' &&
      terminals.includes(splitRef(ref)[1]);
    if (refs.some((ref) => SECOND_PHASE.test(ref) || contactorPole(ref, ['3', '4'])))
      return 'black';
    if (refs.some((ref) => THIRD_PHASE.test(ref) || contactorPole(ref, ['5', '6']))) return 'grey';
    return 'brown';
  }
  const second = ends.every(
    ({ ref, part }) =>
      (['switchTwoWay', 'switch2'].includes(part?.type ?? '') && ref.endsWith('.2')) ||
      (part?.type === 'chandelier' && ref.endsWith('.L2')) ||
      (part?.type === 'switchInter' && /\.[24]$/.test(ref)),
  );
  const feeds =
    roles.includes('line') &&
    ends.some(({ part }) =>
      [
        'supply1',
        'supply3',
        'mcb',
        'mcb3',
        'motorSwitch',
        'fuse',
        'rcd2',
        'isolator',
        'meter',
      ].includes(part?.type ?? ''),
    );
  if (second) return 'grey';
  return feeds ? 'brown' : 'black';
}
