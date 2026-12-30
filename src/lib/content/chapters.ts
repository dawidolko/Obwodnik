/*
 * What a chapter shows beside its words, the same in both languages: a
 * photograph for a section, named by the id of its heading, and three
 * questions of the course for the end. `rowsOf` cuts a text into sections and
 * a section into rows: words with their pictures beside them, or one block
 * that needs the whole width.
 * earthing: Four panels, too tall for the narrow column.
 * term: A list whose every item opens with a bold word is a list of terms.
 */
import { MODULES, stepKey } from './course/index.ts';
import type { Step } from './course/types.ts';
import { type Photo, SHOTS } from './photos.ts';
import type { Block } from './types.ts';

type Shot = keyof typeof SHOTS;

export const BESIDE: Record<string, Record<string, Shot>> = {
  basics: {
    circuit: 'battery9',
    ohm: 'resistor330',
    power: 'heaterOil',
    phases: 'motor',
    parallel: 'lamp3',
  },
  conductors: { smallest: 'terminalBlock', routes: 'boxGerman', joining: 'clampKinds' },
  protection: {
    mcb: 'mcbBimetal',
    fuse: 'fuseLinks',
    rcd: 'rcdEti',
    earth: 'barsPe',
    surge: 'surge',
  },
  'surge-protection': { source: 'houseConnection', place: 'railBoard', backup: 'fuseLinks' },
  'energy-meter': { place: 'meterFloor', premeter: 'houseConnection', read: 'meterModern' },
  'consumer-unit': {
    circuits: 'railBoard',
    selectivity: 'mcbHager',
    modules: 'railEmpty',
    tripped: 'rcdEaton',
  },
  'phase-lamps': { limits: 'multimeter' },
  rooms: { hall: 'bellPush', kitchen: 'powerStrip', living: 'lamp6', child: 'socketSchuko' },
  accessories: { box: 'switchMulti', steps: 'socketSchuko', surface: 'damp' },
  'underground-cables': { cable: 'cableColours' },
  measurements: { before: 'multimeter', who: 'controlCabinet', when: 'meterCupboard' },
  faults: { now: 'meterBurnt', dont: 'plugOpen' },
  tools: { voltage: 'controlCabinet', meters: 'clampMeter', wire: 'stripper', learning: 'leds3' },
};

export const besideOf = (chapter: string, heading: string | undefined): Photo | undefined => {
  const shot = heading ? BESIDE[chapter]?.[heading] : undefined;
  return shot && SHOTS[shot];
};
export const besideAll = (chapter: string): string[] => Object.values(BESIDE[chapter] ?? {});

const ASKS: Record<string, [string, string, string]> = {
  basics: ['current/loop', 'current/power', 'current/parallel'],
  conductors: ['wires/colours', 'wires/capacity', 'wires/joints'],
  protection: [
    'protective-devices/two-releases',
    'protective-devices/rcd',
    'protective-devices/earth',
  ],
  'surge-protection': ['protective-devices/surge', 'board-build/order', 'board-build/bars'],
  'energy-meter': ['supply/meter', 'supply/premeter', 'supply/connection'],
  'consumer-unit': ['board-build/rail', 'board-build/groups', 'board-build/after-trip'],
  'phase-lamps': ['supply/phases', 'control/missing-phase', 'supply/broken-n'],
  rooms: ['home-rooms/kitchen', 'home-rooms/zones', 'home-rooms/child'],
  accessories: ['outlets/order', 'outlets/box', 'outlets/sealed'],
  'underground-cables': ['home-rooms/garden', 'wires/drop', 'outlets/sealed'],
  measurements: ['testing/insulation', 'testing/loop', 'testing/rcd-time'],
  faults: ['fault-finding/questions', 'fault-finding/hidden', 'fault-finding/dont'],
  tools: ['safe-work/five', 'safe-work/tester', 'testing/continuity'],
};

export function asksOf(chapter: string): { key: string; step: Step }[] {
  return (ASKS[chapter] ?? []).map((key) => {
    for (const module of MODULES)
      for (const step of module.steps) if (stepKey(module, step) === key) return { key, step };
    throw new Error(`No such step: ${key}`);
  });
}

type Of<K extends string> = Extract<Block, Record<K, unknown>>;
export type Row = { said: Block[]; look: Of<'figure'>[] } | { full: Block };
export interface Section {
  title?: Of<'h'>;
  rows: Row[];
}

const WIDE = ['table', 'symbols', 'views', 'calc', 'faq', 'scene'];

export function rowsOf(blocks: Block[]): Section[] {
  const sections: Section[] = [];
  let section: Section = { rows: [] };
  const open = () => {
    const last = section.rows.at(-1);
    if (last && 'said' in last) return last;
    const row = { said: [], look: [] };
    section.rows.push(row);
    return row;
  };
  for (const block of blocks) {
    if ('h' in block) {
      if (section.title || section.rows.length) sections.push(section);
      section = { title: block, rows: [] };
    } else if (
      WIDE.some((kind) => kind in block) ||
      ('figure' in block && block.figure === 'earthing')
    )
      section.rows.push({ full: block });
    else if ('figure' in block) open().look.push(block);
    else open().said.push(block);
  }
  sections.push(section);
  return sections;
}

const TERM = /^\*\*(.+?)\*\*([:,]?)\s*(.*)$/s;

export function termsOf(items: string[]): [string, string][] | undefined {
  const pairs = items.map((item) => TERM.exec(item));
  if (!pairs.every((pair) => pair?.[3])) return undefined;
  return pairs.map((pair) => {
    const [, term, mark, rest] = pair!;
    return [term!, mark ? rest![0]!.toUpperCase() + rest!.slice(1) : rest!];
  });
}
