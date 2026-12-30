/*
 * What the visitor's browser remembers: the circuit on the bench, named
 * circuits, the wiring of each task and which tasks are done. Everything read
 * back is validated like a link, and a browser that refuses storage only
 * loses the memory, not the bench.
 * CARDS: When each question of the question bank comes back.
 * Backup: Everything the site remembers in one file, to carry to another browser.
 * STEPS: The steps of the course whose question was answered.
 * STARS: The best number of stars of each task. A task done before stars existed counts as one.
 */
import { pack, unpack } from './share.ts';
import { answered, type Cards, cardsFrom, dayOf } from './repeat.ts';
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

const STARS = 'obwodnik:stars';
export function readStars(): Record<string, number> {
  const kept = read(STARS);
  const stars: Record<string, number> = Object.fromEntries(readDone().map((id) => [id, 1]));
  if (kept && typeof kept === 'object')
    for (const [id, value] of Object.entries(kept))
      if (typeof value === 'number' && value >= 1 && value <= 3) stars[id] = Math.floor(value);
  return stars;
}
export function writeStars(id: string, stars: number) {
  const all = readStars();
  write(STARS, { ...all, [id]: Math.max(stars, all[id] ?? 0) });
  writeDone([...readDone(), id]);
}
export function clearStars() {
  write(STARS, {});
  write(DONE, []);
}

const STEPS = 'obwodnik:course';
export function readSteps(): Set<string> {
  const list = read(STEPS);
  return new Set(Array.isArray(list) ? list.filter((item) => typeof item === 'string') : []);
}
export function writeStep(id: string) {
  write(STEPS, [...readSteps().add(id)]);
  if (!readCards()[id]) writeCard(id, true);
  dispatchEvent(new CustomEvent('obwodnik:step', { detail: id }));
}

const CARDS = 'obwodnik:cards';
export const readCards = (): Cards => cardsFrom(read(CARDS));
export function writeCard(id: string, right: boolean) {
  const cards = readCards();
  write(CARDS, { ...cards, [id]: answered(cards[id], right, dayOf(new Date())) });
}

const PREFIX = 'obwodnik:';
const APART = ['obwodnik:theme'];
export interface Backup {
  app: 'obwodnik';
  day: string;
  data: Record<string, string>;
}
const keys = () =>
  Object.keys(localStorage).filter((key) => key.startsWith(PREFIX) && !APART.includes(key));

export function backup(): Backup {
  const data = Object.fromEntries(keys().map((key) => [key, localStorage.getItem(key)!]));
  return { app: 'obwodnik', day: new Date().toISOString().slice(0, 10), data };
}

export function parseBackup(text: string): Backup | null {
  try {
    const file = JSON.parse(text) as Partial<Backup> | null;
    if (file?.app !== 'obwodnik' || !file.data || typeof file.data !== 'object') return null;
    const data = Object.fromEntries(
      Object.entries(file.data).filter(
        ([key, value]) =>
          key.startsWith(PREFIX) && !APART.includes(key) && typeof value === 'string',
      ),
    );
    return { app: 'obwodnik', day: String(file.day ?? '').slice(0, 10), data };
  } catch {
    return null;
  }
}

export function restore({ data }: Backup): boolean {
  const before = backup().data;
  const put = (all: Record<string, string>) => {
    keys().forEach((key) => localStorage.removeItem(key));
    Object.entries(all).forEach(([key, value]) => localStorage.setItem(key, value));
  };
  try {
    put(data);
    return true;
  } catch {
    put(before);
    return false;
  }
}
