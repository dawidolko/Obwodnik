/*
 * Pure changes to a circuit: adding, moving, joining, removing. Each returns
 * a new circuit, so the bench can keep a simple list for undo and redo.
 */
import { CATALOG, specOf, defaultParams, splitRef, terminalOf } from './sim/catalog.ts';
import type { Circuit, Part, PartType, Wire, WireColor } from './sim/types.ts';

export const GRID = 10;
export const LIMITS = { parts: 80, wires: 240, reach: 6000 };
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

/* Snaps to the grid, and a rail device to the nearest rail beside it. */
export function snapped(circuit: Circuit, type: PartType, x: number, y: number, self = '') {
  const at = { x: snap(x), y: snap(y) };
  if (!CATALOG[type].din) return at;
  const { w } = CATALOG[type];
  const rail = circuit.parts.find(
    (part) =>
      part.type === 'rail' &&
      part.id !== self &&
      Math.abs(part.y - y) < RAIL_CATCH &&
      x + w > part.x &&
      x < part.x + CATALOG.rail.w,
  );
  return rail ? { x: at.x, y: rail.y } : at;
}

const overlaps = (circuit: Circuit, type: PartType, x: number, y: number) => {
  const { w, h } = CATALOG[type];
  return circuit.parts.some((part) => {
    if ((part.type === 'rail') !== (type === 'rail')) return false;
    const spec = specOf(part);
    return (
      x < part.x + spec.w + 30 &&
      x + w + 30 > part.x &&
      y < part.y + spec.h + 40 &&
      y + h + 40 > part.y
    );
  });
};

/* The free place nearest to the wanted point, searched in growing rings. */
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
  const part: Part = {
    id,
    type,
    ...snapped(circuit, type, at.x, at.y),
    params: defaultParams(type),
  };
  return { circuit: { ...circuit, parts: [...circuit.parts, part] }, id };
}

export function movePart(circuit: Circuit, id: string, x: number, y: number): Circuit {
  const part = circuit.parts.find((item) => item.id === id);
  if (!part) return circuit;
  const at = snapped(circuit, part.type, x, y, id);
  if (at.x === part.x && at.y === part.y) return circuit;
  const dx = at.x - part.x;
  const dy = at.y - part.y;
  const riders = part.type === 'rail' ? onRail(circuit, part) : [];
  return {
    ...circuit,
    parts: circuit.parts.map((item) =>
      item.id === id
        ? { ...item, ...at }
        : riders.includes(item.id)
          ? { ...item, x: item.x + dx, y: item.y + dy }
          : item,
    ),
  };
}

/* Devices clipped to a rail travel with it. */
function onRail(circuit: Circuit, rail: Part): string[] {
  return circuit.parts
    .filter(
      (part) =>
        specOf(part).din &&
        part.y === rail.y &&
        part.x + specOf(part).w > rail.x &&
        part.x < rail.x + CATALOG.rail.w,
    )
    .map((part) => part.id);
}

export function removePart(circuit: Circuit, id: string): Circuit {
  return {
    parts: circuit.parts.filter((part) => part.id !== id),
    wires: circuit.wires.filter((wire) => splitRef(wire.a)[0] !== id && splitRef(wire.b)[0] !== id),
  };
}

export const removeWire = (circuit: Circuit, id: string): Circuit => ({
  ...circuit,
  wires: circuit.wires.filter((wire) => wire.id !== id),
});

/* A smaller connector loses its last ways, and the wires in them go too. */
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

const SECOND_PHASE = /\.(L2|i2|o2|V)$/;
const THIRD_PHASE = /\.(L3|i3|o3|W)$/;

/*
 * The colour a wire most likely needs: by the job of its two ends, or, at a
 * connector, the colour already arriving there.
 */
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
      ['supply1', 'supply3', 'mcb', 'fuse', 'rcd2', 'isolator', 'meter'].includes(part?.type ?? ''),
    );
  if (second) return 'grey';
  return feeds ? 'brown' : 'black';
}
