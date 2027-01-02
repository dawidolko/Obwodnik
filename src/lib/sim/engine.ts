/*
 * Runs a circuit: turns every part into resistors and sources for the solver,
 * then lets the devices react (breakers and residual-current devices trip,
 * relays pull in, timers start) and solves again until nothing changes.
 *
 * What the model assumes is written out in MODEL and repeated on the site:
 * the supply has a small internal resistance, every wire counts as a few
 * metres of copper unless a length is set, a breaker trips at the upper limit of its instantaneous
 * band, a residual-current device trips at its rated residual current.
 * Residual-current devices come in types AC, A and B. Direct-current leaks are
 * separated from the alternating residual current by linearity (with minus
 * without the DC leak branches): type AC trips only on alternating residual
 * current when no direct share flows, type A trips on alternating residual
 * current while the direct share is at most 6 mA, and type B trips when either
 * share reaches 30 mA. No source here gives the exact smooth direct current at
 * which type B trips, so the model uses the rated residual current as a
 * simplification.
 * dcLeaks: Closed type AC or A residual-current devices carrying a smooth direct-current leak that may keep them from tripping.
 * contactPairs: Every pair of terminals a part can ever connect, whatever its position.
 * The drops of one bar share a tag, so each gets a number behind it.
 * Every new pulse on the coil turns the contact over, and there it stays.
 * against: On a battery the direction is plain. On the mains it is the one of the moment when the voltage of
 * the wire is positive: out of the supply on the line, back to it on the neutral.
 * soundCircuit: Keeps only wires whose both ends exist, so a stale wire can never break the solver.
 * advance: Moves time forward. A breaker loaded above 1.45 of its rating trips here after a few seconds; a
 * real one may take up to an hour, and the page says so.
 * PLATES: The brass plates in the terminal box of a motor, in the two ways they are fitted.
 * windingVolts: What one winding is made for: the lower voltage of the nameplate, the one written for delta.
 * isWaiting: True while waiting would change something: a timer runs or a breaker heats up.
 * act: What a visitor can do to a running circuit without changing its wiring.
 */
import { specOf, DEVICE_WATTS, numberParam, param, splitRef } from './catalog.ts';
import { add, type Branch, branchCurrent, GROUND, scale, size, solve, subtract } from './solver.ts';
import type {
  Circuit,
  FaultPath,
  Part,
  PartState,
  PartType,
  Phasor,
  Reading,
  SimEvent,
  SimResult,
  SimState,
  Solution,
  TripCause,
  Wire,
} from './types.ts';

export const MODEL = {
  volts: 230,
  lineOhms: 0.3,
  returnOhms: 0.1,
  contactOhms: 0.005,
  wireMetres: 5,
  copperOhmMm2PerM: 1 / 56,
  mainFuseAmps: 200,
  residualAmps: 0.03,
  dcLimitAmps: 0.006,
  bodyOhms: 1000,
  leakOhms: 2000,
  smallDcLeakOhms: 40_000,
  deadFaultOhms: 0.05,
  coilOhms: 15000,
  coilPullIn: 0.8,
  noTripFactor: 1.13,
  tripFactor: 1.45,
  motorInstantFactor: 11,
  overloadSeconds: 6,
  bellVolts: 8,
  lampOhms: 135_000,
  ledVolts: 2,
  ledMaxAmps: 0.03,
  overvoltage: 1.2,
} as const;

const INSTANT_FACTOR: Record<string, number> = { B: 5, C: 10 };
const FUSE_INSTANT_FACTOR = 10;
const SOLVE_ROUNDS = 40;
const LIVE_VOLTS = 25;
const FLOW_AMPS = 0.0005;

const angle = (degrees: number): Phasor => [
  MODEL.volts * Math.cos((degrees * Math.PI) / 180),
  MODEL.volts * Math.sin((degrees * Math.PI) / 180),
  0,
];
const PHASES: Record<string, Phasor> = {
  L: angle(0),
  L1: angle(0),
  L2: angle(-120),
  L3: angle(120),
};

const ohmsFor = (watts: number) => MODEL.volts ** 2 / watts;

type Pair = [string, string];
const PLATES: Record<string, Pair[]> = {
  none: [],
  star: [
    ['W2', 'U2'],
    ['U2', 'V2'],
  ],
  delta: [
    ['U1', 'W2'],
    ['V1', 'U2'],
    ['W1', 'V2'],
  ],
};
const WINDINGS = ['U', 'V', 'W'];

export const platesOf = (part: Part): Pair[] =>
  part.type === 'motor6' ? PLATES[String(param(part, 'links'))]! : [];

const windingVolts = (part: Part) =>
  param(part, 'plate') === '400/690' ? MODEL.volts * Math.sqrt(3) : MODEL.volts;

const THREE_POLES: [string, string][] = [
  ['i1', 'o1'],
  ['i2', 'o2'],
  ['i3', 'o3'],
];

const POLES: Partial<Record<PartType, [string, string][]>> = {
  isolator: [
    ['li', 'lo'],
    ['ni', 'no'],
  ],
  mcb: [['i1', 'o1']],
  mcb3: THREE_POLES,
  motorSwitch: THREE_POLES,
  fuse: [['i1', 'o1']],
  rcd2: [
    ['li', 'lo'],
    ['ni', 'no'],
  ],
  rcd4: [...THREE_POLES, ['ni', 'no']],
};

export const polesOf = (type: PartType): [string, string][] => POLES[type] ?? [];
export const isOvercurrent = (type: PartType) =>
  type === 'mcb' || type === 'mcb3' || type === 'fuse' || type === 'motorSwitch';
export const ratingOf = (part: Part): number =>
  numberParam(part, part.type === 'motorSwitch' ? 'setting' : 'rating');
export const isResidual = (type: PartType) => type === 'rcd2' || type === 'rcd4';
export const isProtective = (type: PartType) =>
  isOvercurrent(type) || isResidual(type) || type === 'isolator';
export const isSupply = (type: PartType) => type === 'supply1' || type === 'supply3';

export function contactPairs(type: PartType): [string, string][] {
  switch (type) {
    case 'switch1':
    case 'dimmer':
      return [['L', '1']];
    case 'switch2':
      return [
        ['L', '1'],
        ['L', '2'],
      ];
    case 'switchTwoWay':
      return [
        ['P', '1'],
        ['P', '2'],
      ];
    case 'switchInter':
      return [
        ['1', '3'],
        ['2', '4'],
        ['1', '4'],
        ['2', '3'],
      ];
    case 'push':
    case 'button':
    case 'stepRelay':
      return [['1', '2']];
    case 'motion':
    case 'stairTimer':
      return [['L', 'O']];
    case 'meter':
      return [
        ['li', 'lo'],
        ['ni', 'no'],
      ];
    case 'relay':
      return [
        ['11', '12'],
        ['11', '14'],
      ];
    case 'contactor':
      return [
        ['1', '2'],
        ['3', '4'],
        ['5', '6'],
        ['13', '14'],
        ['21', '22'],
      ];
    default:
      return [];
  }
}

export function initialPartState(part: Part): PartState {
  if (isProtective(part.type)) return { on: true };
  return {};
}

export function initialState(circuit: Circuit): SimState {
  return {
    now: 0,
    parts: Object.fromEntries(circuit.parts.map((part) => [part.id, initialPartState(part)])),
  };
}

const closedNow = (state: PartState) => state.on === true && !state.tripped && !state.damaged;

function contactsOf(part: Part, state: PartState, now: number): [string, string][] {
  switch (part.type) {
    case 'switch1':
      return state.on ? [['L', '1']] : [];
    case 'switch2':
      return [
        ...(state.on ? ([['L', '1']] as [string, string][]) : []),
        ...(state.on2 ? ([['L', '2']] as [string, string][]) : []),
      ];
    case 'switchTwoWay':
      return [['P', state.on ? '2' : '1']];
    case 'switchInter':
      return state.on
        ? [
            ['1', '4'],
            ['2', '3'],
          ]
        : [
            ['1', '3'],
            ['2', '4'],
          ];
    case 'push':
    case 'button':
      return state.pressed ? [['1', '2']] : [];
    case 'motion':
      return state.energised && (state.motionUntil ?? 0) > now ? [['L', 'O']] : [];
    case 'stairTimer':
      return state.energised && (state.runUntil ?? 0) > now ? [['L', 'O']] : [];
    case 'meter':
      return contactPairs('meter');
    case 'relay':
      return [['11', state.energised ? '14' : '12']];
    case 'contactor':
      return contactPairs('contactor').filter(([a]) => (a === '21') !== (state.energised === true));
    case 'stepRelay':
      return state.on ? [['1', '2']] : [];
    case 'motor6':
      return platesOf(part);
    default:
      return isProtective(part.type) && closedNow(state) ? polesOf(part.type) : [];
  }
}

const isDcFault = (fault: string | number) => fault === 'leakDc' || fault === 'leakDcSmall';
const hasDcLeak = (circuit: Circuit) =>
  circuit.parts.some((part) => isDcFault(param(part, 'fault')));

function faultBranches(
  part: Part,
  state: PartState,
  node: (id: string) => string,
  includeDc = true,
): Branch[] {
  const fault = param(part, 'fault');
  const list: Branch[] = [];
  if (fault === 'leak')
    list.push({ a: node('L'), b: node('PE'), ohms: MODEL.leakOhms, tag: 'fault' });
  if (fault === 'short')
    list.push({ a: node('L'), b: node('PE'), ohms: MODEL.deadFaultOhms, tag: 'fault' });
  if (includeDc && fault === 'leakDc')
    list.push({ a: node('L'), b: node('PE'), ohms: MODEL.leakOhms, tag: 'fault' });
  if (includeDc && fault === 'leakDcSmall')
    list.push({ a: node('L'), b: node('PE'), ohms: MODEL.smallDcLeakOhms, tag: 'fault' });
  if (state.touched) list.push({ a: node('PE'), b: GROUND, ohms: MODEL.bodyOhms, tag: 'body' });
  return list;
}

function branchesOf(part: Part, state: PartState, now: number, includeDc = true): Branch[] {
  const node = (id: string) => `${part.id}.${id}`;
  const load = (a: string, b: string, ohms: number, tag = 'load'): Branch => ({
    a: node(a),
    b: node(b),
    ohms,
    tag,
  });
  const list: Branch[] = contactsOf(part, state, now).map(([a, b]) =>
    load(a, b, MODEL.contactOhms, `${a}-${b}`),
  );
  switch (part.type) {
    case 'supply1':
    case 'supply3':
      for (const terminal of specOf(part).terminals) {
        const emf = PHASES[terminal.id];
        if (emf && state.tripped) continue;
        list.push({
          a: node(terminal.id),
          b: GROUND,
          ohms: emf ? MODEL.lineOhms : MODEL.returnOhms,
          emf,
          tag: terminal.id,
        });
      }
      break;
    case 'rcd2':
    case 'rcd4':
      if (state.test && closedNow(state))
        list.push(load(part.type === 'rcd2' ? 'lo' : 'o1', 'ni', 4000, 'test'));
      break;
    case 'busN':
    case 'busPE':
    case 'joint': {
      const [first, ...rest] = specOf(part).terminals;
      for (const other of rest) list.push(load(first!.id, other.id, MODEL.contactOhms, 'joint'));
      break;
    }
    case 'lamp':
      if (!state.damaged) list.push(load('L', 'N', ohmsFor(numberParam(part, 'watts'))));
      break;
    case 'chandelier':
      if (!state.damaged) {
        list.push(load('L1', 'N', ohmsFor(numberParam(part, 'watts')), 'load1'));
        list.push(load('L2', 'N', ohmsFor(numberParam(part, 'watts')), 'load2'));
      }
      break;
    case 'socket': {
      const watts = DEVICE_WATTS[String(param(part, 'device'))] ?? 0;
      if (watts > 0 && !state.damaged) list.push(load('L', 'N', ohmsFor(watts)));
      list.push(...faultBranches(part, state, node, includeDc));
      break;
    }
    case 'heater':
      if (!state.damaged) list.push(load('L', 'N', ohmsFor(numberParam(part, 'watts'))));
      list.push(...faultBranches(part, state, node, includeDc));
      break;
    case 'motor': {
      const ohms = ohmsFor(numberParam(part, 'watts') / 3);
      for (const phase of ['U', 'V', 'W'])
        list.push({ a: node(phase), b: node('#star'), ohms, tag: phase });
      break;
    }
    case 'motor6': {
      const ohms = (3 * windingVolts(part) ** 2) / numberParam(part, 'watts');
      if (!state.damaged)
        for (const name of WINDINGS) list.push(load(`${name}1`, `${name}2`, ohms, name));
      break;
    }
    case 'phaseLamps':
      for (const line of ['L1', 'L2', 'L3']) list.push(load(line, 'N', MODEL.lampOhms, line));
      break;
    case 'motion':
      list.push(load('L', 'N', 100000, 'coil'));
      break;
    case 'stairTimer':
      list.push(load('L', 'N', 50000, 'coil'), load('S', 'N', 100000, 'sense'));
      break;
    case 'relay':
    case 'stepRelay':
    case 'contactor':
      list.push(load('A1', 'A2', MODEL.coilOhms, 'coil'));
      break;
    case 'dimmer':
      if (state.on)
        list.push(load('L', '1', Math.max(state.seriesR ?? 0, MODEL.contactOhms), 'L-1'));
      break;
    case 'bellTransformer':
      list.push(load('L', 'N', 25000, 'coil'));
      list.push({ a: node('s1'), b: node('s2'), ohms: 1, emf: state.emf ?? [0, 0, 0], tag: 'sec' });
      break;
    case 'bell':
      if (!state.damaged) list.push(load('1', '2', 16));
      break;
    case 'battery':
      list.push({
        a: node('+'),
        b: node('-'),
        ohms: 1.5,
        emf: [0, 0, numberParam(part, 'volts')],
        tag: 'cell',
      });
      break;
    case 'resistor':
      list.push(load('1', '2', numberParam(part, 'ohms')));
      break;
    case 'led':
      if (state.conducting && !state.damaged)
        list.push({
          a: node('+'),
          b: node('-'),
          ohms: 12,
          emf: [0, 0, MODEL.ledVolts],
          tag: 'load',
        });
      else list.push(load('+', '-', 1e7));
      break;
    case 'buzzer':
      if (!state.damaged) list.push(load('+', '-', 600));
      break;
    default:
  }
  return list;
}

export const metresOf = (wire: Wire) => wire.m ?? MODEL.wireMetres;
const wireOhms = (wire: Wire) => (MODEL.copperOhmMm2PerM * metresOf(wire)) / wire.mm2;

interface Run {
  volts: Map<string, Phasor>;
  current: (ref: string) => Phasor;
}

export function network(circuit: Circuit, state: SimState): Map<string, Branch> {
  const tagged = new Map<string, Branch>();
  for (const part of circuit.parts)
    branchesOf(part, state.parts[part.id] ?? {}, state.now).forEach((branch, i) => {
      const name = `${part.id}:${branch.tag}`;
      tagged.set(tagged.has(name) ? `${name}:${i}` : name, branch);
    });
  for (const wire of circuit.wires)
    tagged.set(`wire:${wire.id}`, { a: wire.a, b: wire.b, ohms: wireOhms(wire) });
  return tagged;
}

function run(circuit: Circuit, state: SimState, includeDc = true): Run {
  const branches: Branch[] = [];
  const tagged = new Map<string, Branch>();
  for (const part of circuit.parts) {
    for (const terminal of specOf(part).terminals)
      branches.push({ a: `${part.id}.${terminal.id}`, b: GROUND, ohms: 1e9 });
    for (const branch of branchesOf(part, state.parts[part.id] ?? {}, state.now, includeDc)) {
      branches.push(branch);
      tagged.set(`${part.id}:${branch.tag}`, branch);
    }
  }
  for (const wire of circuit.wires) {
    const branch = { a: wire.a, b: wire.b, ohms: wireOhms(wire) };
    branches.push(branch);
    tagged.set(`wire:${wire.id}`, branch);
  }
  const volts = solve(branches);
  return {
    volts,
    current: (ref) => {
      const branch = tagged.get(ref);
      return branch ? branchCurrent(branch, volts) : [0, 0, 0];
    },
  };
}

const voltsBetween = (r: Run, part: Part, a: string, b: string): Phasor =>
  subtract(r.volts.get(`${part.id}.${a}`)!, r.volts.get(`${part.id}.${b}`)!);

function poleCurrents(r: Run, part: Part): Phasor[] {
  return polesOf(part.type).map(([a, b]) => r.current(`${part.id}:${a}-${b}`));
}

const worst = (list: Phasor[]) => Math.max(0, ...list.map(size));

function faultPath(circuit: Circuit, r: Run, amps: number): FaultPath {
  let neutral = 0;
  let earth = 0;
  for (const part of circuit.parts.filter((item) => isSupply(item.type))) {
    neutral += size(r.current(`${part.id}:N`));
    earth += size(r.current(`${part.id}:PE`));
  }
  const share = amps * 0.2;
  if (earth > share && earth > neutral * 0.5) return 'LPE';
  if (neutral > share) return 'LN';
  return 'LL';
}

function instantRatio(part: Part, amps: number): number {
  const factor =
    part.type === 'fuse'
      ? FUSE_INSTANT_FACTOR
      : part.type === 'motorSwitch'
        ? MODEL.motorInstantFactor
        : INSTANT_FACTOR[String(param(part, 'curve'))]!;
  return amps / (ratingOf(part) * factor);
}

function residualOf(r: Run, part: Part): Phasor {
  return poleCurrents(r, part).reduce(add, [0, 0, 0] as Phasor);
}

function residualShares(r: Run, rAc: Run | undefined, part: Part): { ac: number; dc: number } {
  const total = residualOf(r, part);
  if (!rAc) return { ac: size(total), dc: 0 };
  const ac = residualOf(rAc, part);
  return { ac: size(ac), dc: size(subtract(total, ac)) };
}

function residualTripAmps(part: Part, own: PartState, r: Run, rAc: Run | undefined): number {
  if (own.test) return size(r.current(`${part.id}:test`));
  const { ac, dc } = residualShares(r, rAc, part);
  const kind = String(param(part, 'type'));
  if (kind === 'AC') return dc >= FLOW_AMPS ? 0 : ac;
  if (kind === 'B') return Math.max(ac, dc);
  return dc > MODEL.dcLimitAmps ? 0 : ac;
}

function reactProtection(circuit: Circuit, state: SimState, r: Run, events: SimEvent[]): boolean {
  let changed = false;
  let rAc: Run | undefined;
  const acRun = () => {
    if (!hasDcLeak(circuit)) return undefined;
    if (!rAc) rAc = run(circuit, state, false);
    return rAc;
  };
  const trip = (part: Part, cause: TripCause, path: FaultPath, amps: number) => {
    const own = state.parts[part.id]!;
    own.tripped = cause;
    own.heat = 0;
    events.push({ kind: 'trip', part: part.id, cause, path, amps });
    changed = true;
  };
  let first: { part: Part; ratio: number; amps: number } | undefined;
  for (const part of circuit.parts) {
    const own = state.parts[part.id]!;
    if (!closedNow(own)) continue;
    if (isOvercurrent(part.type)) {
      const amps = worst(poleCurrents(r, part));
      const ratio = instantRatio(part, amps);
      if (ratio >= 1 && (!first || ratio > first.ratio)) first = { part, ratio, amps };
    }
    if (isResidual(part.type)) {
      const amps = residualTripAmps(part, own, r, own.test ? undefined : acRun());
      if (amps >= MODEL.residualAmps) {
        const earth = circuit.parts
          .filter((item) => isSupply(item.type))
          .reduce((sum, item) => sum + size(r.current(`${item.id}:PE`)), 0);
        const body = circuit.parts.some((item) => state.parts[item.id]?.touched);
        trip(part, 'residual', own.test || earth > 0.01 || body ? 'leak' : 'bypass', amps);
      }
    }
  }
  const path = first ? faultPath(circuit, r, first.amps) : 'load';
  if (first) trip(first.part, 'short', path, first.amps);
  if (!changed) {
    for (const part of circuit.parts.filter((item) => isSupply(item.type))) {
      const own = state.parts[part.id]!;
      const amps = worst(['L', 'L1', 'L2', 'L3'].map((id) => r.current(`${part.id}:${id}`)));
      if (own.tripped || amps < MODEL.mainFuseAmps) continue;
      own.tripped = 'short';
      events.push({ kind: 'mainFuse', part: part.id, path: faultPath(circuit, r, amps), amps });
      changed = true;
    }
  }
  return changed;
}

function reactDevices(circuit: Circuit, state: SimState, r: Run, events: SimEvent[]): boolean {
  let changed = false;
  const nominal = MODEL.volts;
  for (const part of circuit.parts) {
    const own = state.parts[part.id]!;
    const set = (patch: Partial<PartState>) => {
      for (const [key, value] of Object.entries(patch) as [keyof PartState, never][]) {
        if (own[key] === value) continue;
        own[key] = value;
        changed = true;
      }
    };
    const damage = (reason: 'overvoltage' | 'overcurrent') => {
      if (own.damaged) return;
      own.damaged = true;
      events.push({ kind: 'damaged', part: part.id, reason });
      changed = true;
    };
    const over = (a: string, b: string, limit: number) => {
      if (size(voltsBetween(r, part, a, b)) > limit) damage('overvoltage');
    };
    switch (part.type) {
      case 'relay':
      case 'contactor':
        set({ energised: size(voltsBetween(r, part, 'A1', 'A2')) > nominal * MODEL.coilPullIn });
        break;
      case 'stepRelay': {
        const energised = size(voltsBetween(r, part, 'A1', 'A2')) > nominal * MODEL.coilPullIn;
        set(energised && !own.energised ? { energised, on: !own.on } : { energised });
        break;
      }
      case 'motion':
        set({ energised: size(voltsBetween(r, part, 'L', 'N')) > nominal * MODEL.coilPullIn });
        break;
      case 'stairTimer': {
        const energised = size(voltsBetween(r, part, 'L', 'N')) > nominal * MODEL.coilPullIn;
        set({ energised });
        if (energised && size(voltsBetween(r, part, 'S', 'N')) > nominal * MODEL.coilPullIn)
          set({ runUntil: state.now + numberParam(part, 'time') });
        break;
      }
      case 'bellTransformer': {
        const primary = voltsBetween(r, part, 'L', 'N');
        const emf = scale([primary[0], primary[1], 0], MODEL.bellVolts / nominal);
        if (size(subtract(emf, own.emf ?? [0, 0, 0])) > 0.05) {
          own.emf = emf;
          changed = true;
        }
        break;
      }
      case 'dimmer': {
        if (!own.on) break;
        const amps = size(r.current(`${part.id}:L-1`));
        if (amps < FLOW_AMPS) break;
        const loadOhms = size(r.volts.get(`${part.id}.1`)!) / amps;
        const target = loadOhms * (100 / numberParam(part, 'level') - 1);
        if (Math.abs(target - (own.seriesR ?? 0)) > 0.5 + target * 0.002) {
          own.seriesR = target;
          changed = true;
        }
        break;
      }
      case 'led': {
        const forward = voltsBetween(r, part, '+', '-');
        if (size(forward) > 60) damage('overvoltage');
        const amps = r.current(`${part.id}:load`)[2];
        if (own.conducting) {
          if (amps > MODEL.ledMaxAmps) damage('overcurrent');
          else if (amps < 0) set({ conducting: false });
        } else if (forward[2] > MODEL.ledVolts && !own.damaged) set({ conducting: true });
        break;
      }
      case 'bell':
        over('1', '2', 24);
        break;
      case 'buzzer':
        over('+', '-', 24);
        break;
      case 'lamp':
      case 'heater':
      case 'socket':
        over('L', 'N', nominal * MODEL.overvoltage);
        break;
      case 'chandelier':
        over('L1', 'N', nominal * MODEL.overvoltage);
        over('L2', 'N', nominal * MODEL.overvoltage);
        break;
      case 'motor6':
        for (const name of WINDINGS)
          over(`${name}1`, `${name}2`, windingVolts(part) * MODEL.overvoltage);
        break;
      default:
    }
  }
  return changed;
}

function readingOf(part: Part, state: PartState, r: Run): Reading {
  const between = (a: string, b: string) => size(voltsBetween(r, part, a, b));
  const make = (voltage: number, current: number, nominal: number, floor = 0.7): Reading => {
    const level = Math.min(1.2, (voltage / nominal) ** 2);
    return {
      voltage,
      current,
      power: voltage * current,
      works: !state.damaged && voltage >= nominal * floor && current > FLOW_AMPS,
      level: state.damaged ? 0 : level,
    };
  };
  const amps = (tag: string) => size(r.current(`${part.id}:${tag}`));
  switch (part.type) {
    case 'lamp':
      return make(between('L', 'N'), amps('load'), MODEL.volts, 0.4);
    case 'chandelier': {
      const one = make(between('L1', 'N'), amps('load1'), MODEL.volts, 0.4);
      const two = make(between('L2', 'N'), amps('load2'), MODEL.volts, 0.4);
      return {
        voltage: Math.max(one.voltage, two.voltage),
        current: one.current + two.current,
        power: one.power + two.power,
        works: one.works || two.works,
        level: (one.works ? 1 : 0) + (two.works ? 2 : 0),
      };
    }
    case 'meter': {
      const voltage = between('li', 'ni');
      const current = amps('li-lo');
      const works = current > FLOW_AMPS && voltage > MODEL.volts * 0.5;
      return { voltage, current, power: voltage * current, works, level: works ? 1 : 0 };
    }
    case 'phaseLamps': {
      const lit = ['L1', 'L2', 'L3'].map((line) => between(line, 'N') > MODEL.volts * 0.5);
      const level = lit.reduce((sum, on, i) => sum + (on ? 2 ** i : 0), 0);
      return {
        voltage: Math.max(...['L1', 'L2', 'L3'].map((line) => between(line, 'N'))),
        current: Math.max(...['L1', 'L2', 'L3'].map(amps)),
        power: 0,
        works: level > 0,
        level,
      };
    }
    case 'socket':
    case 'heater':
      return make(between('L', 'N'), amps('load'), MODEL.volts);
    case 'motor': {
      const phases = ['U', 'V', 'W'].map(amps);
      const strongest = Math.max(...phases);
      const balanced = strongest > 0.05 && Math.min(...phases) > strongest * 0.8;
      return {
        voltage: between('U', 'V'),
        current: strongest,
        power:
          phases.reduce((sum, value) => sum + value * value, 0) *
          ohmsFor(numberParam(part, 'watts') / 3),
        works: balanced,
        level: balanced ? 1 : strongest > 0.05 ? 0.3 : 0,
      };
    }
    case 'motor6': {
      const windings = WINDINGS.map((name) => r.current(`${part.id}:${name}`));
      const phases = windings.map(size);
      const strongest = Math.max(...phases);
      const balanced = strongest > 0.05 && Math.min(...phases) > strongest * 0.8;
      const turning = balanced && size(windings.reduce(add)) < strongest * 0.3;
      const entering = new Map<string, Phasor>();
      const pass = (from: string, to: string, value: Phasor) => {
        entering.set(from, add(entering.get(from) ?? [0, 0, 0], value));
        entering.set(to, subtract(entering.get(to) ?? [0, 0, 0], value));
      };
      WINDINGS.forEach((name, i) => pass(`${name}1`, `${name}2`, windings[i]!));
      for (const [a, b] of platesOf(part)) pass(a, b, r.current(`${part.id}:${a}-${b}`));
      const nominal = windingVolts(part);
      const voltage = Math.max(...WINDINGS.map((name) => between(`${name}1`, `${name}2`)));
      const ohms = (3 * nominal ** 2) / numberParam(part, 'watts');
      return {
        voltage,
        current: worst([...entering.values()]),
        power: phases.reduce((sum, value) => sum + value * value, 0) * ohms,
        works: turning,
        level: turning ? Math.min(1.2, (voltage / nominal) ** 2) : 0,
      };
    }
    case 'bell':
      return make(between('1', '2'), amps('load'), MODEL.bellVolts, 0.6);
    case 'led': {
      const current = r.current(`${part.id}:load`)[2];
      const lit = !state.damaged && state.conducting === true && current > 0.001;
      return {
        voltage: between('+', '-'),
        current: Math.max(0, current),
        power: between('+', '-') * Math.max(0, current),
        works: lit,
        level: lit ? Math.min(1, 0.35 + current / 0.02) : 0,
      };
    }
    case 'buzzer': {
      const direct = voltsBetween(r, part, '+', '-')[2];
      const reading = make(between('+', '-'), amps('load'), 9, 0.4);
      return { ...reading, works: reading.works && direct > 0 };
    }
    default: {
      const poles = poleCurrents(r, part);
      const current = poles.length > 0 ? worst(poles) : 0;
      return { voltage: 0, current, power: 0, works: state.energised === true, level: 0 };
    }
  }
}

function solutionOf(circuit: Circuit, state: SimState, r: Run): Solution {
  const against = (wire: Circuit['wires'][number]) => {
    const [a, b] = [r.volts.get(wire.a)!, r.volts.get(wire.b)!];
    const [re, im, direct] = r.current(`wire:${wire.id}`);
    if (Math.abs(direct) > Math.hypot(re, im)) return direct < 0;
    return re * (a[0] + b[0]) + im * (a[1] + b[1]) < 0;
  };
  const lowVoltageLive = (ref: string) => {
    const value = r.volts.get(ref)!;
    return Math.hypot(value[0], value[1]) > LIVE_VOLTS;
  };
  return {
    volts: Object.fromEntries(r.volts),
    wires: Object.fromEntries(
      circuit.wires.map((wire) => {
        const amps = size(r.current(`wire:${wire.id}`));
        const flows = amps >= FLOW_AMPS;
        return [
          wire.id,
          {
            amps: flows ? amps : 0,
            live: lowVoltageLive(wire.a),
            ...(flows && against(wire) ? { back: true } : {}),
          },
        ];
      }),
    ),
    readings: Object.fromEntries(
      circuit.parts.map((part) => [part.id, readingOf(part, state.parts[part.id] ?? {}, r)]),
    ),
    currents: Object.fromEntries(
      circuit.parts
        .filter((part) => isSupply(part.type))
        .flatMap((part) =>
          specOf(part).terminals.map((terminal) => [
            `${part.id}.${terminal.id}`,
            size(r.current(`${part.id}:${terminal.id}`)),
          ]),
        ),
    ),
  };
}

const cloneState = (circuit: Circuit, state: SimState): SimState => ({
  now: state.now,
  parts: Object.fromEntries(
    circuit.parts.map((part) => [part.id, { ...(state.parts[part.id] ?? initialPartState(part)) }]),
  ),
});

export function soundCircuit(circuit: Circuit): Circuit {
  const refs = new Set(
    circuit.parts.flatMap((part) =>
      specOf(part).terminals.map((terminal) => `${part.id}.${terminal.id}`),
    ),
  );
  const wires = circuit.wires.filter(
    (wire) => refs.has(wire.a) && refs.has(wire.b) && wire.a !== wire.b,
  );
  return wires.length === circuit.wires.length ? circuit : { ...circuit, wires };
}

export function simulate(input: Circuit, previous?: SimState): SimResult {
  const circuit = soundCircuit(input);
  const state = cloneState(circuit, previous ?? initialState(circuit));
  const events: SimEvent[] = [];
  const flips = new Map<string, number>();
  let r = run(circuit, state);
  for (let round = 0; round < SOLVE_ROUNDS; round += 1) {
    const coils = circuit.parts.map((part) => state.parts[part.id]!.energised);
    const protection = reactProtection(circuit, state, r, events);
    const devices = protection ? false : reactDevices(circuit, state, r, events);
    if (!protection && !devices) break;
    r = run(circuit, state);
    circuit.parts.forEach((part, i) => {
      if (state.parts[part.id]!.energised !== coils[i])
        flips.set(part.id, (flips.get(part.id) ?? 0) + 1);
    });
    const restless = [...flips].find(([, count]) => count > 6);
    if (restless) {
      events.push({ kind: 'chatter', part: restless[0] });
      break;
    }
  }
  return { state, solution: solutionOf(circuit, state, r), events };
}

function poleAmps(part: Part, solution: Solution): number[] {
  return polesOf(part.type).map(([a, b]) => {
    const va = solution.volts[`${part.id}.${a}`];
    const vb = solution.volts[`${part.id}.${b}`];
    if (!va || !vb) return 0;
    return size(subtract(va, vb)) / MODEL.contactOhms;
  });
}

export function overloads(
  circuit: Circuit,
  result: SimResult,
): { part: string; amps: number; rating: number; certain: boolean }[] {
  return circuit.parts
    .filter((part) => isOvercurrent(part.type) && closedNow(result.state.parts[part.id] ?? {}))
    .flatMap((part) => {
      const amps = result.solution.readings[part.id]!.current;
      const rating = ratingOf(part);
      if (part.type === 'motorSwitch')
        return amps > rating ? [{ part: part.id, amps, rating, certain: true }] : [];
      return amps > rating * MODEL.noTripFactor
        ? [{ part: part.id, amps, rating, certain: amps > rating * MODEL.tripFactor }]
        : [];
    });
}

export function dcLeaks(
  circuit: Circuit,
  result: SimResult,
): { part: string; type: 'AC' | 'A'; amps: number }[] {
  if (!hasDcLeak(circuit)) return [];
  const clean = soundCircuit(circuit);
  const closed = clean.parts.filter(
    (part) =>
      isResidual(part.type) &&
      closedNow(result.state.parts[part.id] ?? {}) &&
      param(part, 'type') !== 'B',
  );
  if (closed.length === 0) return [];
  const r = run(clean, result.state, true);
  const rAc = run(clean, result.state, false);
  return closed.flatMap((part) => {
    const type = param(part, 'type') === 'AC' ? 'AC' : 'A';
    const { dc } = residualShares(r, rAc, part);
    const blocked = type === 'AC' ? dc >= FLOW_AMPS : dc > MODEL.dcLimitAmps;
    return blocked ? [{ part: part.id, type, amps: dc }] : [];
  });
}

export function phaseLosses(circuit: Circuit, result: SimResult): { part: string; amps: number }[] {
  return circuit.parts
    .filter((part) => part.type === 'motorSwitch' && closedNow(result.state.parts[part.id] ?? {}))
    .flatMap((part) => {
      const currents = poleAmps(part, result.solution);
      const carrying = currents.some((amps) => amps >= FLOW_AMPS);
      const empty = currents.some((amps) => amps < FLOW_AMPS);
      return carrying && empty ? [{ part: part.id, amps: Math.max(...currents) }] : [];
    });
}

export function advance(circuit: Circuit, previous: SimState, seconds: number): SimResult {
  const before = simulate(circuit, previous);
  const state = before.state;
  state.now += seconds;
  const events = [...before.events];
  const hot = new Map<string, TripCause>();
  for (const item of overloads(circuit, before)) if (item.certain) hot.set(item.part, 'overload');
  for (const item of phaseLosses(circuit, before)) hot.set(item.part, 'phaseLoss');
  for (const part of circuit.parts) {
    const own = state.parts[part.id]!;
    const cause = hot.get(part.id);
    if (!cause) {
      if (own.heat) own.heat = Math.max(0, own.heat - seconds);
      continue;
    }
    own.heat = (own.heat ?? 0) + seconds;
    if (own.heat >= MODEL.overloadSeconds) {
      const amps = before.solution.readings[part.id]!.current;
      own.tripped = cause;
      own.heat = 0;
      events.push({ kind: 'trip', part: part.id, cause, path: 'load', amps });
    }
  }
  const after = simulate(circuit, state);
  return { ...after, events: [...events, ...after.events] };
}

export function isWaiting(circuit: Circuit, result: SimResult): boolean {
  const { state } = result;
  return (
    overloads(circuit, result).some((item) => item.certain) ||
    phaseLosses(circuit, result).length > 0 ||
    circuit.parts.some((part) => {
      const own = state.parts[part.id] ?? {};
      return (
        (own.heat ?? 0) > 0 || (own.motionUntil ?? 0) > state.now || (own.runUntil ?? 0) > state.now
      );
    })
  );
}

export type Action =
  | { kind: 'toggle'; part: string; second?: boolean }
  | { kind: 'press'; part: string; down: boolean }
  | { kind: 'test'; part: string }
  | { kind: 'motion'; part: string }
  | { kind: 'touch'; part: string }
  | { kind: 'repair'; part: string };

export function act(circuit: Circuit, previous: SimState, action: Action): SimResult {
  const state = cloneState(circuit, previous);
  const part = circuit.parts.find((item) => item.id === action.part);
  if (!part) return simulate(circuit, state);
  const own = state.parts[part.id]!;
  switch (action.kind) {
    case 'toggle':
      if (own.tripped) {
        own.tripped = undefined;
        own.on = true;
      } else if (action.second) own.on2 = !own.on2;
      else own.on = !own.on;
      break;
    case 'press':
      own.pressed = action.down;
      break;
    case 'touch':
      own.touched = !own.touched;
      break;
    case 'motion':
      own.motionUntil = state.now + numberParam(part, 'hold');
      break;
    case 'repair':
      own.damaged = false;
      own.tripped = undefined;
      own.conducting = false;
      if (isProtective(part.type)) own.on = true;
      break;
    case 'test': {
      own.test = true;
      const result = simulate(circuit, state);
      const after = result.state.parts[part.id]!;
      after.test = false;
      return { ...result, state: result.state };
    }
    default:
  }
  return simulate(circuit, state);
}

export { splitRef };
