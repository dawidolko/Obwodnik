/*
 * Keeps a project on the device and sends it in a link after `#p=`. Whatever
 * comes back from storage, a file or a link is checked field by field; anything
 * unknown or too large throws the whole of it away.
 */
import { POINT_TYPES, type Project, ROOM_KINDS } from './types.ts';

const KEY = 'obwodnik:project';
const ID = /^[a-z]{1,2}\d{1,4}$/;
const num = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const text = (value: unknown): value is string => typeof value === 'string' && value.length <= 60;
const list = (value: unknown, max: number): value is Record<string, unknown>[] =>
  Array.isArray(value) &&
  value.length <= max &&
  value.every((item) => item && typeof item === 'object');
const spot = (o: Record<string, unknown>) => num(o.x, -5000, 9000) && num(o.y, -5000, 9000);

export function readProject(data: unknown): Project | null {
  const p = data as Partial<Record<keyof Project, unknown>> | null;
  if (!p || typeof p !== 'object') return null;
  const { rooms, openings, points, lines } = p;
  const good =
    text(p.name) &&
    (p.phases === 1 || p.phases === 3) &&
    num(p.main, 6, 100) &&
    list(rooms, 40) &&
    rooms.length > 0 &&
    list(openings, 80) &&
    list(points, 300) &&
    list(lines, 60) &&
    rooms.every(
      (r) =>
        ID.test(String(r.id)) &&
        ROOM_KINDS.includes(r.kind as 'hall') &&
        text(r.name) &&
        spot(r) &&
        num(r.w, 60, 3000) &&
        num(r.h, 60, 3000),
    ) &&
    openings.every(
      (o) =>
        ID.test(String(o.id)) &&
        (o.kind === 'door' || o.kind === 'window') &&
        spot(o) &&
        num(o.w, 30, 600) &&
        typeof o.upright === 'boolean',
    ) &&
    points.every(
      (o) =>
        ID.test(String(o.id)) &&
        POINT_TYPES.includes(o.type as 'socket') &&
        spot(o) &&
        num(o.z, 0, 400) &&
        num(o.turn, 0, 270) &&
        (o.circuit === undefined || ID.test(String(o.circuit))),
    ) &&
    lines.every(
      (l) =>
        ID.test(String(l.id)) &&
        ['light', 'sockets', 'kitchen', 'bathroom', 'hob', 'appliance'].includes(String(l.kind)) &&
        text(l.name) &&
        (l.curve === 'B' || l.curve === 'C') &&
        num(l.rating, 6, 63) &&
        num(l.mm2, 1, 16) &&
        ['L1', 'L2', 'L3', 'all'].includes(String(l.phase)) &&
        num(l.rcd, 0, 20),
    );
  return good ? (p as unknown as Project) : null;
}

export function loadProject(): Project | null {
  try {
    return readProject(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return null;
  }
}
export function saveProject(project: Project) {
  try {
    localStorage.setItem(KEY, JSON.stringify(project));
  } catch {
    /* A browser without storage only forgets the project. */
  }
}

async function through(
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
) {
  return new Uint8Array(
    await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer(),
  );
}
export async function toLink(project: Project): Promise<string> {
  const bytes = await through(
    new TextEncoder().encode(JSON.stringify(project)),
    new CompressionStream('deflate-raw'),
  );
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
export async function fromLink(code: string): Promise<Project | null> {
  try {
    if (code.length > 30000) return null;
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (letter) =>
      letter.charCodeAt(0),
    );
    const out = await through(bytes, new DecompressionStream('deflate-raw'));
    return out.length > 400000 ? null : readProject(JSON.parse(new TextDecoder().decode(out)));
  } catch {
    return null;
  }
}
