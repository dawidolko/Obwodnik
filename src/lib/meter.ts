/*
 * A virtual multifunction meter. Two leads stand on two terminals of a
 * circuit, the dial chooses the test, and the reading is worked out from the
 * same network of resistors the simulation uses. A hidden fault changes that
 * network without changing the drawing: a broken or bad wire, a leak through
 * the insulation, a residual-current device that is too slow.
 */
import { network, simulate, type Circuit, type SimState } from './sim/index.ts';
import { buildNets, everyContact, supplyTerminals } from './sim/nets.ts';
import { type Branch, GROUND, solve } from './sim/solver.ts';

export type Dial = 'volts' | 'continuity' | 'insulation' | 'loop' | 'rcd';
export const DIALS: Dial[] = ['volts', 'continuity', 'insulation', 'loop', 'rcd'];

export interface HiddenFault {
  cut?: string[];
  ohms?: Record<string, number>;
  leak?: { a: string; b: string; ohms: number };
  rcd?: { ms: number; ma: number };
}

export interface MeterReading {
  dial: Dial;
  value: number;
  /* Above the range of the meter: an open circuit or insulation better than it can show. */
  over: boolean;
  ma?: number;
  /* The test needs mains voltage on the leads and there is none. */
  dead?: boolean;
}

export const INSULATION_TOP = 500e6;
export const CONTINUITY_TOP = 2000;
const HEALTHY = { ms: 28, ma: 21 };
const LOADS = ['load', 'load1', 'load2', 'coil', 'sense', 'U', 'V', 'W', 'sec', 'fault'];

function branchesOf(
  circuit: Circuit,
  state: SimState,
  fault: HiddenFault,
  mains: 'on' | 'off' | 'still',
  loads: boolean,
): Branch[] {
  const supplies = new Set(
    circuit.parts.filter((part) => part.type.startsWith('supply')).map((part) => part.id),
  );
  const list: Branch[] = [];
  for (const [name, branch] of network(circuit, state)) {
    const [owner = '', tag = ''] = name.split(':');
    if (owner === 'wire' && fault.cut?.includes(tag)) continue;
    if (supplies.has(owner) && mains === 'off') continue;
    if (!loads && LOADS.includes(tag)) continue;
    const ohms = owner === 'wire' ? (fault.ohms?.[tag] ?? branch.ohms) : branch.ohms;
    list.push({ ...branch, ohms, emf: mains === 'on' ? branch.emf : undefined });
  }
  if (fault.leak) list.push(fault.leak);
  return list;
}

function voltsBetween(branches: Branch[], a: string, b: string): number {
  const volts = solve([...branches, { a, b: GROUND, ohms: 1e9 }, { a: b, b: GROUND, ohms: 1e9 }]);
  const [p, q] = [volts.get(a) ?? [0, 0, 0], volts.get(b) ?? [0, 0, 0]];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

/*
 * A test voltage of 1 V behind 1 ohm. The scale keeps megohms far below the
 * solver's own leak. With the supply in the circuit the ground is the star
 * point of the transformer, so the second lead must not be tied to it.
 */
function ohmsBetween(branches: Branch[], a: string, b: string, grounded = false): number {
  if (a === b) return 0;
  const scale = 1e-3;
  const volts = solve([
    ...branches.map((branch) => ({ ...branch, ohms: branch.ohms * scale })),
    { a, b, ohms: 1, emf: [1, 0, 0] },
    { a: b, b: GROUND, ohms: grounded ? 1e9 : 1e-6 },
  ]);
  const v = volts.get(a)![0] - volts.get(b)![0];
  return v / Math.max(1 - v, 1e-15) / scale;
}

export function measure(
  circuit: Circuit,
  state: SimState,
  dial: Dial,
  a: string,
  b: string,
  fault: HiddenFault = {},
): MeterReading {
  const live = () => voltsBetween(branchesOf(circuit, state, fault, 'on', true), a, b);
  if (dial === 'volts') return { dial, value: live(), over: false };
  if (dial === 'continuity') {
    const value = ohmsBetween(branchesOf(circuit, state, fault, 'off', true), a, b);
    return { dial, value, over: value > CONTINUITY_TOP };
  }
  if (dial === 'insulation') {
    const value = ohmsBetween(branchesOf(circuit, state, fault, 'off', false), a, b);
    return { dial, value, over: value > INSULATION_TOP };
  }
  if (live() < 100) return { dial, value: 0, over: false, dead: true };
  const loop = ohmsBetween(branchesOf(circuit, state, fault, 'still', false), a, b, true);
  if (dial === 'loop') return { dial, value: loop, over: loop > CONTINUITY_TOP };
  /* The test current must leave through PE: between L and N it comes back and nothing trips. */
  const { earths } = supplyTerminals(circuit);
  const nets = buildNets(circuit, everyContact);
  const toEarth = nets.has(a, earths) !== nets.has(b, earths) && loop < CONTINUITY_TOP;
  const device = toEarth && circuit.parts.some((part) => part.type.startsWith('rcd'));
  const { ms, ma } = fault.rcd ?? HEALTHY;
  return { dial, value: device ? ms : 0, ma: device ? ma : undefined, over: !device || ms > 300 };
}

/* The state the test starts in: everything at rest, the listed switches on. */
export function stateWith(circuit: Circuit, on: string[] = []): SimState {
  const { state } = simulate(circuit);
  for (const id of on) state.parts[id] = { ...state.parts[id], on: !state.parts[id]?.on };
  return simulate(circuit, state).state;
}

const digits = (value: number, lang: string) =>
  value.toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    maximumFractionDigits: value < 10 ? 2 : value < 100 ? 1 : 0,
  });

export function readingText(reading: MeterReading, lang: string): string {
  const { dial, value, over, dead, ma } = reading;
  if (dead) return lang === 'pl' ? 'brak napięcia' : 'no voltage';
  if (dial === 'volts') return `${digits(value < 0.5 ? 0 : value, lang)} V`;
  if (dial === 'continuity') return over ? 'OL' : `${digits(value, lang)} Ω`;
  if (dial === 'insulation')
    return over ? '> 500 MΩ' : value < 1000 ? '0 MΩ' : `${digits(value / 1e6, lang)} MΩ`;
  if (dial === 'loop') return over ? 'OL' : `${digits(value, lang)} Ω`;
  if (ma === undefined || over) return lang === 'pl' ? 'nie wyłącza' : 'does not trip';
  return `${digits(ma, lang)} mA, ${digits(value, lang)} ms`;
}
