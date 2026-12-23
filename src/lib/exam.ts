/*
 * The practice sheets for the practical exam. A sheet is a wired task without
 * help: the visitor builds it, fills in an assessment card about the own work
 * and gets points for each result. The card is judged against the circuit
 * that was really built, so an honest "no" earns its point.
 */
import type { Both } from './drills/types.ts';
import { type Check, type Lesson, lessonById } from './lessons.ts';
import { act, type Action, type Circuit, initialState, simulate } from './sim/index.ts';
import { buildNets, supplyTerminals } from './sim/nets.ts';

export interface CardRow {
  id: string;
  ask: Both;
  truth: (circuit: Circuit) => boolean;
}
export interface Sheet {
  id: string;
  lesson: string;
  minutes: number;
  card: CardRow[];
}

/* The checks that count as safety, the rest are the wiring. */
export const SAFE = ['earthed', 'clean'];
export const POINTS = { wires: 40, safe: 20, paper: 30, course: 10 } as const;

const play = (circuit: Circuit, actions: Action[] = []) => {
  let result = simulate(circuit, initialState(circuit));
  for (const action of actions) result = act(circuit, result.state, action);
  return result;
};
const toggle = (part: string): Action => ({ kind: 'toggle', part });
const tap = (part: string): Action[] => [
  { kind: 'press', part, down: true },
  { kind: 'press', part, down: false },
];

const passes = (lesson: string, ids: string[]) => (circuit: Circuit) =>
  lessonById(lesson)!
    .checks.filter((item) => ids.includes(item.id))
    .every((item) => item.run(circuit));

const row = (id: string, pl: string, en: string, truth: CardRow['truth']): CardRow => ({
  id,
  ask: [pl, en],
  truth,
});
const testButton = (rcd: string) =>
  row(
    'test',
    `Czy po naciśnięciu TEST wyłącza ${rcd}?`,
    `Does ${rcd} trip when TEST is pressed?`,
    (c) => Boolean(play(c, [{ kind: 'test', part: rcd }]).state.parts[rcd]?.tripped),
  );
const noShort = (positions: Action[][]) =>
  row(
    'short',
    'Czy układ załącza się bez zwarcia?',
    'Does the circuit switch on without a short?',
    (c) =>
      c.wires.length > 0 &&
      positions.every((actions) =>
        Object.values(play(c, actions).state.parts).every(
          (part) => !['short', 'overload'].includes(String(part.tripped ?? '')),
        ),
      ),
  );
const volts = (load: string) =>
  row(
    'volts',
    `Czy między L i N na ${load} jest około 230 V?`,
    `Is there about 230 V between L and N at ${load}?`,
    (c) => (play(c).solution.readings[load]?.voltage ?? 0) > 207,
  );
const earth = (load: string) =>
  row(
    `pe${load}`,
    `Czy PE ma ciągłość od zasilania do ${load}?`,
    `Is PE continuous from the supply to ${load}?`,
    (c) => buildNets(c).has(`${load}.PE`, supplyTerminals(c).earths),
  );
const works = (lesson: string, ids: string[]) =>
  row(
    'works',
    'Czy sterowanie działa zgodnie z dokumentacją?',
    'Does the control work as the documentation says?',
    passes(lesson, ids),
  );
const fit = (lesson: string) =>
  row('fit', 'Czy instalacja nadaje się do użytku?', 'Is the installation fit for use?', (c) =>
    lessonById(lesson)!.checks.every((item) => item.run(c)),
  );

export const SHEETS: Sheet[] = [
  {
    id: 'stairs',
    lesson: 'examStairs',
    minutes: 40,
    card: [
      noShort([[], [toggle('S1')], [toggle('S2')]]),
      testButton('F1'),
      volts('XS1'),
      earth('E1'),
      earth('XS1'),
      works('examStairs', ['everyFlip']),
      fit('examStairs'),
    ],
  },
  {
    id: 'timer',
    lesson: 'examTimer',
    minutes: 50,
    card: [
      noShort([[], tap('S1'), tap('S2')]),
      testButton('F1'),
      volts('XS1'),
      earth('E1'),
      earth('XS1'),
      works('examTimer', ['eitherButton', 'goesOutLater']),
      fit('examTimer'),
    ],
  },
  {
    id: 'motor',
    lesson: 'examMotor',
    minutes: 60,
    card: [
      noShort([[], [toggle('S0'), ...tap('S1')]]),
      earth('M1'),
      earth('H1'),
      works('examMotor', ['holds', 'stops', 'signalRuns']),
      row(
        'own',
        'Czy F3 odcina samą lampkę, a silnik pracuje dalej?',
        'Does F3 cut the lamp only, with the motor still running?',
        passes('examMotor', ['signalOwn']),
      ),
      fit('examMotor'),
    ],
  },
];

export const sheetLesson = (sheet: Sheet): Lesson => lessonById(sheet.lesson)!;

export interface Course {
  /* Working with the clock off never counts as late. */
  late: boolean;
  shorts: number;
}
export interface Result {
  wires: number;
  safe: number;
  paper: number;
  course: number;
  total: number;
  failed: Check[];
  wrong: { row: CardRow; truth: boolean }[];
}

export function score(
  sheet: Sheet,
  circuit: Circuit,
  answers: Record<string, boolean>,
  course: Course,
): Result {
  const { checks } = sheetLesson(sheet);
  const failed = checks.filter((item) => !item.run(circuit));
  const part = (safe: boolean, points: number) => {
    const list = checks.filter((item) => SAFE.includes(item.id) === safe);
    const good = list.filter((item) => !failed.includes(item)).length;
    return { good, points: Math.round((points * good) / list.length) };
  };
  const wires = part(false, POINTS.wires);
  const safe = part(true, POINTS.safe).points;
  const wrong = sheet.card.flatMap((item) => {
    const truth = item.truth(circuit);
    return answers[item.id] === truth ? [] : [{ row: item, truth }];
  });
  const paper = Math.round((POINTS.paper * (sheet.card.length - wrong.length)) / sheet.card.length);
  /* Half for the time, half for no shorts, and only when something was built. */
  const half = POINTS.course / 2;
  const steady = wires.good === 0 ? 0 : (course.late ? 0 : half) + (course.shorts > 0 ? 0 : half);
  return {
    wires: wires.points,
    safe,
    paper,
    course: steady,
    total: wires.points + safe + paper + steady,
    failed,
    wrong,
  };
}
