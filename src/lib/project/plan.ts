/*
 * Geometry of the plan: the room of a point, snapping to a wall, bathroom
 * zones, lengths of cable, and the four plans to start from.
 */
import {
  type Point,
  type PointType,
  type Project,
  type Room,
  type RoomKind,
  SPECS,
} from './types.ts';

export const GRID = 5;
export const CEILING = 260;
export const snap = (value: number) => Math.round(value / GRID) * GRID;

export const roomAt = (project: Project, x: number, y: number): Room | undefined =>
  project.rooms.find(
    (room) => x >= room.x && x <= room.x + room.w && y >= room.y && y <= room.y + room.h,
  );

/* The nearest wall of the room, with the point moved onto it and turned into the room. */
export function toWall(project: Project, type: PointType, x: number, y: number) {
  const room = roomAt(project, x, y);
  const [w, h] = SPECS[type].size;
  const deep = Math.max(w, h) > 30 ? h / 2 : 0;
  if (!room || !SPECS[type].wall) return { x: snap(x), y: snap(y), turn: 0 };
  const sides = [
    { d: y - room.y, x, y: room.y + deep, turn: 0 },
    { d: room.x + room.w - x, x: room.x + room.w - deep, y, turn: 90 },
    { d: room.y + room.h - y, x, y: room.y + room.h - deep, turn: 180 },
    { d: x - room.x, x: room.x + deep, y, turn: 270 },
  ].sort((a, b) => a.d - b.d);
  const near = sides[0]!;
  const along = Math.max(w, 22) / 2;
  const clamp = (v: number, from: number, size: number) =>
    Math.min(Math.max(v, from + along), from + size - along);
  return near.turn % 180 === 0
    ? { x: snap(clamp(near.x, room.x, room.w)), y: near.y, turn: near.turn }
    : { x: near.x, y: snap(clamp(near.y, room.y, room.h)), turn: near.turn };
}

/* The outline of a bath or a shower on the plan. */
export function outline(point: Point) {
  const [w, h] = SPECS[point.type].size;
  const [a, b] = point.turn % 180 === 0 ? [w, h] : [h, w];
  return { x: point.x - a / 2, y: point.y - b / 2, w: a, h: b };
}

/* 0 or 1 inside the bath or shower, 2 up to 60 cm from it, nothing beyond. */
export function zoneOf(project: Project, point: Point): 1 | 2 | undefined {
  if (point.z > 225) return undefined;
  const room = roomAt(project, point.x, point.y);
  let zone: 1 | 2 | undefined;
  for (const tub of project.points.filter(
    (item) => item.type === 'bath' || item.type === 'shower',
  )) {
    if (roomAt(project, tub.x, tub.y) !== room) continue;
    const box = outline(tub);
    const dx = Math.max(box.x - point.x, 0, point.x - box.x - box.w);
    const dy = Math.max(box.y - point.y, 0, point.y - box.y - box.h);
    const far = Math.hypot(dx, dy);
    if (far === 0) return 1;
    if (far < 60) zone = 2;
  }
  return zone;
}

/* Metres from one point to the next: along the walls and up to the ceiling and down. */
export function metres(a: Pick<Point, 'x' | 'y' | 'z'>, b: Pick<Point, 'x' | 'y' | 'z'>): number {
  const flat = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  return (flat + (CEILING - a.z) + (CEILING - b.z)) / 100;
}

/* The way of one circuit: from the board to the nearest point, then to the next one. */
export function routeOf(project: Project, line: string) {
  const board = project.points.find((item) => item.type === 'board');
  const left = project.points.filter((item) => item.circuit === line);
  const order: Point[] = [];
  let at = board ?? left[0];
  let cable = 0;
  while (at && left.length > 0) {
    const from = at;
    left.sort((a, b) => metres(from, a) - metres(from, b));
    const next = left.shift()!;
    cable += metres(from, next);
    order.push(next);
    at = next;
  }
  return { order, board, cable: Math.round(cable * 10) / 10 };
}

type RoomRow = [kind: RoomKind, pl: string, en: string, x: number, y: number, w: number, h: number];
type PointRow = [type: PointType, x: number, y: number];
type OpeningRow = [kind: 'door' | 'window', x: number, y: number, w: number, upright: 0 | 1];
interface Preset {
  id: string;
  name: [pl: string, en: string];
  phases: 1 | 3;
  main: number;
  rooms: RoomRow[];
  openings: OpeningRow[];
  points: PointRow[];
}

const PRESETS: Preset[] = [
  {
    id: 'studio',
    name: ['Kawalerka 30 m²', 'Studio 30 m²'],
    phases: 1,
    main: 25,
    rooms: [
      ['living', 'Pokój', 'Room', 0, 0, 420, 460],
      ['kitchen', 'Aneks', 'Kitchenette', 420, 0, 260, 220],
      ['bathroom', 'Łazienka', 'Bathroom', 420, 220, 260, 240],
      ['hall', 'Wejście', 'Entrance', 680, 0, 130, 460],
    ],
    openings: [
      ['window', 160, 0, 180, 0],
      ['window', 550, 0, 90, 0],
      ['door', 420, 110, 90, 1],
      ['door', 680, 110, 90, 1],
      ['door', 680, 340, 80, 1],
      ['door', 745, 460, 90, 0],
    ],
    points: [
      ['board', 805, 100],
      ['push', 795, 455],
      ['lamp', 210, 230],
      ['lamp', 550, 110],
      ['lamp', 550, 300],
      ['lamp', 745, 230],
      ['switch1', 415, 180],
      ['switch1', 425, 180],
      ['switch1', 685, 270],
      ['switch1', 805, 400],
      ['socket', 40, 455],
      ['socket', 200, 455],
      ['socket', 5, 120],
      ['socket', 415, 330],
      ['socket', 460, 5],
      ['socket', 630, 5],
      ['hob', 460, 190],
      ['bath', 510, 420],
      ['washer', 640, 260],
      ['socket', 600, 225],
    ],
  },
  {
    id: 'flat2',
    name: ['Dwa pokoje 48 m²', 'Two rooms 48 m²'],
    phases: 3,
    main: 20,
    rooms: [
      ['living', 'Salon', 'Living room', 0, 0, 480, 400],
      ['kitchen', 'Kuchnia', 'Kitchen', 480, 0, 320, 260],
      ['bedroom', 'Sypialnia', 'Bedroom', 0, 400, 360, 300],
      ['bathroom', 'Łazienka', 'Bathroom', 360, 460, 240, 240],
      ['hall', 'Przedpokój', 'Hall', 480, 260, 320, 200],
    ],
    openings: [
      ['window', 240, 0, 200, 0],
      ['window', 640, 0, 120, 0],
      ['window', 0, 550, 150, 1],
      ['door', 480, 340, 90, 1],
      ['door', 540, 260, 80, 0],
      ['door', 540, 460, 80, 0],
      ['door', 80, 400, 80, 0],
      ['door', 800, 350, 90, 1],
    ],
    points: [
      ['board', 700, 265],
      ['push', 795, 420],
      ['lamp', 240, 200],
      ['lamp', 640, 130],
      ['lamp', 180, 550],
      ['lamp', 480, 560],
      ['lamp', 640, 360],
      ['switch2', 475, 270],
      ['switch1', 610, 255],
      ['switch1', 150, 405],
      ['switch1', 590, 465],
      ['switchTwoWay', 795, 290],
      ['switchTwoWay', 485, 440],
      ['socket', 5, 60],
      ['socket', 5, 340],
      ['socket', 200, 395],
      ['socket', 340, 395],
      ['socket', 475, 60],
      ['socket', 40, 695],
      ['socket', 200, 695],
      ['socket', 355, 440],
      ['socket', 795, 80],
      ['socket', 795, 200],
      ['socket', 500, 5],
      ['socket', 780, 455],
      ['hob', 520, 230],
      ['oven', 770, 140],
      ['dishwasher', 750, 30],
      ['bath', 400, 600],
      ['washer', 570, 670],
      ['socket', 595, 540],
    ],
  },
  {
    id: 'flat3',
    name: ['Trzy pokoje 66 m²', 'Three rooms 66 m²'],
    phases: 3,
    main: 25,
    rooms: [
      ['living', 'Salon', 'Living room', 0, 0, 500, 420],
      ['kitchen', 'Kuchnia', 'Kitchen', 500, 0, 300, 300],
      ['bedroom', 'Sypialnia', 'Bedroom', 800, 0, 300, 380],
      ['bedroom', 'Pokój dziecka', 'Child’s room', 0, 420, 340, 300],
      ['bathroom', 'Łazienka', 'Bathroom', 340, 480, 260, 240],
      ['hall', 'Przedpokój', 'Hall', 500, 300, 300, 180],
      ['hall', 'Korytarz', 'Corridor', 600, 480, 200, 240],
    ],
    openings: [
      ['window', 250, 0, 220, 0],
      ['window', 650, 0, 120, 0],
      ['window', 950, 0, 160, 0],
      ['window', 0, 570, 150, 1],
      ['door', 500, 370, 90, 1],
      ['door', 560, 300, 80, 0],
      ['door', 800, 340, 80, 1],
      ['door', 280, 420, 80, 0],
      ['door', 600, 540, 80, 1],
      ['door', 700, 720, 90, 0],
    ],
    points: [
      ['board', 795, 600],
      ['push', 770, 715],
      ['lamp', 250, 210],
      ['lamp', 650, 150],
      ['lamp', 950, 190],
      ['lamp', 170, 570],
      ['lamp', 470, 590],
      ['lamp', 650, 390],
      ['lamp', 700, 600],
      ['switch2', 495, 300],
      ['switch1', 620, 295],
      ['switch1', 805, 280],
      ['switch1', 335, 440],
      ['switch1', 605, 480],
      ['switchTwoWay', 505, 440],
      ['switchTwoWay', 640, 715],
      ['socket', 5, 60],
      ['socket', 5, 360],
      ['socket', 120, 415],
      ['socket', 495, 60],
      ['socket', 495, 200],
      ['socket', 1095, 60],
      ['socket', 1095, 330],
      ['socket', 900, 375],
      ['socket', 60, 715],
      ['socket', 280, 715],
      ['socket', 5, 460],
      ['socket', 505, 130],
      ['socket', 795, 60],
      ['socket', 795, 240],
      ['socket', 700, 475],
      ['hob', 530, 230],
      ['oven', 770, 150],
      ['dishwasher', 740, 30],
      ['bath', 380, 620],
      ['washer', 560, 690],
      ['boiler', 480, 505],
      ['socket', 595, 650],
    ],
  },
  {
    id: 'house',
    name: ['Dom parterowy 92 m²', 'Bungalow 92 m²'],
    phases: 3,
    main: 32,
    rooms: [
      ['living', 'Salon', 'Living room', 0, 0, 600, 480],
      ['kitchen', 'Kuchnia', 'Kitchen', 600, 0, 360, 340],
      ['bedroom', 'Sypialnia', 'Bedroom', 0, 480, 360, 320],
      ['bedroom', 'Gabinet', 'Study', 360, 480, 300, 320],
      ['bathroom', 'Łazienka', 'Bathroom', 660, 540, 300, 260],
      ['hall', 'Wiatrołap', 'Entrance', 600, 340, 360, 200],
      ['outside', 'Taras', 'Terrace', 0, -160, 600, 160],
    ],
    openings: [
      ['door', 300, 0, 240, 0],
      ['window', 780, 0, 150, 0],
      ['window', 180, 800, 180, 0],
      ['window', 510, 800, 150, 0],
      ['window', 960, 670, 90, 1],
      ['door', 600, 420, 90, 1],
      ['door', 720, 340, 80, 0],
      ['door', 260, 480, 80, 0],
      ['door', 420, 480, 80, 0],
      ['door', 780, 540, 80, 0],
      ['door', 960, 440, 100, 1],
    ],
    points: [
      ['board', 880, 345],
      ['push', 955, 510],
      ['lamp', 200, 240],
      ['lamp', 420, 240],
      ['lamp', 780, 170],
      ['lamp', 180, 640],
      ['lamp', 510, 640],
      ['lamp', 810, 670],
      ['lamp', 780, 440],
      ['lamp', 300, -80],
      ['motion', 60, -5],
      ['switch2', 595, 350],
      ['switch1', 780, 335],
      ['switch1', 320, 485],
      ['switch1', 480, 485],
      ['switch1', 730, 545],
      ['switchTwoWay', 955, 370],
      ['switchTwoWay', 605, 500],
      ['socket', 5, 80],
      ['socket', 5, 400],
      ['socket', 120, 475],
      ['socket', 595, 80],
      ['socket', 595, 220],
      ['socket', 40, 795],
      ['socket', 320, 795],
      ['socket', 5, 620],
      ['socket', 380, 795],
      ['socket', 640, 795],
      ['socket', 655, 600],
      ['socket', 560, -5],
      ['socket', 700, 5],
      ['socket', 860, 5],
      ['socket', 955, 200],
      ['socket', 700, 535],
      ['hob', 630, 200],
      ['oven', 930, 80],
      ['dishwasher', 930, 290],
      ['bath', 700, 690],
      ['washer', 930, 590],
      ['boiler', 900, 775],
      ['socket', 850, 545],
    ],
  },
];

export const PRESET_IDS = PRESETS.map((item) => item.id);
export const presetName = (id: string, lang: 'pl' | 'en') =>
  PRESETS.find((item) => item.id === id)!.name[lang === 'pl' ? 0 : 1];

export function preset(id: string, lang: 'pl' | 'en'): Project {
  const row = PRESETS.find((item) => item.id === id) ?? PRESETS[1]!;
  const pick = lang === 'pl' ? 0 : 1;
  const project: Project = {
    name: row.name[pick],
    phases: row.phases,
    main: row.main,
    rooms: row.rooms.map(([kind, pl, en, x, y, w, h], i) => ({
      id: `r${i + 1}`,
      kind,
      name: pick ? en : pl,
      x,
      y,
      w,
      h,
    })),
    openings: row.openings.map(([kind, x, y, w, upright], i) => ({
      id: `o${i + 1}`,
      kind,
      x,
      y,
      w,
      upright: upright === 1,
    })),
    points: [],
    lines: [],
  };
  project.points = row.points.map(([type, x, y], i) => ({
    id: `p${i + 1}`,
    type,
    z: heightFor(project, type, x, y),
    ...toWall(project, type, x, y),
  }));
  return project;
}

/* The usual height, which in a kitchen is above the worktop and in a bathroom higher as well. */
export function heightFor(project: Project, type: PointType, x: number, y: number): number {
  const kind = roomAt(project, x, y)?.kind;
  if (type === 'socket' && (kind === 'kitchen' || kind === 'bathroom')) return 115;
  return SPECS[type].z;
}
