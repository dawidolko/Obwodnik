/*
 * The data model of a circuit, shared by the simulation, the drawings, the
 * lessons and the bench. A circuit is plain JSON: parts with a position and
 * parameters, and wires between two terminals written as "partId.terminal".
 * What changes while the circuit runs (lever positions, tripped breakers,
 * timers) lives apart in SimState, so undo and sharing never carry it.
 * turn, flip: How the part lies, for the drawing only: quarter turns clockwise after an optional mirroring.
 * m: The length in metres. Without it the wire has the usual one of the model.
 * via: Corners set by hand, from the end `a` to the end `b`. Without them the wire finds its own way.
 * wires: `back` when the current runs from the second end of the wire to the first.
 */
export type PartType =
  | 'supply1'
  | 'supply3'
  | 'isolator'
  | 'mcb'
  | 'mcb3'
  | 'motorSwitch'
  | 'fuse'
  | 'rcd2'
  | 'rcd4'
  | 'meter'
  | 'spd'
  | 'phaseLamps'
  | 'busN'
  | 'busPE'
  | 'rail'
  | 'joint'
  | 'switch1'
  | 'switch2'
  | 'switchTwoWay'
  | 'switchInter'
  | 'push'
  | 'dimmer'
  | 'motion'
  | 'socket'
  | 'lamp'
  | 'chandelier'
  | 'heater'
  | 'motor'
  | 'motor6'
  | 'relay'
  | 'stairTimer'
  | 'stepRelay'
  | 'contactor'
  | 'bellTransformer'
  | 'bell'
  | 'battery'
  | 'resistor'
  | 'led'
  | 'button'
  | 'buzzer';

export type WireColor = 'brown' | 'black' | 'grey' | 'blue' | 'gy' | 'red';

export type Params = Record<string, string | number>;

export interface Part {
  id: string;
  type: PartType;
  x: number;
  y: number;
  params: Params;
  turn?: 1 | 2 | 3;
  flip?: true;
}

export interface Wire {
  id: string;
  a: string;
  b: string;
  color: WireColor;
  mm2: number;
  m?: number;
  via?: [x: number, y: number][];
}

export interface Circuit {
  parts: Part[];
  wires: Wire[];
}

export type TripCause = 'short' | 'overload' | 'residual' | 'phaseLoss';

export interface PartState {
  on?: boolean;
  on2?: boolean;
  tripped?: TripCause;
  pressed?: boolean;
  test?: boolean;
  touched?: boolean;
  motionUntil?: number;
  runUntil?: number;
  energised?: boolean;
  damaged?: boolean;
  heat?: number;
  seriesR?: number;
  emf?: Phasor;
  conducting?: boolean;
}

export interface SimState {
  now: number;
  parts: Record<string, PartState>;
}

export type Phasor = [re: number, im: number, dc: number];

export interface Reading {
  voltage: number;
  current: number;
  power: number;
  works: boolean;
  level: number;
}

export interface Solution {
  volts: Record<string, Phasor>;
  wires: Record<string, { amps: number; live: boolean; back?: boolean }>;
  readings: Record<string, Reading>;
  currents: Record<string, number>;
}

export type SimEvent =
  | { kind: 'trip'; part: string; cause: TripCause; path: FaultPath; amps: number }
  | { kind: 'mainFuse'; part: string; path: FaultPath; amps: number }
  | { kind: 'damaged'; part: string; reason: 'overvoltage' | 'overcurrent' }
  | { kind: 'chatter'; part: string };

export type FaultPath = 'LN' | 'LPE' | 'LL' | 'load' | 'leak' | 'bypass';

export interface SimResult {
  state: SimState;
  solution: Solution;
  events: SimEvent[];
}

export type Severity = 'danger' | 'warning' | 'info' | 'ok';

export interface Diagnosis {
  code: string;
  severity: Severity;
  parts: string[];
  values?: Record<string, string | number>;
}
