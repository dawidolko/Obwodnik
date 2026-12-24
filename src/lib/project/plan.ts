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

/* The way into the room from the wall a point stands on. */
export const inward = (turn: number): [x: number, y: number] =>
  turn === 90 ? [-1, 0] : turn === 180 ? [0, -1] : turn === 270 ? [1, 0] : [0, 1];

/* The room a point belongs to. On a shared wall that is the room it faces. */
export function roomOf(project: Project, point: Pick<Point, 'type' | 'x' | 'y' | 'turn'>) {
  const [dx, dy] = SPECS[point.type].wall ? inward(point.turn) : [0, 0];
  return roomAt(project, point.x + dx * 3, point.y + dy * 3) ?? roomAt(project, point.x, point.y);
}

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

/* The middle of the drawn symbol: small points stand on the wall and reach into the room. */
export function centreOf(point: Pick<Point, 'type' | 'x' | 'y' | 'turn'>) {
  const spec = SPECS[point.type];
  if (!spec.wall || Math.max(...spec.size) > 30) return { x: point.x, y: point.y };
  const [dx, dy] = inward(point.turn);
  return { x: point.x + dx * 20, y: point.y + dy * 20 };
}

/* The outline of a bath or a shower on the plan. */
export function outline(point: Point) {
  const [w, h] = SPECS[point.type].size;
  const [a, b] = point.turn % 180 === 0 ? [w, h] : [h, w];
  return { x: point.x - a / 2, y: point.y - b / 2, w: a, h: b };
}

/*
 * Where the name of each room is read best: the place nearest to the middle
 * that covers no symbol, no lamp and no appliance. `size` is how much larger
 * than usual the letters are.
 */
export function nameSpots(project: Project, size = 1): Map<string, { x: number; y: number }> {
  const taken = project.points.map((point) => {
    const { x, y } = centreOf(point);
    const [w, h] = SPECS[point.type].size;
    const [a, b] = point.turn % 180 === 0 ? [w, h] : [h, w];
    return { x, y, w: Math.max(a / 2, 13) + 6, h: Math.max(b / 2, 13) + 6 };
  });
  const spots = new Map<string, { x: number; y: number }>();
  for (const room of project.rooms) {
    const w = (Math.max(room.name.length * 11, 96) * size) / 2;
    const h = 20 * size;
    const middle = { x: room.x + room.w / 2, y: room.y + room.h / 2 };
    let best = { ...middle, cost: Infinity };
    /* A room narrower than its name still gets the best height in the middle. */
    const reach = Math.max(room.w / 2 - w - 12, 0);
    const rise = Math.max(room.h / 2 - h - 10, 0);
    for (let x = middle.x - reach; x <= middle.x + reach; x += 10)
      for (let y = middle.y - rise; y <= middle.y + rise; y += 10) {
        /* What it covers counts most, so where nothing is free the name covers the least. */
        const covered = taken.reduce((sum, item) => {
          const across = item.w + w - Math.abs(item.x - x);
          const down = item.h + h - Math.abs(item.y - y);
          return across > 0 && down > 0 ? sum + 300 + across * down : sum;
        }, 0);
        const cost = covered + Math.hypot(x - middle.x, y - middle.y);
        if (cost < best.cost) best = { x, y, cost };
      }
    spots.set(room.id, { x: best.x, y: best.y });
  }
  return spots;
}

/* 0 or 1 inside the bath or shower, 2 up to 60 cm from it, nothing beyond. */
export function zoneOf(project: Project, point: Point): 1 | 2 | undefined {
  if (point.z > 225) return undefined;
  const room = roomOf(project, point);
  let zone: 1 | 2 | undefined;
  for (const tub of project.points.filter(
    (item) => item.type === 'bath' || item.type === 'shower',
  )) {
    if (roomOf(project, tub) !== room) continue;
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
    name: ['Kawalerka 37 m²', 'Studio 37 m²'],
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
      ['push', 805, 440],
      ['lamp', 210, 230],
      ['lamp', 550, 110],
      ['lamp', 550, 300],
      ['lamp', 745, 230],
      ['switch1', 415, 180],
      ['switch1', 425, 180],
      ['switch1', 675, 400],
      ['switch1', 805, 385],
      ['socket', 40, 455],
      ['socket', 200, 455],
      ['socket', 5, 120],
      ['socket', 415, 330],
      ['socket', 460, 5],
      ['socket', 630, 5],
      ['hob', 520, 190],
      ['bath', 510, 420],
      ['washer', 640, 260],
      ['socket', 480, 225],
    ],
  },
  {
    id: 'flat2',
    name: ['Dwa pokoje 51 m²', 'Two rooms 51 m²'],
    phases: 3,
    main: 20,
    rooms: [
      ['living', 'Salon', 'Living room', 0, 0, 480, 460],
      ['kitchen', 'Kuchnia', 'Kitchen', 480, 0, 320, 260],
      ['bedroom', 'Sypialnia', 'Bedroom', 0, 460, 360, 240],
      ['bathroom', 'Łazienka', 'Bathroom', 360, 460, 240, 240],
      ['hall', 'Przedpokój', 'Hall', 480, 260, 320, 200],
    ],
    openings: [
      ['window', 240, 0, 200, 0],
      ['window', 640, 0, 120, 0],
      ['window', 0, 580, 150, 1],
      ['door', 480, 340, 90, 1],
      ['door', 720, 260, 80, 0],
      ['door', 540, 460, 80, 0],
      ['door', 80, 460, 80, 0],
      ['door', 800, 350, 90, 1],
    ],
    points: [
      ['board', 600, 265],
      ['push', 795, 420],
      ['lamp', 240, 230],
      ['lamp', 640, 130],
      ['lamp', 180, 580],
      ['lamp', 520, 580],
      ['lamp', 640, 360],
      ['switch2', 475, 270],
      ['switch1', 660, 255],
      ['switch1', 150, 465],
      ['switch1', 595, 490],
      ['switchTwoWay', 795, 285],
      ['switchTwoWay', 485, 440],
      ['socket', 5, 60],
      ['socket', 5, 400],
      ['socket', 220, 455],
      ['socket', 400, 455],
      ['socket', 475, 60],
      ['socket', 40, 695],
      ['socket', 200, 695],
      ['socket', 355, 520],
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
    name: ['Trzy pokoje 69 m²', 'Three rooms 69 m²'],
    phases: 3,
    main: 25,
    rooms: [
      ['living', 'Salon', 'Living room', 0, 0, 500, 480],
      ['kitchen', 'Kuchnia', 'Kitchen', 500, 0, 300, 300],
      ['bedroom', 'Sypialnia', 'Bedroom', 800, 0, 300, 380],
      ['bedroom', 'Pokój dziecka', 'Child’s room', 0, 480, 340, 240],
      ['bathroom', 'Łazienka', 'Bathroom', 340, 480, 260, 240],
      ['hall', 'Przedpokój', 'Hall', 500, 300, 300, 180],
      ['hall', 'Korytarz', 'Corridor', 600, 480, 200, 240],
    ],
    openings: [
      ['window', 250, 0, 220, 0],
      ['window', 650, 0, 120, 0],
      ['window', 950, 0, 160, 0],
      ['window', 0, 600, 150, 1],
      ['door', 500, 370, 90, 1],
      ['door', 560, 300, 80, 0],
      ['door', 800, 340, 80, 1],
      ['door', 270, 480, 80, 0],
      ['door', 600, 540, 80, 1],
      ['door', 700, 720, 90, 0],
    ],
    points: [
      ['board', 795, 600],
      ['push', 770, 715],
      ['lamp', 250, 210],
      ['lamp', 650, 150],
      ['lamp', 950, 190],
      ['lamp', 170, 600],
      ['lamp', 470, 590],
      ['lamp', 650, 390],
      ['lamp', 700, 600],
      ['switch2', 495, 300],
      ['switch1', 620, 295],
      ['switch1', 805, 280],
      ['switch1', 335, 510],
      ['switch1', 605, 480],
      ['switchTwoWay', 505, 440],
      ['switchTwoWay', 640, 715],
      ['socket', 5, 60],
      ['socket', 5, 420],
      ['socket', 120, 475],
      ['socket', 495, 60],
      ['socket', 495, 200],
      ['socket', 1095, 60],
      ['socket', 1095, 330],
      ['socket', 900, 375],
      ['socket', 60, 715],
      ['socket', 280, 715],
      ['socket', 5, 500],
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
      ['socket', 595, 625],
    ],
  },
  {
    id: 'house',
    name: ['Dom parterowy 77 m²', 'Bungalow 77 m²'],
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
      ['switch1', 712, 545],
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

export type Side = 'top' | 'right' | 'bottom' | 'left';
/*
 * Moves a wall. Rooms that share it move with it, and so does everything that
 * hangs on it; a room never gets narrower than 90 cm.
 */
export function moveWall(project: Project, id: string, side: Side, to: number): Project {
  const room = project.rooms.find((item) => item.id === id);
  if (!room) return project;
  const across = side === 'left' || side === 'right';
  const [at, size, along, long] = across
    ? (['x', 'w', 'y', 'h'] as const)
    : (['y', 'h', 'x', 'w'] as const);
  const old = side === 'left' || side === 'top' ? room[at] : room[at] + room[size];
  const meets = (item: Room) =>
    item[along] < room[along] + room[long] && item[along] + item[long] > room[along];
  let value = snap(to);
  for (const item of project.rooms.filter(meets)) {
    if (Math.abs(item[at] - old) < 1) value = Math.min(value, item[at] + item[size] - 90);
    if (Math.abs(item[at] + item[size] - old) < 1) value = Math.max(value, item[at] + 90);
  }
  const by = value - old;
  if (by === 0) return project;
  const near = (item: { x: number; y: number }, reach: number) =>
    Math.abs(item[at] - old) <= reach &&
    item[along] >= room[along] - 1 &&
    item[along] <= room[along] + room[long] + 1;
  return {
    ...project,
    rooms: project.rooms.map((item) => {
      if (!meets(item)) return item;
      if (Math.abs(item[at] - old) < 1) return { ...item, [at]: value, [size]: item[size] - by };
      if (Math.abs(item[at] + item[size] - old) < 1) return { ...item, [size]: item[size] + by };
      return item;
    }),
    openings: project.openings.map((item) =>
      item.upright === across && near(item, 12) ? { ...item, [at]: item[at] + by } : item,
    ),
    points: project.points.map((item) =>
      near(item, SPECS[item.type].size[1] / 2 + 6) && SPECS[item.type].wall
        ? { ...item, [at]: item[at] + by }
        : item,
    ),
  };
}

const next = (list: { id: string }[], letter: string) =>
  `${letter}${Math.max(0, ...list.map((item) => Number(item.id.replace(/\D/g, '')))) + 1}`;

export function addPoint(project: Project, type: PointType, x: number, y: number) {
  const id = next(project.points, 'p');
  const rest =
    type === 'board' ? project.points.filter((item) => item.type !== 'board') : project.points;
  const point: Point = {
    id,
    type,
    z: heightFor(project, type, x, y),
    ...toWall(project, type, x, y),
  };
  return { id, project: { ...project, points: [...rest, point] } };
}

export function addRoom(project: Project, name: string) {
  const id = next(project.rooms, 'r');
  const x = Math.max(...project.rooms.map((item) => item.x + item.w));
  const y = Math.min(...project.rooms.map((item) => item.y));
  const room: Room = { id, kind: 'bedroom', name, x, y, w: 300, h: 300 };
  return { id, project: { ...project, rooms: [...project.rooms, room] } };
}

export function addOpening(project: Project, kind: 'door' | 'window', x: number, y: number) {
  const id = next(project.openings, 'o');
  const place = toWall(project, 'socket', x, y);
  const opening = {
    id,
    kind,
    x: place.x,
    y: place.y,
    w: kind === 'door' ? 80 : 150,
    upright: place.turn % 180 !== 0,
  };
  return { id, project: { ...project, openings: [...project.openings, opening] } };
}
