/*
 * Tasks that are not wired on the board: choose, order, read a diagram, find
 * the fault with a tester, judge a measurement. Each text is a pair, Polish
 * and English, so neither language can be forgotten.
 * Choice: One question. The first option of the data is the right one; the page mixes them.
 * Bench: A circuit of a wiring task with a hidden fault and a meter to find it.
 */
import type { Dial, HiddenFault } from '../meter.ts';

export type Both = readonly [pl: string, en: string];

export interface Option {
  text: Both;
  say: Both;
}
export interface Choice {
  ask: Both;
  options: [right: Option, ...wrong: Option[]];
}
export interface Order {
  ask: Both;
  steps: Option[];
}
export interface Bench {
  lesson: string;
  on: string[];
  dials: Dial[];
  fault: HiddenFault;
}

export type DrillKind = 'choose' | 'order' | 'read' | 'find' | 'measure';

export interface Drill {
  id: string;
  path: PathId;
  kind: DrillKind;
  level: 1 | 2 | 3;
  minutes: number;
  title: Both;
  goal: Both;
  scene: Both;
  hints: [Both, Both, Both];
  why: Both;
  site: Both;
  links: string[];
  choices?: Choice[];
  order?: Order;
  bench?: Bench;
  show?: { lesson: string; view: 'schematic' | 'picture' };
}

export const PATHS = [
  'start',
  'light',
  'sockets',
  'board1',
  'board3',
  'control',
  'home',
  'safety',
  'faults',
  'measure',
  'exam',
] as const;
export type PathId = (typeof PATHS)[number];

export const option = (pl: string, en: string, sayPl: string, sayEn: string): Option => ({
  text: [pl, en],
  say: [sayPl, sayEn],
});
