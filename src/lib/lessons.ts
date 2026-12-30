/*
 * The guided tasks. Each one places its parts, may start with some wiring
 * already done (sometimes wrong on purpose), and lists checks. A check runs
 * the visitor's own circuit through the simulation in the positions that
 * matter; it never compares wires with a stored answer, so any correct wiring
 * passes. The stored solution serves the "show me" button and the tests.
 *
 * Texts are in the language files under lessons.<id>.
 * everyFlipCounts: Every flip of any switch, from any position, must change the lamp.
 * thickEnough: Every wire of the loads' own circuit has the size. The walk starts at the loads and passes
 * through sockets, lamps and connectors, and stops at breakers, bars and the supply, where other circuits
 * begin.
 * settings: What the stored solution also changes in the parts, such as the links of a motor.
 * neverBoth: The two contactors stay apart in every position, also when both coils are called at once.
 * runOf: The shortest wire that ends at a load, zero while one of its three is missing.
 * direction: Which way the field of a motor turns: the order of the phases on U and V.
 */
import {
  act,
  type Action,
  advance,
  type Circuit,
  diagnose,
  initialState,
  metresOf,
  MODEL,
  type Params,
  type Part,
  type PartType,
  simulate,
  type SimState,
  splitRef,
  type Wire,
  type WireColor,
} from './sim/index.ts';
import { DROP_LIMIT } from './calc.ts';
import { type PathId, PATHS } from './drills/types.ts';
import { buildNets, everyContact, supplyTerminals, withoutResidual } from './sim/nets.ts';

export interface Check {
  id: string;
  parts?: string[];
  run: (circuit: Circuit) => boolean;
}

export type LessonGroup = PathId;

export interface Lesson {
  id: string;
  slug: string;
  group: LessonGroup;
  level: 1 | 2 | 3;
  minutes: number;
  parts: Part[];
  start: Wire[];
  solution: Wire[];
  settings?: Record<string, Params>;
  checks: Check[];
  mute: string[];
  mm2: number;
}

type PartRow = [id: string, type: PartType, x: number, y: number, params?: Params];

const place = (rows: PartRow[]): Part[] =>
  rows.map(([id, type, x, y, params = {}]) => ({ id, type, x, y, params }));

export function wires(text: string, mm2 = 1.5): Wire[] {
  return text
    .split(';')
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row, i) => {
      const [a, b, color, size] = row.split(/\s+/) as [string, string, WireColor, string?];
      return { id: `w${i + 1}`, a, b, color, mm2: Number(size ?? mm2) };
    });
}

function play(circuit: Circuit, actions: Action[] = []) {
  let result = simulate(circuit, initialState(circuit));
  for (const action of actions) result = act(circuit, result.state, action);
  return result;
}

const toggle = (part: string, second = false): Action => ({ kind: 'toggle', part, second });
const press = (part: string): Action => ({ kind: 'press', part, down: true });
const release = (part: string): Action => ({ kind: 'press', part, down: false });

const lit = (circuit: Circuit, actions: Action[], load: string) =>
  play(circuit, actions).solution.readings[load]?.works === true;

const combinations = (switches: string[]): string[][] =>
  switches.reduce<string[][]>((all, id) => all.concat(all.map((chosen) => [...chosen, id])), [[]]);

const check = (id: string, run: Check['run'], parts?: string[]): Check => ({ id, run, parts });

const follows = (id: string, control: string, load: string) =>
  check(id, (circuit) => !lit(circuit, [], load) && lit(circuit, [toggle(control)], load), [
    control,
    load,
  ]);

const alwaysOn = (id: string, loads: string[]) =>
  check(id, (circuit) => loads.every((load) => lit(circuit, [], load)), loads);

const everyFlipCounts = (id: string, switches: string[], load: string) =>
  check(
    id,
    (circuit) =>
      combinations(switches).every((chosen) => {
        const before = lit(
          circuit,
          chosen.map((item) => toggle(item)),
          load,
        );
        return switches.every((flip) => {
          const after = chosen.includes(flip)
            ? chosen.filter((item) => item !== flip)
            : [...chosen, flip];
          return (
            lit(
              circuit,
              after.map((item) => toggle(item)),
              load,
            ) !== before
          );
        });
      }),
    [...switches, load],
  );

const breakerCuts = (id: string, breaker: string, loads: string[], actions: Action[] = []) =>
  check(
    id,
    (circuit) =>
      loads.every((load) => lit(circuit, actions, load)) &&
      loads.every((load) => !lit(circuit, [...actions, toggle(breaker)], load)),
    [breaker, ...loads],
  );

const EARTH_CODES = ['missingEarth', 'earthOnNeutral', 'earthOnLine', 'liveCase'];

const earthed = (ids: string[]) =>
  check(
    'earthed',
    (circuit) => {
      const { earths } = supplyTerminals(circuit);
      const nets = buildNets(circuit);
      const found = diagnose(circuit, simulate(circuit));
      return ids.every(
        (id) =>
          nets.has(`${id}.PE`, earths) &&
          !found.some((item) => EARTH_CODES.includes(item.code) && item.parts.includes(id)),
      );
    },
    ids,
  );

const clean = (positions: Action[][] = [[]], mute: string[] = []) =>
  check(
    'clean',
    (circuit) =>
      circuit.wires.length > 0 &&
      positions.every((actions) =>
        diagnose(circuit, play(circuit, actions)).every(
          (item) => item.severity === 'info' || mute.includes(item.code),
        ),
      ),
  );

const withFault = (circuit: Circuit, id: string, fault: string): Circuit => ({
  ...circuit,
  parts: circuit.parts.map((part) =>
    part.id === id ? { ...part, params: { ...part.params, fault } } : part,
  ),
});

const leakTrips = (id: string, rcd: string, load: string) =>
  check(
    id,
    (circuit) => {
      const healthy = play(circuit);
      const faulty = play(withFault(circuit, load, 'leak'));
      return (
        healthy.solution.readings[load]?.works === true &&
        !healthy.state.parts[rcd]?.tripped &&
        faulty.state.parts[rcd]?.tripped === 'residual'
      );
    },
    [rcd, load],
  );

const thickEnough = (id: string, loads: string[], mm2: number) =>
  check(
    id,
    (circuit) => {
      const passable = new Set(
        circuit.parts
          .filter((part) => loads.includes(part.id) || part.type === 'joint')
          .map((part) => part.id),
      );
      const joints = new Set(
        circuit.parts.filter((part) => part.type === 'joint').map((part) => part.id),
      );
      const touches = (wire: Wire, point: string) =>
        [wire.a, wire.b].some(
          (end) => end === point || (joints.has(point) && splitRef(end)[0] === point),
        );
      return loads.every((load) =>
        ['L', 'N', 'PE'].every((mark) => {
          const queue = [`${load}.${mark}`];
          const seen = new Set(queue);
          let count = 0;
          for (const point of queue)
            for (const wire of circuit.wires.filter((item) => touches(item, point))) {
              count += 1;
              if (wire.mm2 < mm2) return false;
              for (const end of [wire.a, wire.b]) {
                const [owner] = splitRef(end);
                const next = joints.has(owner) ? owner : end;
                if (passable.has(owner) && !seen.has(next)) {
                  seen.add(next);
                  queue.push(next);
                }
              }
            }
          return count > 0;
        }),
      );
    },
    loads,
  );

const separateCircuits = (
  id: string,
  pairs: [breaker: string, load: string, actions: Action[]][],
) =>
  check(
    id,
    (circuit) =>
      pairs.every(([breaker, load, actions]) =>
        pairs.every(([, other, otherActions]) => {
          const set = other === load ? actions : [...otherActions, ...actions];
          const works = lit(circuit, [...set, toggle(breaker)], other);
          return other === load ? !works : works;
        }),
      ),
    pairs.flatMap(([breaker, load]) => [breaker, load]),
  );

const passesResidual = (id: string, rcd: string, loads: string[], actions: Action[] = []) =>
  check(
    id,
    (circuit) =>
      loads.every((load) => lit(circuit, actions, load)) &&
      loads.every((load) => !lit(circuit, [...actions, toggle(rcd)], load)),
    [rcd, ...loads],
  );

const later = (circuit: Circuit, state: SimState, seconds: number) =>
  advance(circuit, state, seconds);

const tap = (part: string): Action[] => [press(part), release(part)];

function direction(circuit: Circuit, actions: Action[], motor: string): number {
  const { solution } = play(circuit, actions);
  const [u, v] = ['U', 'V'].map((id) => solution.volts[`${motor}.${id}`] ?? [0, 0, 0]);
  if (!solution.readings[motor]?.works) return 0;
  return Math.sign(u![0] * v![1] - u![1] * v![0]);
}

const runOf = (circuit: Circuit, load: string): number => {
  const ends = ['L', 'N', 'PE'].map((mark) =>
    circuit.wires.filter((wire) => [wire.a, wire.b].includes(`${load}.${mark}`)),
  );
  return ends.some((list) => list.length === 0) ? 0 : Math.min(...ends.flat().map(metresOf));
};

const powerOf = (circuit: Circuit, actions: Action[], motor: string): number => {
  const reading = play(circuit, actions).solution.readings[motor];
  return reading?.works ? reading.level : 0;
};

const neverBoth = (star: string, delta: string, start: Action, change: Action) =>
  check(
    'neverBoth',
    (circuit) => {
      const alone = (result: ReturnType<typeof play>, id: string) =>
        [star, delta].every(
          (item) => (result.state.parts[item]?.energised === true) === (item === id),
        ) && !circuit.parts.some((part) => result.state.parts[part.id]?.tripped);
      const forced: Circuit = {
        ...circuit,
        wires: [...circuit.wires, ...wires('S2.1 S2.2 black').map((w) => ({ ...w, id: 'forced' }))],
      };
      return [
        { actions: [start], id: star },
        { actions: [start, change], id: delta },
      ].every(({ actions, id }) => {
        const before = play(circuit, actions);
        return alone(before, id) && alone(simulate(forced, before.state), id);
      });
    },
    [star, delta],
  );

const LESSON_ROWS: (Omit<Lesson, 'mute' | 'mm2'> & Partial<Lesson>)[] = [
  {
    id: 'led',
    slug: 'first-led',
    group: 'start',
    level: 1,
    minutes: 3,
    parts: place([
      ['G1', 'battery', 40, 230],
      ['S1', 'button', 40, 60],
      ['R1', 'resistor', 220, 170, { ohms: 470 }],
      ['D1', 'led', 400, 40],
    ]),
    start: [],
    solution: wires('G1.+ S1.1 red; S1.2 R1.1 red; R1.2 D1.+ red; D1.- G1.- black'),
    checks: [
      check('pressLights', (c) => !lit(c, [], 'D1') && lit(c, [press('S1')], 'D1'), ['S1', 'D1']),
      check(
        'resistorInLine',
        (c) => lit(c, [press('S1')], 'D1') && !play(c, [press('S1')]).state.parts.D1?.damaged,
        ['R1', 'D1'],
      ),
      check(
        'goesOut',
        (c) => lit(c, [press('S1')], 'D1') && !lit(c, [press('S1'), release('S1')], 'D1'),
        ['S1'],
      ),
    ],
  },
  {
    id: 'parallel',
    slug: 'parallel-led-and-buzzer',
    group: 'start',
    level: 1,
    minutes: 4,
    parts: place([
      ['G1', 'battery', 40, 270],
      ['S1', 'button', 40, 60],
      ['R1', 'resistor', 200, 150, { ohms: 330 }],
      ['D1', 'led', 370, 30, { colour: 'green' }],
      ['P1', 'buzzer', 380, 270],
    ]),
    start: [],
    solution: wires(
      'G1.+ S1.1 red; S1.2 R1.1 red; R1.2 D1.+ red; D1.- G1.- black; S1.2 P1.+ red; P1.- G1.- black',
    ),
    checks: [
      check('bothWork', (c) => ['D1', 'P1'].every((id) => lit(c, [press('S1')], id)), ['D1', 'P1']),
      check(
        'bothStop',
        (c) =>
          c.wires.length > 0 &&
          ['D1', 'P1'].every((id) => !lit(c, [], id)) &&
          lit(c, [press('S1')], 'P1'),
        ['S1'],
      ),
      check(
        'fullVoltage',
        (c) => (play(c, [press('S1')]).solution.readings.P1?.voltage ?? 0) > 8.5,
        ['P1'],
      ),
    ],
  },
  {
    id: 'lamp',
    slug: 'one-lamp',
    group: 'light',
    level: 1,
    minutes: 5,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 10 }],
      ['S1', 'switch1', 170, 330],
      ['E1', 'lamp', 330, 210],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.L brown; S1.1 E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      follows('switchWorks', 'S1', 'E1'),
      breakerCuts('breakerCuts', 'F1', ['E1'], [toggle('S1')]),
      earthed(['E1']),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'neutral',
    slug: 'find-the-fault-switched-neutral',
    group: 'faults',
    level: 1,
    minutes: 4,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 10 }],
      ['S1', 'switch1', 170, 330],
      ['E1', 'lamp', 330, 210],
    ]),
    start: wires(
      'X1.L F1.i1 brown; F1.o1 E1.L brown; X1.N S1.L blue; S1.1 E1.N blue; X1.PE E1.PE gy',
    ),
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.L brown; S1.1 E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      follows('switchWorks', 'S1', 'E1'),
      check(
        'lampDead',
        (c) => {
          const off = play(c).solution.volts;
          return (
            lit(c, [toggle('S1')], 'E1') &&
            ['L', 'N'].every((id) => Math.hypot(...(off[`E1.${id}`] ?? [0, 0, 0])) < 25)
          );
        },
        ['E1'],
      ),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'twoGang',
    slug: 'two-gang-switch',
    group: 'light',
    level: 1,
    minutes: 5,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 10 }],
      ['S1', 'switch2', 170, 370],
      ['E1', 'chandelier', 340, 200],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.L brown; S1.1 E1.L1 black; S1.2 E1.L2 grey; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      check(
        'eachOwn',
        (c) => {
          const level = (actions: Action[]) => play(c, actions).solution.readings.E1?.level ?? 0;
          const one = level([toggle('S1')]);
          const two = level([toggle('S1', true)]);
          return level([]) === 0 && one !== two && [1, 2].includes(one) && [1, 2].includes(two);
        },
        ['S1', 'E1'],
      ),
      check(
        'together',
        (c) => play(c, [toggle('S1'), toggle('S1', true)]).solution.readings.E1?.level === 3,
        ['E1'],
      ),
      earthed(['E1']),
      clean([[], [toggle('S1')], [toggle('S1', true)]]),
    ],
  },
  {
    id: 'twoLamps',
    slug: 'two-lamps-in-parallel',
    group: 'light',
    level: 2,
    minutes: 7,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 200, { curve: 'B', rating: 10 }],
      ['S1', 'switch1', 40, 400],
      ['Z1', 'joint', 250, 60],
      ['Z2', 'joint', 410, 60],
      ['Z3', 'joint', 570, 60],
      ['E1', 'lamp', 270, 290],
      ['E2', 'lamp', 490, 290],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.L brown; S1.1 Z1.1 black; Z1.2 E1.L black; Z1.3 E2.L black; X1.N Z2.1 blue; Z2.2 E1.N blue; Z2.3 E2.N blue; X1.PE Z3.1 gy; Z3.2 E1.PE gy; Z3.3 E2.PE gy',
    ),
    checks: [
      check(
        'bothLight',
        (c) => ['E1', 'E2'].every((id) => !lit(c, [], id) && lit(c, [toggle('S1')], id)),
        ['E1', 'E2'],
      ),
      check(
        'fullBrightness',
        (c) =>
          ['E1', 'E2'].every(
            (id) => (play(c, [toggle('S1')]).solution.readings[id]?.voltage ?? 0) > 215,
          ),
        ['E1', 'E2'],
      ),
      earthed(['E1', 'E2']),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'twoWay',
    slug: 'two-way-switching',
    group: 'light',
    level: 2,
    minutes: 8,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 200, { curve: 'B', rating: 10 }],
      ['S1', 'switchTwoWay', 40, 400],
      ['S2', 'switchTwoWay', 260, 400],
      ['E1', 'lamp', 350, 180],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.P brown; S1.1 S2.1 black; S1.2 S2.2 grey; S2.P E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      everyFlipCounts('everyFlip', ['S1', 'S2'], 'E1'),
      earthed(['E1']),
      clean([[], [toggle('S1')], [toggle('S2')], [toggle('S1'), toggle('S2')]]),
    ],
  },
  {
    id: 'intermediate',
    slug: 'intermediate-switch',
    group: 'light',
    level: 3,
    minutes: 10,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 190, { curve: 'B', rating: 10 }],
      ['S1', 'switchTwoWay', 40, 400],
      ['S2', 'switchInter', 220, 400],
      ['S3', 'switchTwoWay', 440, 400],
      ['E1', 'lamp', 400, 170],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.P brown; S1.1 S2.1 black; S1.2 S2.2 grey; S2.3 S3.1 black; S2.4 S3.2 grey; S3.P E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      everyFlipCounts('everyFlip', ['S1', 'S2', 'S3'], 'E1'),
      earthed(['E1']),
      clean([[], [toggle('S1')], [toggle('S2')], [toggle('S3')]]),
    ],
  },
  {
    id: 'dimmer',
    slug: 'dimmer',
    group: 'light',
    level: 1,
    minutes: 4,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 10 }],
      ['S1', 'dimmer', 170, 330, { level: 50 }],
      ['E1', 'lamp', 330, 210],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.L brown; S1.1 E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      check(
        'dims',
        (c) => {
          const at = (level: number) => {
            const set = {
              ...c,
              parts: c.parts.map((part) =>
                part.id === 'S1' ? { ...part, params: { level } } : part,
              ),
            };
            return play(set, [toggle('S1')]).solution.readings.E1?.voltage ?? 0;
          };
          return at(50) > 80 && at(100) > at(50) + 60;
        },
        ['S1', 'E1'],
      ),
      earthed(['E1']),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'socket',
    slug: 'one-socket',
    group: 'sockets',
    level: 1,
    minutes: 5,
    mm2: 2.5,
    mute: ['socketNoRcd'],
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 16 }],
      ['XS1', 'socket', 240, 200, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires('X1.L F1.i1 brown; F1.o1 XS1.L brown; X1.N XS1.N blue; X1.PE XS1.PE gy', 2.5),
    checks: [
      alwaysOn('deviceWorks', ['XS1']),
      breakerCuts('breakerCuts', 'F1', ['XS1']),
      earthed(['XS1']),
      thickEnough('size25', ['XS1'], 2.5),
      clean(),
    ],
  },
  {
    id: 'socketRow',
    slug: 'sockets-in-a-row',
    group: 'sockets',
    level: 2,
    minutes: 8,
    mm2: 2.5,
    mute: ['socketNoRcd'],
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 260, 40, { curve: 'B', rating: 16 }],
      ['XS1', 'socket', 40, 250, { device: 'lamp' }],
      ['XS2', 'socket', 230, 250, { device: 'laptop' }],
      ['XS3', 'socket', 420, 250, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 XS1.L brown; XS1.L XS2.L brown; XS2.L XS3.L brown; X1.N XS1.N blue; XS1.N XS2.N blue; XS2.N XS3.N blue; X1.PE XS1.PE gy; XS1.PE XS2.PE gy; XS2.PE XS3.PE gy',
      2.5,
    ),
    checks: [
      alwaysOn('allWork', ['XS1', 'XS2', 'XS3']),
      check(
        'fullVoltage',
        (c) =>
          ['XS1', 'XS2', 'XS3'].every((id) => (play(c).solution.readings[id]?.voltage ?? 0) > 210),
        ['XS1', 'XS2', 'XS3'],
      ),
      earthed(['XS1', 'XS2', 'XS3']),
      thickEnough('size25', ['XS1', 'XS2', 'XS3'], 2.5),
      clean(),
    ],
  },
  {
    id: 'overload',
    slug: 'overload-and-cable-size',
    group: 'sockets',
    level: 2,
    minutes: 6,
    mm2: 2.5,
    mute: ['socketNoRcd'],
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 60, 210, { curve: 'B', rating: 16 }],
      ['F2', 'mcb', 160, 210, { curve: 'B', rating: 16 }],
      ['XS1', 'socket', 280, 190, { device: 'kettle' }],
      ['XS2', 'socket', 460, 190, { device: 'kettle' }],
    ]),
    start: wires(
      'X1.L F1.i1 brown 2.5; F1.o1 XS1.L brown 1.5; XS1.L XS2.L brown 1.5; X1.N XS1.N blue 1.5; XS1.N XS2.N blue 1.5; X1.PE XS1.PE gy 1.5; XS1.PE XS2.PE gy 1.5',
    ),
    solution: wires(
      'X1.L F1.i1 brown; F1.i1 F2.i1 brown; F1.o1 XS1.L brown; F2.o1 XS2.L brown; X1.N XS1.N blue; XS1.N XS2.N blue; X1.PE XS1.PE gy; XS1.PE XS2.PE gy',
      2.5,
    ),
    checks: [
      alwaysOn('allWork', ['XS1', 'XS2']),
      separateCircuits('ownBreakers', [
        ['F1', 'XS1', []],
        ['F2', 'XS2', []],
      ]),
      thickEnough('size25', ['XS1', 'XS2'], 2.5),
      earthed(['XS1', 'XS2']),
      clean(),
    ],
  },
  {
    id: 'residual',
    slug: 'residual-current-device',
    group: 'board1',
    level: 2,
    minutes: 8,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'rcd2', 40, 200],
      ['F2', 'mcb', 220, 200, { curve: 'B', rating: 16 }],
      ['E1', 'heater', 380, 180, { watts: 2000 }],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.li brown; X1.N F1.ni blue; F1.lo F2.i1 brown; F2.o1 E1.L brown; F1.no E1.N blue; X1.PE E1.PE gy',
      2.5,
    ),
    checks: [
      alwaysOn('heats', ['E1']),
      leakTrips('leakTrips', 'F1', 'E1'),
      breakerCuts('breakerCuts', 'F2', ['E1']),
      earthed(['E1']),
      clean(),
    ],
  },
  {
    id: 'smallBoard',
    slug: 'small-consumer-unit',
    group: 'board1',
    level: 3,
    minutes: 15,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['TH1', 'rail', 30, 170],
      ['Q1', 'isolator', 40, 170],
      ['F1', 'rcd2', 200, 170],
      ['F2', 'mcb', 360, 170, { curve: 'B', rating: 10 }],
      ['F3', 'mcb', 440, 170, { curve: 'B', rating: 16 }],
      ['N1', 'busN', 40, 380],
      ['PE1', 'busPE', 40, 480],
      ['S1', 'switch1', 330, 470],
      ['E1', 'lamp', 460, 390],
      ['XS1', 'socket', 620, 380, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires(
      'X1.L Q1.li brown 6; X1.N Q1.ni blue 6; Q1.lo F1.li brown 6; Q1.no F1.ni blue 6; F1.lo F2.i1 brown 4; F2.i1 F3.i1 brown 4; F1.no N1.1 blue 4; X1.PE PE1.1 gy 6; F2.o1 S1.L brown 1.5; S1.1 E1.L black 1.5; N1.2 E1.N blue 1.5; PE1.2 E1.PE gy 1.5; F3.o1 XS1.L brown 2.5; N1.3 XS1.N blue 2.5; PE1.3 XS1.PE gy 2.5',
    ),
    checks: [
      follows('switchWorks', 'S1', 'E1'),
      alwaysOn('deviceWorks', ['XS1']),
      separateCircuits('ownBreakers', [
        ['F2', 'E1', [toggle('S1')]],
        ['F3', 'XS1', []],
      ]),
      passesResidual('allThroughRcd', 'F1', ['E1', 'XS1'], [toggle('S1')]),
      leakTrips('leakTrips', 'F1', 'XS1'),
      passesResidual('isolatorCuts', 'Q1', ['E1', 'XS1'], [toggle('S1')]),
      earthed(['E1', 'XS1']),
      thickEnough('size25', ['XS1'], 2.5),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'bell',
    slug: 'doorbell',
    group: 'home',
    level: 2,
    minutes: 6,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 6 }],
      ['T1', 'bellTransformer', 180, 210],
      ['S1', 'push', 200, 420],
      ['P1', 'bell', 390, 260],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 T1.L brown; X1.N T1.N blue; T1.s1 S1.1 black; S1.2 P1.1 black; P1.2 T1.s2 grey',
    ),
    checks: [
      check('rings', (c) => !lit(c, [], 'P1') && lit(c, [press('S1')], 'P1'), ['S1', 'P1']),
      check(
        'lowSide',
        (c) => {
          const { lines, neutrals } = supplyTerminals(c);
          const nets = buildNets(c, everyContact);
          const ends = new Set(
            c.wires.flatMap((wire) => [splitRef(wire.a)[0], splitRef(wire.b)[0]]),
          );
          return (
            ends.has('P1') &&
            ['P1.1', 'P1.2', 'S1.1', 'S1.2'].every((ref) => !nets.has(ref, [...lines, ...neutrals]))
          );
        },
        ['T1', 'S1', 'P1'],
      ),
      breakerCuts('breakerCuts', 'F1', ['P1'], [press('S1')]),
      clean([[], [press('S1')]]),
    ],
  },
  {
    id: 'motion',
    slug: 'motion-light',
    group: 'home',
    level: 2,
    minutes: 6,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 10 }],
      ['B1', 'motion', 180, 340, { hold: 10 }],
      ['E1', 'lamp', 370, 210],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 B1.L brown; X1.N B1.N blue; B1.O E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      check(
        'lightsOnMotion',
        (c) => !lit(c, [], 'E1') && lit(c, [{ kind: 'motion', part: 'B1' }], 'E1'),
        ['B1', 'E1'],
      ),
      check(
        'goesOutLater',
        (c) => {
          const now = play(c, [{ kind: 'motion', part: 'B1' }]);
          return (
            now.solution.readings.E1?.works === true &&
            later(c, now.state, 11).solution.readings.E1?.works === false
          );
        },
        ['B1', 'E1'],
      ),
      earthed(['E1']),
      clean([[], [{ kind: 'motion', part: 'B1' }]]),
    ],
  },
  {
    id: 'stairs',
    slug: 'stairwell-timer',
    group: 'home',
    level: 2,
    minutes: 8,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 200, { curve: 'B', rating: 10 }],
      ['K1', 'stairTimer', 160, 200, { time: 20 }],
      ['S1', 'push', 40, 430],
      ['S2', 'push', 180, 430],
      ['E1', 'lamp', 380, 240],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 K1.L brown; X1.N K1.N blue; F1.o1 S1.1 brown; S1.1 S2.1 brown; S1.2 K1.S black; S2.2 S1.2 black; K1.O E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      check(
        'eitherButton',
        (c) =>
          !lit(c, [], 'E1') && ['S1', 'S2'].every((id) => lit(c, [press(id), release(id)], 'E1')),
        ['S1', 'S2', 'E1'],
      ),
      check(
        'goesOutLater',
        (c) => {
          const now = play(c, [press('S1'), release('S1')]);
          return (
            now.solution.readings.E1?.works === true &&
            later(c, now.state, 21).solution.readings.E1?.works === false
          );
        },
        ['K1', 'E1'],
      ),
      earthed(['E1']),
      clean([[], [press('S1')]]),
    ],
  },
  {
    id: 'contactor',
    slug: 'motor-with-contactor',
    group: 'control',
    level: 3,
    minutes: 12,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 170, { curve: 'C', rating: 10 }],
      ['F2', 'mcb', 280, 170, { curve: 'B', rating: 6 }],
      ['K1', 'contactor', 40, 390],
      ['S1', 'switch1', 400, 200],
      ['M1', 'motor', 90, 600, { watts: 1500 }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown 2.5; X1.L2 F1.i2 black 2.5; X1.L3 F1.i3 grey 2.5; F1.o1 K1.1 brown 2.5; F1.o2 K1.3 black 2.5; F1.o3 K1.5 grey 2.5; K1.2 M1.U brown 2.5; K1.4 M1.V black 2.5; K1.6 M1.W grey 2.5; X1.PE M1.PE gy 2.5; F1.i1 F2.i1 brown 2.5; F2.o1 S1.L brown 1.5; S1.1 K1.A1 black 1.5; X1.N K1.A2 blue 1.5',
    ),
    checks: [
      follows('motorRuns', 'S1', 'M1'),
      check(
        'ownControl',
        (c) => lit(c, [toggle('S1')], 'M1') && !lit(c, [toggle('S1'), toggle('F2')], 'M1'),
        ['F2', 'K1'],
      ),
      breakerCuts('breakerCuts', 'F1', ['M1'], [toggle('S1')]),
      earthed(['M1']),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'twoHands',
    slug: 'two-buttons-at-once',
    group: 'start',
    level: 1,
    minutes: 4,
    parts: place([
      ['G1', 'battery', 40, 270],
      ['S1', 'button', 40, 60],
      ['S2', 'button', 200, 60],
      ['R1', 'resistor', 220, 190, { ohms: 470 }],
      ['D1', 'led', 400, 60],
    ]),
    start: [],
    solution: wires('G1.+ S1.1 red; S1.2 S2.1 red; S2.2 R1.1 red; R1.2 D1.+ red; D1.- G1.- black'),
    checks: [
      check(
        'onlyBoth',
        (c) =>
          lit(c, [press('S1'), press('S2')], 'D1') &&
          !lit(c, [], 'D1') &&
          !lit(c, [press('S1')], 'D1') &&
          !lit(c, [press('S2')], 'D1'),
        ['S1', 'S2', 'D1'],
      ),
      check(
        'resistorInLine',
        (c) =>
          lit(c, [press('S1'), press('S2')], 'D1') &&
          !play(c, [press('S1'), press('S2')]).state.parts.D1?.damaged,
        ['R1', 'D1'],
      ),
    ],
  },
  {
    id: 'switchedSocket',
    slug: 'socket-controlled-by-a-switch',
    group: 'sockets',
    level: 2,
    minutes: 9,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['F1', 'rcd2', 40, 170],
      ['F2', 'mcb', 220, 170, { curve: 'B', rating: 16 }],
      ['S1', 'switch1', 330, 330],
      ['XS1', 'socket', 480, 170, { device: 'lamp' }],
      ['XS2', 'socket', 40, 400, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.li brown; X1.N F1.ni blue; F1.lo F2.i1 brown; F2.o1 S1.L brown; S1.1 XS1.L black; F2.o1 XS2.L brown; F1.no XS1.N blue; F1.no XS2.N blue; X1.PE XS1.PE gy; X1.PE XS2.PE gy',
      2.5,
    ),
    checks: [
      follows('switchWorks', 'S1', 'XS1'),
      alwaysOn('deviceWorks', ['XS2']),
      leakTrips('leakTrips', 'F1', 'XS2'),
      earthed(['XS1', 'XS2']),
      thickEnough('size25', ['XS2'], 2.5),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'threePhases',
    slug: 'three-circuits-on-three-phases',
    group: 'board3',
    level: 3,
    minutes: 14,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'rcd4', 40, 180],
      ['F2', 'mcb', 340, 180, { curve: 'B', rating: 16 }],
      ['F3', 'mcb', 430, 180, { curve: 'B', rating: 16 }],
      ['F4', 'mcb', 520, 180, { curve: 'B', rating: 16 }],
      ['XS1', 'socket', 40, 430, { device: 'kettle' }],
      ['XS2', 'socket', 240, 430, { device: 'kettle' }],
      ['XS3', 'socket', 440, 430, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown 4; X1.L2 F1.i2 black 4; X1.L3 F1.i3 grey 4; X1.N F1.ni blue 4; F1.o1 F2.i1 brown 4; F1.o2 F3.i1 black 4; F1.o3 F4.i1 grey 4; F2.o1 XS1.L brown; F3.o1 XS2.L brown; F4.o1 XS3.L brown; F1.no XS1.N blue; XS1.N XS2.N blue; XS2.N XS3.N blue; X1.PE XS1.PE gy; XS1.PE XS2.PE gy; XS2.PE XS3.PE gy',
      2.5,
    ),
    checks: [
      alwaysOn('allWork', ['XS1', 'XS2', 'XS3']),
      check(
        'ownPhase',
        (c) => {
          const { volts } = play(c).solution;
          const between = (a: string, b: string) => {
            const [p, r] = [volts[`${a}.L`], volts[`${b}.L`]];
            return p && r ? Math.hypot(p[0] - r[0], p[1] - r[1]) : 0;
          };
          return (
            between('XS1', 'XS2') > 300 &&
            between('XS2', 'XS3') > 300 &&
            between('XS1', 'XS3') > 300
          );
        },
        ['XS1', 'XS2', 'XS3'],
      ),
      separateCircuits('ownBreakers', [
        ['F2', 'XS1', []],
        ['F3', 'XS2', []],
        ['F4', 'XS3', []],
      ]),
      leakTrips('leakTrips', 'F1', 'XS2'),
      earthed(['XS1', 'XS2', 'XS3']),
      clean(),
    ],
  },
  {
    id: 'phaseCheck',
    slug: 'phase-lamps-in-the-board',
    group: 'board3',
    level: 1,
    minutes: 5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 180, { curve: 'B', rating: 6 }],
      ['H1', 'phaseLamps', 340, 180],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 H1.L1 brown; F1.o2 H1.L2 black; F1.o3 H1.L3 grey; X1.N H1.N blue',
    ),
    checks: [
      check(
        'threeLamps',
        (c) => {
          const { volts } = play(c).solution;
          const n = volts['H1.N'];
          return ['L1', 'L2', 'L3'].every((id) => {
            const v = volts[`H1.${id}`];
            return v && n ? Math.hypot(v[0] - n[0], v[1] - n[1]) > 200 : false;
          });
        },
        ['H1'],
      ),
      check(
        'breakerCuts',
        (c) => {
          const at = (actions: Action[]) =>
            Math.hypot(...(play(c, actions).solution.volts['H1.L1'] ?? [0, 0, 0]));
          return at([]) > 200 && at([toggle('F1')]) < 25;
        },
        ['F1', 'H1'],
      ),
      clean(),
    ],
  },
  {
    id: 'relaySwap',
    slug: 'relay-swaps-two-lamps',
    group: 'control',
    level: 2,
    minutes: 8,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['F1', 'mcb', 40, 180, { curve: 'B', rating: 10 }],
      ['S1', 'switch1', 40, 390],
      ['K1', 'relay', 200, 180],
      ['E1', 'lamp', 440, 60],
      ['E2', 'lamp', 440, 320],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.L brown; S1.1 K1.A1 black; X1.N K1.A2 blue; F1.o1 K1.11 brown; K1.12 E1.L black; K1.14 E2.L grey; X1.N E1.N blue; X1.N E2.N blue; X1.PE E1.PE gy; X1.PE E2.PE gy',
    ),
    checks: [
      check(
        'swaps',
        (c) =>
          lit(c, [], 'E1') &&
          !lit(c, [], 'E2') &&
          !lit(c, [toggle('S1')], 'E1') &&
          lit(c, [toggle('S1')], 'E2'),
        ['K1', 'E1', 'E2'],
      ),
      earthed(['E1', 'E2']),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'selfHold',
    slug: 'start-and-stop-with-holding-contact',
    group: 'control',
    level: 3,
    minutes: 15,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 170, { curve: 'C', rating: 10 }],
      ['F2', 'mcb', 280, 170, { curve: 'B', rating: 6 }],
      ['S0', 'switch1', 420, 60],
      ['S1', 'push', 420, 260],
      ['K1', 'contactor', 40, 400],
      ['M1', 'motor', 90, 610, { watts: 1500 }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.2 M1.U brown; K1.4 M1.V black; K1.6 M1.W grey; X1.PE M1.PE gy; F1.i1 F2.i1 brown; F2.o1 S0.L brown 1.5; S0.1 S1.1 brown 1.5; S1.2 K1.A1 black 1.5; S0.1 K1.13 brown 1.5; K1.14 K1.A1 black 1.5; X1.N K1.A2 blue 1.5',
      2.5,
    ),
    checks: [
      check(
        'holds',
        (c) =>
          !lit(c, [toggle('S0')], 'M1') && lit(c, [toggle('S0'), press('S1'), release('S1')], 'M1'),
        ['S1', 'K1', 'M1'],
      ),
      check(
        'stops',
        (c) => {
          const on = [toggle('S0'), press('S1'), release('S1')];
          return (
            lit(c, on, 'M1') &&
            !lit(c, [...on, toggle('S0')], 'M1') &&
            !lit(c, [...on, toggle('S0'), toggle('S0')], 'M1')
          );
        },
        ['S0', 'K1'],
      ),
      earthed(['M1']),
      clean([[], [toggle('S0'), press('S1'), release('S1')]]),
    ],
  },
  {
    id: 'twoWayFault',
    slug: 'repair-the-stair-light',
    group: 'faults',
    level: 2,
    minutes: 6,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'mcb', 40, 210, { curve: 'B', rating: 10 }],
      ['S1', 'switchTwoWay', 40, 410],
      ['S2', 'switchTwoWay', 260, 410],
      ['E1', 'lamp', 360, 180],
    ]),
    start: wires(
      'X1.L F1.i1 brown; F1.o1 S1.1 brown; S1.P S2.1 black; S1.2 S2.2 grey; S2.P E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 S1.P brown; S1.1 S2.1 black; S1.2 S2.2 grey; S2.P E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [everyFlipCounts('everyFlip', ['S1', 'S2'], 'E1'), earthed(['E1']), clean()],
  },
  {
    id: 'falseEarth',
    slug: 'repair-the-false-earth',
    group: 'faults',
    level: 2,
    minutes: 5,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'rcd2', 40, 200],
      ['F2', 'mcb', 220, 200, { curve: 'B', rating: 16 }],
      ['XS1', 'socket', 380, 180, { device: 'kettle' }],
    ]),
    start: wires(
      'X1.L F1.li brown; X1.N F1.ni blue; F1.lo F2.i1 brown; F2.o1 XS1.L brown; F1.no XS1.N blue; XS1.N XS1.PE gy',
      2.5,
    ),
    solution: wires(
      'X1.L F1.li brown; X1.N F1.ni blue; F1.lo F2.i1 brown; F2.o1 XS1.L brown; F1.no XS1.N blue; X1.PE XS1.PE gy',
      2.5,
    ),
    checks: [earthed(['XS1']), leakTrips('leakTrips', 'F1', 'XS1'), clean()],
  },
  {
    id: 'strayNeutral',
    slug: 'repair-the-stray-neutral',
    group: 'faults',
    level: 3,
    minutes: 6,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply1', 40, 40],
      ['F1', 'rcd2', 40, 200],
      ['F2', 'mcb', 220, 200, { curve: 'B', rating: 16 }],
      ['E1', 'heater', 380, 220, { watts: 2000 }],
    ]),
    start: wires(
      'X1.L F1.li brown; X1.N F1.ni blue; F1.lo F2.i1 brown; F2.o1 E1.L brown; X1.N E1.N blue; X1.PE E1.PE gy',
      2.5,
    ),
    solution: wires(
      'X1.L F1.li brown; X1.N F1.ni blue; F1.lo F2.i1 brown; F2.o1 E1.L brown; F1.no E1.N blue; X1.PE E1.PE gy',
      2.5,
    ),
    checks: [alwaysOn('heats', ['E1']), leakTrips('leakTrips', 'F1', 'E1'), clean()],
  },
  {
    id: 'spdBoard',
    slug: 'surge-protection-in-a-board',
    group: 'board1',
    level: 3,
    minutes: 10,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['Q1', 'isolator', 40, 170],
      ['F9', 'spd', 200, 170],
      ['F1', 'rcd2', 360, 170],
      ['F2', 'mcb', 520, 170, { curve: 'B', rating: 16 }],
      ['PE1', 'busPE', 40, 400],
      ['XS1', 'socket', 420, 380, { device: 'laptop' }],
    ]),
    start: [],
    solution: wires(
      'X1.L Q1.li brown 6; X1.N Q1.ni blue 6; X1.PE PE1.1 gy 6; Q1.lo F9.L brown 6; Q1.no F9.N blue 6; F9.PE PE1.2 gy 6; Q1.lo F1.li brown 6; Q1.no F1.ni blue 6; F1.lo F2.i1 brown; F2.o1 XS1.L brown; F1.no XS1.N blue; PE1.3 XS1.PE gy',
      2.5,
    ),
    checks: [
      check(
        'spdBeforeRcd',
        (c) => {
          const { lines, neutrals } = supplyTerminals(c);
          const nets = buildNets(c, withoutResidual);
          return nets.has('F9.L', lines) && nets.has('F9.N', neutrals);
        },
        ['F9', 'F1'],
      ),
      check(
        'spdBehindSwitch',
        (c) => {
          const { lines, neutrals } = supplyTerminals(c);
          const wired = buildNets(c);
          const joined = buildNets(c, everyContact);
          return (
            joined.has('F9.L', lines) &&
            joined.has('F9.N', neutrals) &&
            !wired.has('F9.L', lines) &&
            !wired.has('F9.N', neutrals)
          );
        },
        ['Q1', 'F9'],
      ),
      check(
        'spdEarth',
        (c) => {
          const own = c.wires.filter((wire) => [wire.a, wire.b].includes('F9.PE'));
          return (
            buildNets(c).has('F9.PE', supplyTerminals(c).earths) &&
            own.every((wire) => wire.mm2 >= 6)
          );
        },
        ['F9', 'PE1'],
      ),
      alwaysOn('deviceWorks', ['XS1']),
      leakTrips('leakTrips', 'F1', 'XS1'),
      earthed(['XS1']),
      clean(),
    ],
  },
  {
    id: 'impulse',
    slug: 'light-from-three-places-with-an-impulse-relay',
    group: 'home',
    level: 2,
    minutes: 9,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['F1', 'mcb', 40, 180, { curve: 'B', rating: 10 }],
      ['K1', 'stepRelay', 200, 180],
      ['S1', 'push', 40, 420],
      ['S2', 'push', 180, 420],
      ['S3', 'push', 320, 420],
      ['E1', 'lamp', 440, 180],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.i1 brown; F1.o1 K1.1 brown; F1.o1 S1.1 brown; S1.1 S2.1 brown; S2.1 S3.1 brown; S3.2 S2.2 black; S2.2 S1.2 black; S1.2 K1.A1 black; X1.N K1.A2 blue; K1.2 E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
    ),
    checks: [
      check(
        'eachPress',
        (c) =>
          ['S1', 'S2', 'S3'].every(
            (id) =>
              !lit(c, [], 'E1') && lit(c, tap(id), 'E1') && !lit(c, [...tap(id), ...tap(id)], 'E1'),
          ),
        ['S1', 'S2', 'S3', 'E1'],
      ),
      check(
        'mixedPress',
        (c) =>
          !lit(c, [...tap('S1'), ...tap('S3')], 'E1') &&
          lit(c, [...tap('S1'), ...tap('S2'), ...tap('S3')], 'E1'),
        ['S1', 'S2', 'S3', 'K1'],
      ),
      check(
        'breakerCuts',
        (c) => lit(c, tap('S1'), 'E1') && !lit(c, [...tap('S1'), toggle('F1')], 'E1'),
        ['F1', 'E1'],
      ),
      earthed(['E1']),
      clean([[], tap('S1')]),
    ],
  },
  {
    id: 'twoPlaces',
    slug: 'start-and-stop-from-two-places',
    group: 'control',
    level: 3,
    minutes: 18,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 170, { curve: 'C', rating: 10 }],
      ['F2', 'mcb', 280, 170, { curve: 'B', rating: 6 }],
      ['S3', 'switch1', 420, 20],
      ['S4', 'switch1', 560, 20],
      ['S1', 'push', 420, 220],
      ['S2', 'push', 560, 220],
      ['K1', 'contactor', 40, 400],
      ['M1', 'motor', 90, 610, { watts: 1500 }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.2 M1.U brown; K1.4 M1.V black; K1.6 M1.W grey; X1.PE M1.PE gy; F1.i1 F2.i1 brown; F2.o1 S3.L brown 1.5; S3.1 S4.L brown 1.5; S4.1 S1.1 brown 1.5; S1.1 S2.1 brown 1.5; S2.2 S1.2 black 1.5; S1.2 K1.A1 black 1.5; S4.1 K1.13 brown 1.5; K1.14 K1.A1 black 1.5; X1.N K1.A2 blue 1.5',
      2.5,
    ),
    checks: [
      check(
        'eitherStarts',
        (c) => {
          const ready = [toggle('S3'), toggle('S4')];
          return (
            !lit(c, ready, 'M1') && ['S1', 'S2'].every((id) => lit(c, [...ready, ...tap(id)], 'M1'))
          );
        },
        ['S1', 'S2', 'M1'],
      ),
      check(
        'eitherStops',
        (c) => {
          const runs = [toggle('S3'), toggle('S4'), ...tap('S1')];
          return ['S3', 'S4'].every(
            (id) =>
              lit(c, runs, 'M1') &&
              !lit(c, [...runs, toggle(id)], 'M1') &&
              !lit(c, [...runs, toggle(id), toggle(id)], 'M1'),
          );
        },
        ['S3', 'S4', 'K1'],
      ),
      earthed(['M1']),
      clean([[], [toggle('S3'), toggle('S4'), ...tap('S2')]]),
    ],
  },
  {
    id: 'reverse',
    slug: 'forward-and-reverse-with-interlock',
    group: 'control',
    level: 3,
    minutes: 25,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 170, { curve: 'C', rating: 10 }],
      ['F2', 'mcb', 280, 170, { curve: 'B', rating: 6 }],
      ['S0', 'switch1', 420, 20],
      ['S1', 'push', 560, 20],
      ['S2', 'push', 700, 20],
      ['K1', 'contactor', 40, 400],
      ['K2', 'contactor', 460, 400],
      ['M1', 'motor', 270, 640, { watts: 1500 }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.1 K2.5 brown; K1.3 K2.3 black; K1.5 K2.1 grey; K1.2 M1.U brown; K1.4 M1.V black; K1.6 M1.W grey; K2.2 K1.2 brown; K2.4 K1.4 black; K2.6 K1.6 grey; X1.PE M1.PE gy; F1.i1 F2.i1 brown; F2.o1 S0.L brown 1.5; S0.1 S1.1 brown 1.5; S1.1 S2.1 brown 1.5; S0.1 K1.13 brown 1.5; K1.13 K2.13 brown 1.5; S1.2 K2.21 black 1.5; K1.14 K2.21 black 1.5; K2.22 K1.A1 black 1.5; S2.2 K1.21 black 1.5; K2.14 K1.21 black 1.5; K1.22 K2.A1 black 1.5; X1.N K1.A2 blue 1.5; K1.A2 K2.A2 blue 1.5',
      2.5,
    ),
    checks: [
      check(
        'bothWays',
        (c) => {
          const one = direction(c, [toggle('S0'), ...tap('S1')], 'M1');
          const other = direction(c, [toggle('S0'), ...tap('S2')], 'M1');
          return one !== 0 && one === -other;
        },
        ['K1', 'K2', 'M1'],
      ),
      check(
        'interlock',
        (c) =>
          [
            ['S1', 'S2'],
            ['S2', 'S1'],
          ].every(([first, second]) => {
            const run = play(c, [toggle('S0'), ...tap(first!), press(second!)]);
            const pulled = ['K1', 'K2'].filter((id) => run.state.parts[id]?.energised);
            return (
              run.solution.readings.M1?.works === true &&
              pulled.length === 1 &&
              !c.parts.some((part) => run.state.parts[part.id]?.tripped)
            );
          }),
        ['K1', 'K2'],
      ),
      check(
        'stops',
        (c) =>
          ['S1', 'S2'].every((id) => {
            const runs = [toggle('S0'), ...tap(id)];
            return (
              lit(c, runs, 'M1') &&
              !lit(c, [...runs, toggle('S0')], 'M1') &&
              !lit(c, [...runs, toggle('S0'), toggle('S0')], 'M1')
            );
          }),
        ['S0', 'M1'],
      ),
      earthed(['M1']),
      clean([[], [toggle('S0'), ...tap('S1')], [toggle('S0'), ...tap('S2')]]),
    ],
  },
  {
    id: 'examStairs',
    slug: 'exam-sheet-stair-light-and-socket',
    group: 'exam',
    level: 2,
    minutes: 40,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['F1', 'rcd2', 40, 170],
      ['F2', 'mcb', 220, 170, { curve: 'B', rating: 10 }],
      ['F3', 'mcb', 310, 170, { curve: 'B', rating: 16 }],
      ['N1', 'busN', 40, 380],
      ['PE1', 'busPE', 40, 480],
      ['S1', 'switchTwoWay', 330, 360],
      ['S2', 'switchTwoWay', 330, 520],
      ['E1', 'lamp', 500, 170],
      ['XS1', 'socket', 500, 420, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.li brown 4; X1.N F1.ni blue 4; X1.PE PE1.1 gy 4; F1.lo F2.i1 brown 4; F2.i1 F3.i1 brown 4; F1.no N1.1 blue 4; F2.o1 S1.P brown; S1.1 S2.1 black; S1.2 S2.2 grey; S2.P E1.L black; N1.2 E1.N blue; PE1.2 E1.PE gy; F3.o1 XS1.L brown 2.5; N1.3 XS1.N blue 2.5; PE1.3 XS1.PE gy 2.5',
    ),
    checks: [
      everyFlipCounts('everyFlip', ['S1', 'S2'], 'E1'),
      alwaysOn('deviceWorks', ['XS1']),
      check(
        'ownBreakers',
        (c) => {
          const up = [[], [toggle('S1')]].find((actions) => lit(c, actions, 'E1'));
          return (
            up !== undefined &&
            !lit(c, [...up, toggle('F2')], 'E1') &&
            lit(c, [...up, toggle('F2')], 'XS1') &&
            !lit(c, [...up, toggle('F3')], 'XS1') &&
            lit(c, [...up, toggle('F3')], 'E1')
          );
        },
        ['F2', 'F3', 'E1', 'XS1'],
      ),
      leakTrips('leakTrips', 'F1', 'XS1'),
      earthed(['E1', 'XS1']),
      thickEnough('size25', ['XS1'], 2.5),
      clean([[], [toggle('S1')]]),
    ],
  },
  {
    id: 'examTimer',
    slug: 'exam-sheet-staircase-timer',
    group: 'exam',
    level: 3,
    minutes: 50,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['F1', 'rcd2', 40, 170],
      ['F2', 'mcb', 220, 170, { curve: 'B', rating: 10 }],
      ['F3', 'mcb', 310, 170, { curve: 'B', rating: 16 }],
      ['K1', 'stairTimer', 400, 170, { time: 20 }],
      ['N1', 'busN', 40, 380],
      ['PE1', 'busPE', 40, 480],
      ['S1', 'push', 330, 380],
      ['S2', 'push', 330, 520],
      ['E1', 'lamp', 580, 170],
      ['XS1', 'socket', 500, 420, { device: 'kettle' }],
    ]),
    start: [],
    solution: wires(
      'X1.L F1.li brown 4; X1.N F1.ni blue 4; X1.PE PE1.1 gy 4; F1.lo F2.i1 brown 4; F2.i1 F3.i1 brown 4; F1.no N1.1 blue 4; F2.o1 K1.L brown; N1.2 K1.N blue; F2.o1 S1.1 brown; S1.1 S2.1 brown; S2.2 S1.2 black; S1.2 K1.S black; K1.O E1.L black; N1.3 E1.N blue; PE1.2 E1.PE gy; F3.o1 XS1.L brown 2.5; N1.4 XS1.N blue 2.5; PE1.3 XS1.PE gy 2.5',
    ),
    checks: [
      check(
        'eitherButton',
        (c) => !lit(c, [], 'E1') && ['S1', 'S2'].every((id) => lit(c, tap(id), 'E1')),
        ['S1', 'S2', 'E1'],
      ),
      check(
        'goesOutLater',
        (c) => {
          const now = play(c, tap('S1'));
          return (
            now.solution.readings.E1?.works === true &&
            later(c, now.state, 21).solution.readings.E1?.works === false
          );
        },
        ['K1', 'E1'],
      ),
      alwaysOn('deviceWorks', ['XS1']),
      separateCircuits('ownBreakers', [
        ['F2', 'E1', tap('S1')],
        ['F3', 'XS1', []],
      ]),
      leakTrips('leakTrips', 'F1', 'XS1'),
      earthed(['E1', 'XS1']),
      thickEnough('size25', ['XS1'], 2.5),
      clean([[], tap('S1')]),
    ],
  },
  {
    id: 'examMotor',
    slug: 'exam-sheet-motor-with-contactor',
    group: 'exam',
    level: 3,
    minutes: 60,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 170, { curve: 'C', rating: 10 }],
      ['F2', 'mcb', 280, 170, { curve: 'B', rating: 6 }],
      ['F3', 'mcb', 370, 170, { curve: 'B', rating: 6 }],
      ['S0', 'switch1', 480, 20],
      ['S1', 'push', 480, 180],
      ['K1', 'contactor', 40, 400],
      ['K2', 'relay', 440, 400],
      ['H1', 'lamp', 640, 330],
      ['M1', 'motor', 90, 630, { watts: 1500 }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.2 M1.U brown; K1.4 M1.V black; K1.6 M1.W grey; X1.PE M1.PE gy; F1.i1 F2.i1 brown; F2.i1 F3.i1 brown; F2.o1 S0.L brown 1.5; S0.1 S1.1 brown 1.5; S1.2 K1.A1 black 1.5; S0.1 K1.13 brown 1.5; K1.14 K1.A1 black 1.5; X1.N K1.A2 blue 1.5; K1.A1 K2.A1 black 1.5; K1.A2 K2.A2 blue 1.5; F3.o1 K2.11 brown 1.5; K2.14 H1.L black 1.5; K2.A2 H1.N blue 1.5; M1.PE H1.PE gy 1.5',
      2.5,
    ),
    checks: [
      check(
        'holds',
        (c) => !lit(c, [toggle('S0')], 'M1') && lit(c, [toggle('S0'), ...tap('S1')], 'M1'),
        ['S1', 'K1', 'M1'],
      ),
      check(
        'stops',
        (c) => {
          const on = [toggle('S0'), ...tap('S1')];
          return (
            lit(c, on, 'M1') &&
            !lit(c, [...on, toggle('S0')], 'M1') &&
            !lit(c, [...on, toggle('S0'), toggle('S0')], 'M1')
          );
        },
        ['S0', 'K1'],
      ),
      check(
        'signalRuns',
        (c) => {
          const on = [toggle('S0'), ...tap('S1')];
          return (
            !lit(c, [toggle('S0')], 'H1') &&
            lit(c, on, 'H1') &&
            !lit(c, [...on, toggle('S0')], 'H1')
          );
        },
        ['K2', 'H1'],
      ),
      check(
        'signalOwn',
        (c) => {
          const on = [toggle('S0'), ...tap('S1')];
          return (
            lit(c, on, 'H1') &&
            !lit(c, [...on, toggle('F3')], 'H1') &&
            lit(c, [...on, toggle('F3')], 'M1')
          );
        },
        ['F3', 'H1'],
      ),
      earthed(['M1', 'H1']),
      clean([[], [toggle('S0'), ...tap('S1')]]),
    ],
  },
  {
    id: 'longRun',
    slug: 'long-cable-to-the-garage',
    group: 'sockets',
    level: 2,
    minutes: 5,
    parts: place([
      ['X1', 'supply1', 40, 20],
      ['F1', 'mcb', 40, 170, { curve: 'B', rating: 16 }],
      ['E1', 'heater', 420, 330, { watts: 2000 }],
    ]),
    start: wires('X1.L F1.i1 brown 2.5; F1.o1 E1.L brown; X1.N E1.N blue; X1.PE E1.PE gy').map(
      (wire, i) => (i > 0 ? { ...wire, m: 40 } : wire),
    ),
    solution: wires('X1.L F1.i1 brown; F1.o1 E1.L brown; X1.N E1.N blue; X1.PE E1.PE gy', 2.5).map(
      (wire, i) => (i > 0 ? { ...wire, m: 40 } : wire),
    ),
    checks: [
      check('stillLong', (c) => runOf(c, 'E1') >= 40, ['E1']),
      alwaysOn('heats', ['E1']),
      check(
        'smallDrop',
        (c) => {
          const { solution } = play(c);
          const [line, neutral] = ['X1.L', 'X1.N'].map((ref) => solution.volts[ref]!);
          const given = Math.hypot(line![0] - neutral![0], line![1] - neutral![1]);
          const reading = solution.readings.E1!;
          return (
            reading.works &&
            runOf(c, 'E1') >= 40 &&
            ((given - reading.voltage) / MODEL.volts) * 100 <= DROP_LIMIT
          );
        },
        ['E1'],
      ),
      earthed(['E1']),
      clean(),
    ],
  },
  {
    id: 'starOrDelta',
    slug: 'star-or-delta',
    group: 'control',
    level: 2,
    minutes: 10,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 200, { curve: 'C', rating: 10 }],
      ['F2', 'mcb3', 380, 200, { curve: 'C', rating: 10 }],
      ['M1', 'motor6', 40, 420, { watts: 1500, plate: '400/690', links: 'none' }],
      ['M2', 'motor6', 380, 420, { watts: 1500, plate: '230/400', links: 'none' }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.i1 F2.i1 brown; F1.i2 F2.i2 black; F1.i3 F2.i3 grey; F1.o1 M1.U1 brown; F1.o2 M1.V1 black; F1.o3 M1.W1 grey; F2.o1 M2.U1 brown; F2.o2 M2.V1 black; F2.o3 M2.W1 grey; X1.PE M1.PE gy; X1.PE M2.PE gy',
      2.5,
    ),
    settings: { M1: { links: 'delta' }, M2: { links: 'star' } },
    checks: [
      check('bothFull', (c) => ['M1', 'M2'].every((id) => powerOf(c, [], id) > 0.8), ['M1', 'M2']),
      separateCircuits('ownBreakers', [
        ['F1', 'M1', []],
        ['F2', 'M2', []],
      ]),
      earthed(['M1', 'M2']),
      clean(),
    ],
  },
  {
    id: 'starDeltaStart',
    slug: 'star-delta-starter',
    group: 'control',
    level: 3,
    minutes: 25,
    mm2: 2.5,
    parts: place([
      ['X1', 'supply3', 40, 20],
      ['F1', 'mcb3', 40, 170, { curve: 'C', rating: 10 }],
      ['F2', 'mcb', 280, 170, { curve: 'B', rating: 6 }],
      ['S1', 'switch1', 440, 20],
      ['S2', 'switchTwoWay', 620, 20],
      ['K1', 'contactor', 40, 400],
      ['K3', 'contactor', 480, 400],
      ['K2', 'contactor', 480, 720],
      ['M1', 'motor6', 100, 720, { watts: 3000, plate: '400/690', links: 'none' }],
    ]),
    start: [],
    solution: wires(
      'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.2 M1.U1 brown; K1.4 M1.V1 black; K1.6 M1.W1 grey; K1.2 K3.1 brown; K1.4 K3.3 black; K1.6 K3.5 grey; K3.2 M1.W2 brown; K3.4 M1.U2 black; K3.6 M1.V2 grey; M1.W2 K2.1 brown; M1.U2 K2.3 black; M1.V2 K2.5 grey; K2.2 K2.4 black; K2.4 K2.6 black; X1.PE M1.PE gy; F1.i1 F2.i1 brown; F2.o1 S1.L brown 1.5; S1.1 K1.A1 black 1.5; S1.1 S2.P black 1.5; S2.1 K3.21 black 1.5; K3.22 K2.A1 black 1.5; S2.2 K2.21 black 1.5; K2.22 K3.A1 black 1.5; X1.N K1.A2 blue 1.5; K1.A2 K3.A2 blue 1.5; K3.A2 K2.A2 blue 1.5',
      2.5,
    ),
    checks: [
      check(
        'startsStar',
        (c) => {
          const level = powerOf(c, [toggle('S1')], 'M1');
          return level > 0.2 && level < 0.5 && !lit(c, [], 'M1');
        },
        ['S1', 'K2', 'M1'],
      ),
      check('runsDelta', (c) => powerOf(c, [toggle('S1'), toggle('S2')], 'M1') > 0.8, [
        'S2',
        'K3',
        'M1',
      ]),
      neverBoth('K2', 'K3', toggle('S1'), toggle('S2')),
      earthed(['M1']),
      clean([[], [toggle('S1')], [toggle('S1'), toggle('S2')]]),
    ],
  },
];

export const LESSONS: Lesson[] = LESSON_ROWS.map((row) => ({
  mute: [],
  mm2: 1.5,
  ...row,
}));

export const LESSON_GROUPS: readonly LessonGroup[] = PATHS;

export const lessonById = (id: string): Lesson | undefined =>
  LESSONS.find((lesson) => lesson.id === id);

export const startCircuit = (lesson: Lesson): Circuit => ({
  parts: lesson.parts.map((part) => ({ ...part, params: { ...part.params } })),
  wires: lesson.start.map((wire) => ({ ...wire })),
});

export const solvedCircuit = (lesson: Lesson): Circuit => ({
  parts: lesson.parts.map((part) => ({
    ...part,
    params: { ...part.params, ...lesson.settings?.[part.id] },
  })),
  wires: lesson.solution.map((wire) => ({ ...wire })),
});

export const runChecks = (lesson: Lesson, circuit: Circuit): boolean[] =>
  lesson.checks.map((item) => item.run(circuit));
