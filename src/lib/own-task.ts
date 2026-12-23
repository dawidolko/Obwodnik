/*
 * A task made by a visitor: their finished circuit, a goal and hints in their
 * own words, all inside a link. The wires stay out of the start. Another
 * wiring passes when every load behaves as in the author's circuit in each
 * position of the switches, buttons and breakers, so there is no single right
 * answer. A link is read as strictly as a circuit is.
 */
import type { Check, Lesson } from './lessons.ts';
import { decodeText, encodeText, pack, unpack } from './share.ts';
import {
  act,
  type Action,
  type Circuit,
  diagnose,
  initialState,
  isProtective,
  type PartType,
  simulate,
  type SimResult,
} from './sim/index.ts';

export interface OwnTask {
  goal: string;
  hints: string[];
  circuit: Circuit;
}

export const GOAL_MAX = 240;
export const HINT_MAX = 160;
export const HINTS = 3;

const TOGGLED: PartType[] = [
  'switch1',
  'switch2',
  'switchTwoWay',
  'switchInter',
  'dimmer',
  'isolator',
];
/* All positions of up to seven keys are tried; past that each key on its own. */
const KEYS = 7;

const run = (circuit: Circuit, actions: Action[]): SimResult[] => {
  let result = simulate(circuit, initialState(circuit));
  const all = [result];
  for (const action of actions) {
    result = act(circuit, result.state, action);
    all.push(result);
  }
  return all;
};

const working = (result: SimResult) =>
  Object.entries(result.solution.readings)
    .filter(([, reading]) => reading.works)
    .map(([id]) => id)
    .sort()
    .join(' ');

/* The lists of actions that show how a circuit is used. */
function plays(circuit: Circuit): Action[][] {
  const of = (types: PartType[]) => circuit.parts.filter((part) => types.includes(part.type));
  const keys: Action[] = of(TOGGLED).flatMap((part): Action[] => [
    { kind: 'toggle', part: part.id },
    ...(part.type === 'switch2' ? [{ kind: 'toggle', part: part.id, second: true } as Action] : []),
  ]);
  const combos =
    keys.length <= KEYS
      ? keys.reduce<Action[][]>((all, key) => all.concat(all.map((one) => [...one, key])), [[]])
      : [[], ...keys.map((key) => [key]), keys];
  const taps: Action[][] = [
    ...of(['push', 'button']).map((part): Action[] => [
      { kind: 'press', part: part.id, down: true },
      { kind: 'press', part: part.id, down: false },
    ]),
    ...of(['motion']).map((part): Action[] => [{ kind: 'motion', part: part.id }]),
  ];
  const pairs = taps.length <= 5 ? taps.flatMap((a) => taps.map((b) => [...a, ...b])) : taps;
  const guards = circuit.parts
    .filter((part) => isProtective(part.type) && part.type !== 'isolator')
    .flatMap((part): Action[] => [
      { kind: 'toggle', part: part.id },
      ...(part.type.startsWith('rcd') ? [{ kind: 'test', part: part.id } as Action] : []),
    ]);
  /* A breaker is opened with everything else on, where it makes a difference. */
  const most = combos.toSorted(
    (a, b) =>
      working(run(circuit, b).at(-1)!).length - working(run(circuit, a).at(-1)!).length ||
      a.length - b.length,
  )[0]!;
  return [...combos, ...pairs, ...guards.map((guard) => [...most, guard])];
}

const behaviour = (circuit: Circuit, list: Action[][]): string[][] =>
  list.map((actions) => run(circuit, actions).map(working));

const problems = (circuit: Circuit, list: Action[][]): Set<string> => {
  const found = new Set<string>();
  for (const actions of list)
    for (const result of run(circuit, actions))
      for (const item of diagnose(circuit, result))
        if (item.severity !== 'info') found.add(`${item.severity} ${item.code}`);
  return found;
};

export type Trouble = 'wires' | 'idle' | 'danger';

/* Why a circuit cannot be a task yet, or nothing when it can. */
export function trouble(circuit: Circuit): Trouble | undefined {
  if (circuit.wires.length === 0) return 'wires';
  const list = plays(circuit);
  if ([...problems(circuit, list)].some((item) => item.startsWith('danger'))) return 'danger';
  if (!behaviour(circuit, list).flat().some(Boolean)) return 'idle';
  return undefined;
}

/* The task in the shape of a lesson, so the bench needs nothing new to run it. */
export function ownLesson(task: OwnTask): Lesson {
  const list = plays(task.circuit);
  const wanted = JSON.stringify(behaviour(task.circuit, list));
  const allowed = problems(task.circuit, list);
  const checks: Check[] = [
    {
      id: 'ownWorks',
      run: (circuit) => JSON.stringify(behaviour(circuit, list)) === wanted,
    },
    {
      id: 'ownSafe',
      run: (circuit) =>
        circuit.wires.length > 0 && [...problems(circuit, list)].every((item) => allowed.has(item)),
    },
  ];
  return {
    id: 'own',
    slug: '',
    group: 'home',
    level: 1,
    minutes: 10,
    parts: task.circuit.parts,
    start: [],
    solution: task.circuit.wires,
    checks,
    mute: [],
    mm2: task.circuit.wires[0]?.mm2 ?? 1.5,
  };
}

/* One line of plain text without control characters, no longer than allowed. */
export const plain = (value: unknown, max: number): string =>
  typeof value === 'string'
    ? value
        .replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ')
        .trim()
        .slice(0, max)
    : '';

export const encodeTask = (task: OwnTask): Promise<string> =>
  encodeText(
    JSON.stringify({
      g: plain(task.goal, GOAL_MAX),
      h: task.hints.map((hint) => plain(hint, HINT_MAX)).filter(Boolean),
      c: pack(task.circuit),
    }),
  );

export async function decodeTask(code: string): Promise<OwnTask | null> {
  const text = await decodeText(code);
  if (text === null) return null;
  try {
    const { g, h, c } = JSON.parse(text) as Record<string, unknown>;
    const goal = plain(g, GOAL_MAX);
    const circuit = unpack(c);
    if (!goal || !circuit || trouble(circuit)) return null;
    const hints = (Array.isArray(h) ? h : [])
      .slice(0, HINTS)
      .map((hint) => plain(hint, HINT_MAX))
      .filter(Boolean);
    return { goal, hints, circuit };
  } catch {
    return null;
  }
}
