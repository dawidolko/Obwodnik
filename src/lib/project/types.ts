/*
 * A flat with its installation, as plain data in centimetres: rooms are
 * rectangles, everything else stands at a point. It is what gets saved,
 * undone, shared and printed.
 */
export const ROOM_KINDS = ['living', 'kitchen', 'bathroom', 'bedroom', 'hall', 'outside'] as const;
export type RoomKind = (typeof ROOM_KINDS)[number];

export interface Room {
  id: string;
  kind: RoomKind;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
/* A door or a window in a wall: its middle, its width and the way of the wall. */
export interface Opening {
  id: string;
  kind: 'door' | 'window';
  x: number;
  y: number;
  w: number;
  upright: boolean;
}

export const POINT_TYPES = [
  'socket',
  'switch1',
  'switch2',
  'switchTwoWay',
  'lamp',
  'motion',
  'push',
  'hob',
  'oven',
  'dishwasher',
  'washer',
  'boiler',
  'bath',
  'shower',
  'board',
] as const;
export type PointType = (typeof POINT_TYPES)[number];

export interface Point {
  id: string;
  type: PointType;
  x: number;
  y: number;
  /* Height above the floor. */
  z: number;
  /* The wall it stands on: 0 at the top of the room, then clockwise in degrees. */
  turn: number;
  circuit?: string;
}

export type CircuitKind = 'light' | 'sockets' | 'kitchen' | 'bathroom' | 'hob' | 'appliance';
export type Phase = 'L1' | 'L2' | 'L3' | 'all';
export interface Line {
  id: string;
  kind: CircuitKind;
  name: string;
  curve: 'B' | 'C';
  rating: number;
  mm2: number;
  phase: Phase;
  /* The residual-current device it stands behind, 1 and up; 0 for none. */
  rcd: number;
}

export interface Project {
  name: string;
  phases: 1 | 3;
  /* The protection before the meter, in amperes. */
  main: number;
  rooms: Room[];
  openings: Opening[];
  points: Point[];
  lines: Line[];
}

export interface Spec {
  /* Power counted for the load of a circuit, in watts. */
  watts: number;
  z: number;
  size: [w: number, h: number];
  /* Placed against a wall. */
  wall: boolean;
  wired: boolean;
}
export const SPECS: Record<PointType, Spec> = {
  socket: { watts: 200, z: 30, size: [22, 22], wall: true, wired: true },
  switch1: { watts: 0, z: 110, size: [22, 22], wall: true, wired: true },
  switch2: { watts: 0, z: 110, size: [22, 22], wall: true, wired: true },
  switchTwoWay: { watts: 0, z: 110, size: [22, 22], wall: true, wired: true },
  lamp: { watts: 20, z: 250, size: [26, 26], wall: false, wired: true },
  motion: { watts: 0, z: 220, size: [22, 22], wall: true, wired: true },
  push: { watts: 0, z: 110, size: [22, 22], wall: true, wired: true },
  hob: { watts: 7200, z: 50, size: [60, 60], wall: true, wired: true },
  oven: { watts: 3500, z: 50, size: [60, 60], wall: true, wired: true },
  dishwasher: { watts: 2200, z: 50, size: [60, 60], wall: true, wired: true },
  washer: { watts: 2200, z: 60, size: [60, 60], wall: true, wired: true },
  boiler: { watts: 2000, z: 150, size: [45, 45], wall: true, wired: true },
  bath: { watts: 0, z: 0, size: [170, 75], wall: true, wired: false },
  shower: { watts: 0, z: 0, size: [90, 90], wall: true, wired: false },
  board: { watts: 0, z: 160, size: [40, 14], wall: true, wired: false },
};
export const isSwitch = (type: PointType) => type.startsWith('switch') || type === 'motion';
export const APPLIANCES: PointType[] = ['hob', 'oven', 'dishwasher', 'washer', 'boiler'];
