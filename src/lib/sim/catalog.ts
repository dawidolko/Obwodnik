/*
 * The catalogue of parts: size on the board, terminals with their position,
 * the side a wire leaves from and the printed mark, default parameters and
 * the allowed values of each. Sizes are board units, terminals sit on a
 * 10-unit grid so the wire router can work on the same grid.
 *
 * `role` says what the terminal is meant for and drives the automatic wire
 * colour and the diagnostics. Terminal marks are those printed on real parts
 * where makers agree; for timers and sensors marks differ between makers.
 * JOINTS: The size and terminals of one part. All parts of a type are alike except the connector, whose width
 * and terminals follow its number of ways.
 */
import type { Params, Part, PartType } from './types.ts';

export type Side = 'up' | 'down' | 'left' | 'right';
export type TerminalRole = 'line' | 'switched' | 'neutral' | 'earth' | 'signal' | 'plus' | 'minus';

export interface Terminal {
  id: string;
  mark: string;
  x: number;
  y: number;
  side: Side;
  role: TerminalRole;
}

export interface ParamSpec {
  default: string | number;
  options: (string | number)[];
  unit?: string;
}

export type Group =
  'supply' | 'protection' | 'joining' | 'switching' | 'loads' | 'automation' | 'lowVoltage';

export interface PartSpec {
  group: Group;
  prefix: string;
  w: number;
  h: number;
  din?: boolean;
  terminals: Terminal[];
  params: Record<string, ParamSpec>;
}

const t = (
  id: string,
  mark: string,
  x: number,
  y: number,
  side: Side,
  role: TerminalRole,
): Terminal => ({ id, mark, x, y, side, role });

const down = (y: number) => (id: string, mark: string, x: number, role: TerminalRole) =>
  t(id, mark, x, y, 'down', role);
const up = (id: string, mark: string, x: number, role: TerminalRole) =>
  t(id, mark, x, 0, 'up', role);

const bottom130 = down(130);

const breakerParams = (rating: number): Record<string, ParamSpec> => ({
  curve: { default: 'B', options: ['B', 'C'] },
  rating: { default: rating, options: [6, 10, 13, 16, 20, 25, 32], unit: 'A' },
});

const threePoleTerminals: Terminal[] = [
  up('i1', '1', 30, 'line'),
  up('i2', '3', 90, 'line'),
  up('i3', '5', 150, 'line'),
  bottom130('o1', '2', 30, 'line'),
  bottom130('o2', '4', 90, 'line'),
  bottom130('o3', '6', 150, 'line'),
];

const busTerminals = (role: TerminalRole, mark: string) =>
  [1, 2, 3, 4, 5, 6].map((n) => t(String(n), mark, 20 + (n - 1) * 40, 40, 'down', role));

const jointTerminals = (ways: number) =>
  Array.from({ length: ways }, (_, i) =>
    t(String(i + 1), String(i + 1), 20 + i * 40, 50, 'down', 'switched'),
  );

export const CATALOG: Record<PartType, PartSpec> = {
  supply1: {
    group: 'supply',
    prefix: 'X',
    w: 160,
    h: 80,
    terminals: [
      t('L', 'L', 30, 80, 'down', 'line'),
      t('N', 'N', 80, 80, 'down', 'neutral'),
      t('PE', 'PE', 130, 80, 'down', 'earth'),
    ],
    params: {},
  },
  supply3: {
    group: 'supply',
    prefix: 'X',
    w: 260,
    h: 80,
    terminals: [
      t('L1', 'L1', 30, 80, 'down', 'line'),
      t('L2', 'L2', 80, 80, 'down', 'line'),
      t('L3', 'L3', 130, 80, 'down', 'line'),
      t('N', 'N', 180, 80, 'down', 'neutral'),
      t('PE', 'PE', 230, 80, 'down', 'earth'),
    ],
    params: {},
  },
  isolator: {
    group: 'protection',
    prefix: 'Q',
    w: 120,
    h: 130,
    din: true,
    terminals: [
      up('li', '1', 30, 'line'),
      up('ni', '3', 90, 'neutral'),
      bottom130('lo', '2', 30, 'line'),
      bottom130('no', '4', 90, 'neutral'),
    ],
    params: {},
  },
  mcb: {
    group: 'protection',
    prefix: 'F',
    w: 60,
    h: 130,
    din: true,
    terminals: [up('i1', '1', 30, 'line'), bottom130('o1', '2', 30, 'line')],
    params: breakerParams(16),
  },
  mcb3: {
    group: 'protection',
    prefix: 'F',
    w: 180,
    h: 130,
    din: true,
    terminals: threePoleTerminals,
    params: breakerParams(16),
  },
  motorSwitch: {
    group: 'protection',
    prefix: 'Q',
    w: 180,
    h: 130,
    din: true,
    terminals: threePoleTerminals,
    params: { setting: { default: 3.4, options: [1.1, 2.2, 3.4, 4.4, 6, 10, 18], unit: 'A' } },
  },
  fuse: {
    group: 'protection',
    prefix: 'F',
    w: 60,
    h: 130,
    din: true,
    terminals: [up('i1', '1', 30, 'line'), bottom130('o1', '2', 30, 'line')],
    params: { rating: { default: 16, options: [6, 10, 16, 20, 25], unit: 'A' } },
  },
  rcd2: {
    group: 'protection',
    prefix: 'F',
    w: 120,
    h: 130,
    din: true,
    terminals: [
      up('li', '1', 30, 'line'),
      up('ni', 'N', 90, 'neutral'),
      bottom130('lo', '2', 30, 'line'),
      bottom130('no', 'N', 90, 'neutral'),
    ],
    params: { type: { default: 'A', options: ['AC', 'A', 'B'] } },
  },
  rcd4: {
    group: 'protection',
    prefix: 'F',
    w: 240,
    h: 130,
    din: true,
    terminals: [
      up('i1', '1', 30, 'line'),
      up('i2', '3', 90, 'line'),
      up('i3', '5', 150, 'line'),
      up('ni', 'N', 210, 'neutral'),
      bottom130('o1', '2', 30, 'line'),
      bottom130('o2', '4', 90, 'line'),
      bottom130('o3', '6', 150, 'line'),
      bottom130('no', 'N', 210, 'neutral'),
    ],
    params: { type: { default: 'A', options: ['AC', 'A', 'B'] } },
  },
  meter: {
    group: 'supply',
    prefix: 'P',
    w: 180,
    h: 130,
    din: true,
    terminals: [
      up('li', 'L', 30, 'line'),
      up('ni', 'N', 150, 'neutral'),
      bottom130('lo', "L'", 30, 'line'),
      bottom130('no', "N'", 150, 'neutral'),
    ],
    params: {},
  },
  spd: {
    group: 'protection',
    prefix: 'F',
    w: 120,
    h: 130,
    din: true,
    terminals: [
      up('L', 'L', 30, 'line'),
      up('N', 'N', 90, 'neutral'),
      bottom130('PE', 'PE', 60, 'earth'),
    ],
    params: {},
  },
  phaseLamps: {
    group: 'automation',
    prefix: 'H',
    w: 180,
    h: 130,
    din: true,
    terminals: [
      up('L1', 'L1', 30, 'line'),
      up('L2', 'L2', 90, 'line'),
      up('L3', 'L3', 150, 'line'),
      bottom130('N', 'N', 90, 'neutral'),
    ],
    params: {},
  },
  busN: {
    group: 'joining',
    prefix: 'N',
    w: 240,
    h: 40,
    terminals: busTerminals('neutral', 'N'),
    params: {},
  },
  busPE: {
    group: 'joining',
    prefix: 'PE',
    w: 240,
    h: 40,
    terminals: busTerminals('earth', 'PE'),
    params: {},
  },
  rail: {
    group: 'joining',
    prefix: 'TH',
    w: 600,
    h: 130,
    terminals: [],
    params: {},
  },
  joint: {
    group: 'joining',
    prefix: 'Z',
    w: 120,
    h: 50,
    terminals: jointTerminals(3),
    params: { ways: { default: 3, options: [2, 3, 4, 5, 8] } },
  },
  switch1: {
    group: 'switching',
    prefix: 'S',
    w: 90,
    h: 110,
    terminals: [t('L', 'L', 20, 110, 'down', 'line'), t('1', '↓', 70, 110, 'down', 'switched')],
    params: {},
  },
  switch2: {
    group: 'switching',
    prefix: 'S',
    w: 120,
    h: 110,
    terminals: [
      t('L', 'L', 20, 110, 'down', 'line'),
      t('1', '1', 60, 110, 'down', 'switched'),
      t('2', '2', 100, 110, 'down', 'switched'),
    ],
    params: {},
  },
  switchTwoWay: {
    group: 'switching',
    prefix: 'S',
    w: 120,
    h: 110,
    terminals: [
      t('P', 'P', 20, 110, 'down', 'line'),
      t('1', '1', 60, 110, 'down', 'switched'),
      t('2', '2', 100, 110, 'down', 'switched'),
    ],
    params: {},
  },
  switchInter: {
    group: 'switching',
    prefix: 'S',
    w: 160,
    h: 110,
    terminals: [
      t('1', '1', 20, 110, 'down', 'switched'),
      t('2', '2', 60, 110, 'down', 'switched'),
      t('3', '3', 100, 110, 'down', 'switched'),
      t('4', '4', 140, 110, 'down', 'switched'),
    ],
    params: {},
  },
  push: {
    group: 'switching',
    prefix: 'S',
    w: 90,
    h: 110,
    terminals: [t('1', '1', 20, 110, 'down', 'line'), t('2', '2', 70, 110, 'down', 'switched')],
    params: {},
  },
  dimmer: {
    group: 'switching',
    prefix: 'S',
    w: 90,
    h: 110,
    terminals: [t('L', 'L', 20, 110, 'down', 'line'), t('1', '↓', 70, 110, 'down', 'switched')],
    params: { level: { default: 50, options: [20, 35, 50, 75, 100], unit: '%' } },
  },
  motion: {
    group: 'automation',
    prefix: 'B',
    w: 120,
    h: 110,
    terminals: [
      t('L', 'L', 20, 110, 'down', 'line'),
      t('N', 'N', 60, 110, 'down', 'neutral'),
      t('O', "L'", 100, 110, 'down', 'switched'),
    ],
    params: { hold: { default: 10, options: [5, 10, 30], unit: 's' } },
  },
  socket: {
    group: 'loads',
    prefix: 'XS',
    w: 130,
    h: 140,
    terminals: [
      t('L', 'L', 20, 140, 'down', 'line'),
      t('PE', 'PE', 60, 140, 'down', 'earth'),
      t('N', 'N', 110, 140, 'down', 'neutral'),
    ],
    params: {
      device: { default: 'lamp', options: ['none', 'lamp', 'laptop', 'kettle', 'heaters'] },
      fault: { default: 'none', options: ['none', 'leak', 'short', 'leakDc', 'leakDcSmall'] },
    },
  },
  lamp: {
    group: 'loads',
    prefix: 'E',
    w: 130,
    h: 130,
    terminals: [
      up('L', 'L', 20, 'switched'),
      up('PE', 'PE', 60, 'earth'),
      up('N', 'N', 110, 'neutral'),
    ],
    params: { watts: { default: 60, options: [10, 60, 100], unit: 'W' } },
  },
  chandelier: {
    group: 'loads',
    prefix: 'E',
    w: 180,
    h: 150,
    terminals: [
      up('L1', 'L1', 20, 'switched'),
      up('L2', 'L2', 60, 'switched'),
      up('PE', 'PE', 110, 'earth'),
      up('N', 'N', 160, 'neutral'),
    ],
    params: { watts: { default: 40, options: [10, 40, 60], unit: 'W' } },
  },
  heater: {
    group: 'loads',
    prefix: 'E',
    w: 150,
    h: 150,
    terminals: [
      t('L', 'L', 20, 150, 'down', 'line'),
      t('PE', 'PE', 70, 150, 'down', 'earth'),
      t('N', 'N', 130, 150, 'down', 'neutral'),
    ],
    params: {
      watts: { default: 2000, options: [1500, 2000, 3500], unit: 'W' },
      fault: { default: 'none', options: ['none', 'leak', 'short', 'leakDc', 'leakDcSmall'] },
    },
  },
  motor: {
    group: 'loads',
    prefix: 'M',
    w: 190,
    h: 130,
    terminals: [
      up('U', 'U', 20, 'line'),
      up('V', 'V', 70, 'line'),
      up('W', 'W', 120, 'line'),
      up('PE', 'PE', 170, 'earth'),
    ],
    params: { watts: { default: 1500, options: [750, 1500, 3000], unit: 'W' } },
  },
  motor6: {
    group: 'loads',
    prefix: 'M',
    w: 240,
    h: 150,
    terminals: [
      up('W2', 'W2', 30, 'line'),
      up('U2', 'U2', 80, 'line'),
      up('V2', 'V2', 130, 'line'),
      t('U1', 'U1', 30, 150, 'down', 'line'),
      t('V1', 'V1', 80, 150, 'down', 'line'),
      t('W1', 'W1', 130, 150, 'down', 'line'),
      t('PE', 'PE', 200, 150, 'down', 'earth'),
    ],
    params: {
      watts: { default: 1500, options: [750, 1500, 3000], unit: 'W' },
      plate: { default: '400/690', options: ['400/690', '230/400'], unit: 'V' },
      links: { default: 'none', options: ['none', 'star', 'delta'] },
    },
  },
  relay: {
    group: 'automation',
    prefix: 'K',
    w: 180,
    h: 130,
    din: true,
    terminals: [
      up('A1', 'A1', 30, 'switched'),
      up('11', '11', 90, 'line'),
      bottom130('A2', 'A2', 30, 'neutral'),
      bottom130('12', '12', 90, 'switched'),
      bottom130('14', '14', 150, 'switched'),
    ],
    params: {},
  },
  stairTimer: {
    group: 'automation',
    prefix: 'K',
    w: 120,
    h: 130,
    din: true,
    terminals: [
      up('L', 'L', 30, 'line'),
      up('N', 'N', 90, 'neutral'),
      bottom130('S', 'S', 30, 'signal'),
      bottom130('O', '↑', 90, 'switched'),
    ],
    params: { time: { default: 20, options: [10, 20, 60], unit: 's' } },
  },
  stepRelay: {
    group: 'automation',
    prefix: 'K',
    w: 120,
    h: 130,
    din: true,
    terminals: [
      up('A1', 'A1', 30, 'switched'),
      up('1', '1', 90, 'line'),
      bottom130('A2', 'A2', 30, 'neutral'),
      bottom130('2', '2', 90, 'switched'),
    ],
    params: {},
  },
  contactor: {
    group: 'automation',
    prefix: 'K',
    w: 360,
    h: 130,
    din: true,
    terminals: [
      up('A1', 'A1', 30, 'switched'),
      up('1', '1', 90, 'line'),
      up('3', '3', 150, 'line'),
      up('5', '5', 210, 'line'),
      up('13', '13', 270, 'line'),
      up('21', '21', 330, 'switched'),
      bottom130('A2', 'A2', 30, 'neutral'),
      bottom130('2', '2', 90, 'line'),
      bottom130('4', '4', 150, 'line'),
      bottom130('6', '6', 210, 'line'),
      bottom130('14', '14', 270, 'switched'),
      bottom130('22', '22', 330, 'switched'),
    ],
    params: {},
  },
  bellTransformer: {
    group: 'automation',
    prefix: 'T',
    w: 120,
    h: 130,
    din: true,
    terminals: [
      up('L', 'L', 30, 'line'),
      up('N', 'N', 90, 'neutral'),
      bottom130('s1', '8 V', 30, 'signal'),
      bottom130('s2', '8 V', 90, 'signal'),
    ],
    params: {},
  },
  bell: {
    group: 'loads',
    prefix: 'P',
    w: 110,
    h: 110,
    terminals: [up('1', '1', 30, 'signal'), up('2', '2', 80, 'signal')],
    params: {},
  },
  battery: {
    group: 'lowVoltage',
    prefix: 'G',
    w: 130,
    h: 90,
    terminals: [up('+', '+', 30, 'plus'), up('-', '−', 100, 'minus')],
    params: { volts: { default: 9, options: [4.5, 9], unit: 'V' } },
  },
  resistor: {
    group: 'lowVoltage',
    prefix: 'R',
    w: 120,
    h: 40,
    terminals: [t('1', '1', 0, 20, 'left', 'plus'), t('2', '2', 120, 20, 'right', 'plus')],
    params: { ohms: { default: 470, options: [100, 220, 330, 470, 1000, 2200], unit: 'Ω' } },
  },
  led: {
    group: 'lowVoltage',
    prefix: 'D',
    w: 80,
    h: 100,
    terminals: [t('+', '+', 20, 100, 'down', 'plus'), t('-', '−', 60, 100, 'down', 'minus')],
    params: { colour: { default: 'red', options: ['red', 'green', 'yellow'] } },
  },
  button: {
    group: 'lowVoltage',
    prefix: 'S',
    w: 100,
    h: 70,
    terminals: [t('1', '1', 20, 70, 'down', 'plus'), t('2', '2', 80, 70, 'down', 'plus')],
    params: {},
  },
  buzzer: {
    group: 'lowVoltage',
    prefix: 'P',
    w: 90,
    h: 90,
    terminals: [up('+', '+', 20, 'plus'), up('-', '−', 70, 'minus')],
    params: {},
  },
};

const JOINTS = new Map<number, PartSpec>();
export function specOf(part: Pick<Part, 'type' | 'params'>): PartSpec {
  const spec = CATALOG[part.type];
  const ways = Number(part.params.ways);
  if (part.type !== 'joint' || !ways || ways === spec.terminals.length) return spec;
  if (!JOINTS.has(ways))
    JOINTS.set(ways, { ...spec, w: ways * 40, terminals: jointTerminals(ways) });
  return JOINTS.get(ways)!;
}

export const PART_TYPES = Object.keys(CATALOG) as PartType[];

export const GROUPS: Group[] = [
  'supply',
  'protection',
  'joining',
  'switching',
  'loads',
  'automation',
  'lowVoltage',
];

export const WIRE_SIZES = [1, 1.5, 2.5, 4, 6];
export const WIRE_LENGTHS = [1, 5, 10, 20, 30, 40, 60, 80, 100];

export const DEVICE_WATTS: Record<string, number> = {
  none: 0,
  lamp: 40,
  laptop: 65,
  kettle: 2200,
  heaters: 5000,
};

export function defaultParams(type: PartType): Params {
  return Object.fromEntries(
    Object.entries(CATALOG[type].params).map(([key, spec]) => [key, spec.default]),
  );
}

export function param(part: Part, key: string): string | number {
  return part.params[key] ?? CATALOG[part.type].params[key]?.default ?? '';
}

export function numberParam(part: Part, key: string): number {
  return Number(param(part, key));
}

export function splitRef(ref: string): [part: string, terminal: string] {
  const dot = ref.indexOf('.');
  return [ref.slice(0, dot), ref.slice(dot + 1)];
}

export function terminalOf(part: Part, id: string): Terminal | undefined {
  return specOf(part).terminals.find((terminal) => terminal.id === id);
}
