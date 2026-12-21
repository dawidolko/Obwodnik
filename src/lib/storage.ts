/*
 * What the visitor's browser remembers: the circuit on the bench, named
 * circuits, the wiring of each task and which tasks are done. Everything read
 * back is validated like a link, and a browser that refuses storage only
 * loses the memory, not the bench.
 */
import { pack, unpack } from './share.ts';
import type { Circuit } from './sim/types.ts';

const BENCH = 'obwodnik:bench';
const SAVED = 'obwodnik:saved';
const DONE = 'obwodnik:done';
const work = (id: string) => `obwodnik:task:${id}`;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const readBench = (): Circuit | null => unpack(read(BENCH));
export const writeBench = (circuit: Circuit) => write(BENCH, pack(circuit));

export const readWork = (id: string): Circuit | null => unpack(read(work(id)));
export const writeWork = (id: string, circuit: Circuit) => write(work(id), pack(circuit));

export interface Saved {
  name: string;
  circuit: Circuit;
}

export function readSaved(): Saved[] {
  const list = read(SAVED);
  if (!Array.isArray(list)) return [];
  return list.flatMap((item: { name?: unknown; data?: unknown } | null) => {
    const circuit = unpack(item?.data);
    return circuit && typeof item?.name === 'string'
      ? [{ name: item.name.slice(0, 60), circuit }]
      : [];
  });
}

export const writeSaved = (list: Saved[]) =>
  write(
    SAVED,
    list.map(({ name, circuit }) => ({ name, data: pack(circuit) })),
  );

export function readDone(): string[] {
  const list = read(DONE);
  return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
}

export const writeDone = (ids: string[]) => write(DONE, [...new Set(ids)]);
