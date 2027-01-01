/*
 * A circuit as a short piece of text for links and storage. Reading is
 * strict: anything from a link is checked against the catalogue, so a made-up
 * link can only ever give a valid circuit or nothing.
 * ORDER: A part travels as its place in this list, so the order never changes: new parts go to the end. Links
 * made before the connectors became one part name the three-way and the five-way one apart, and still open.
 * Packed: A turned part carries one number more and a wire with hand-set corners a flat list of them, one with
 * a length of its own a plain number. All
 * come last and only when needed, so a circuit without them packs as it always did and older links stay valid.
 * readLimited: Stops reading once the text grows past the limit, so a crafted link cannot fill memory.
 */
import { GRID, LIMITS } from './edit.ts';
import { poseOf, withPose } from './pose.ts';
import { CATALOG, specOf, WIRE_LENGTHS, WIRE_SIZES } from './sim/catalog.ts';
import type { Circuit, Params, Part, PartType, Wire, WireColor } from './sim/types.ts';

const COLOURS: WireColor[] = ['brown', 'black', 'grey', 'blue', 'gy', 'red'];
const ORDER = [
  'supply1 supply3 isolator mcb mcb3 fuse rcd2 rcd4 busN busPE rail joint3 joint5 switch1 switch2',
  'switchTwoWay switchInter push dimmer motion socket lamp chandelier heater motor relay stairTimer',
  'contactor bellTransformer bell battery resistor led button buzzer joint meter spd phaseLamps',
  'stepRelay motor6 motorSwitch',
]
  .join(' ')
  .split(' ');
const FORMER: Record<string, Params> = { joint3: { ways: 3 }, joint5: { ways: 5 } };
export const isShareable = (type: PartType) => ORDER.includes(type);
const ID = /^[A-Z]{1,3}\d{1,3}$/;
const MAX_TEXT = 20_000;
const MAX_JSON = 120_000;

type Packed = {
  v: 1;
  p: [string, number, number, number, Params?, number?][];
  w: [string, string, number, number, ...(number[] | number)[]][];
};

export function pack(circuit: Circuit): Packed {
  return {
    v: 1,
    p: circuit.parts.map((part) => {
      const changed = Object.fromEntries(
        Object.entries(part.params).filter(
          ([key, value]) => CATALOG[part.type].params[key]?.default !== value,
        ),
      );
      const row: Packed['p'][number] = [part.id, ORDER.indexOf(part.type), part.x, part.y];
      const pose = poseOf(part);
      if (Object.keys(changed).length > 0 || pose > 0) row.push(changed);
      if (pose > 0) row.push(pose);
      return row;
    }),
    w: circuit.wires.map((wire) => {
      const row: Packed['w'][number] = [wire.a, wire.b, COLOURS.indexOf(wire.color), wire.mm2];
      if (wire.via?.length) row.push(wire.via.flat());
      if (wire.m) row.push(wire.m);
      return row;
    }),
  };
}

const isWhole = (value: unknown): value is number =>
  Number.isInteger(value) && Math.abs(value as number) <= LIMITS.reach;

const isPose = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) > 0 && (value as number) < 8;

function readCorners(value: unknown): Wire['via'] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length % 2 !== 0) return null;
  if (value.length > LIMITS.corners * 2) return null;
  if (!value.every((item) => isWhole(item) && item % GRID === 0)) return null;
  return Array.from({ length: value.length / 2 }, (_, i) => [value[i * 2], value[i * 2 + 1]]);
}

export function unpack(data: unknown): Circuit | null {
  if (typeof data !== 'object' || data === null) return null;
  const { v, p, w } = data as Partial<Packed>;
  if (v !== 1 || !Array.isArray(p) || !Array.isArray(w)) return null;
  if (p.length > LIMITS.parts || w.length > LIMITS.wires) return null;
  const parts: Part[] = [];
  const refs = new Set<string>();
  const ids = new Set<string>();
  for (const row of p) {
    if (!Array.isArray(row)) return null;
    const [id, typeIndex, x, y, sent, pose] = row;
    const name = ORDER[typeIndex as number];
    const former = name && FORMER[name];
    const type = (former ? 'joint' : name) as PartType | undefined;
    const given: unknown = former ?? sent;
    if (typeof id !== 'string' || !ID.test(id) || ids.has(id) || !type) return null;
    if (!isWhole(x) || !isWhole(y)) return null;
    if (pose !== undefined && !isPose(pose)) return null;
    const params: Params = {};
    for (const [key, spec] of Object.entries(CATALOG[type].params)) {
      const value =
        given && typeof given === 'object' && Object.hasOwn(given, key)
          ? (given as Params)[key]
          : spec.default;
      if (value === undefined || !spec.options.includes(value)) return null;
      params[key] = value;
    }
    ids.add(id);
    parts.push(withPose({ id, type, x, y, params }, pose ?? 0));
    for (const terminal of specOf({ type, params }).terminals) refs.add(`${id}.${terminal.id}`);
  }
  const wires: Wire[] = [];
  for (const row of w) {
    if (!Array.isArray(row)) return null;
    const [a, b, colour, mm2, ...more] = row;
    const corners = Array.isArray(more[0]) ? more.shift() : undefined;
    const m: unknown = more.shift();
    const color = COLOURS[colour as number];
    if (typeof a !== 'string' || typeof b !== 'string' || a === b) return null;
    if (!refs.has(a) || !refs.has(b) || !color || !WIRE_SIZES.includes(mm2 as number)) return null;
    const via = corners === undefined ? undefined : readCorners(corners);
    if (via === null || more.length > 0) return null;
    if (m !== undefined && !WIRE_LENGTHS.includes(m as number)) return null;
    wires.push({
      id: `w${wires.length + 1}`,
      a,
      b,
      color,
      mm2,
      ...(m ? { m: m as number } : {}),
      ...(via ? { via } : {}),
    });
  }
  return { parts, wires };
}

const toBase64Url = (bytes: Uint8Array): string => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};

const fromBase64Url = (value: string): Uint8Array<ArrayBuffer> => {
  const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/'));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

export async function encodeText(text: string): Promise<string> {
  const squeezed = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return toBase64Url(new Uint8Array(await new Response(squeezed).arrayBuffer()));
}
export const encodeCircuit = (circuit: Circuit): Promise<string> =>
  encodeText(JSON.stringify(pack(circuit)));

async function readLimited(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let out = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out + decoder.decode();
    out += decoder.decode(value, { stream: true });
    if (out.length > MAX_JSON) {
      await reader.cancel();
      throw new Error('too long');
    }
  }
}

export async function decodeText(value: string): Promise<string | null> {
  if (value.length > MAX_TEXT || !/^[\w-]+$/.test(value)) return null;
  try {
    const opened = new Blob([fromBase64Url(value)])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'));
    return await readLimited(opened);
  } catch {
    return null;
  }
}

export async function decodeCircuit(value: string): Promise<Circuit | null> {
  try {
    return unpack(JSON.parse((await decodeText(value)) ?? 'null'));
  } catch {
    return null;
  }
}
