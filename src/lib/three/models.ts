/*
 * A model of every part of the bench, built in code from the blocks of
 * kit.ts, in centimetres close to those of the real devices. The shapes are
 * generic: no maker's model is copied and no maker's name is printed. Each
 * terminal of the catalogue gets an anchor for its label and a wire end in the
 * colour the wire usually has.
 * out: The way the terminal looks: its label shows while this side is seen.
 * railBody: A device for the TH 35 rail: the stepped side view drawn out to its width.
 * plain: Set while a device is built for a whole board: no rail, no wire ends, its own rating.
 * markAt: Below, the mark goes under the screw: above it the body would hide it.
 * connectorBody: A lever connector of n ways, the last lever open; the three-way one carries the wires, with
 * a two-way and a five-way one beside it to show the sizes.
 */
import { Group, type Object3D, Vector3 } from 'three';
import { closestBands } from '../resistor.ts';
import { CATALOG, type PartType, type Terminal } from '../sim/index.ts';
import {
  at,
  box,
  disc,
  jacketOf,
  MAT,
  point,
  print,
  rectHole,
  rod,
  roundedShape,
  roundHole,
  screw,
  slab,
  slotHole,
  solid,
  turned,
  well,
  wire,
} from './kit.ts';
import {
  CapsuleGeometry,
  ExtrudeGeometry,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from 'three';

export interface Anchor {
  id: string;
  mark: string;
  at: Vector3;
  out: Vector3;
}
export interface Model {
  root: Group;
  anchors: Anchor[];
  front: [yaw: number, pitch: number];
  ends: [yaw: number, pitch: number];
  fit?: number;
}

const FRONT = point(0, 0, 1);
const BACK = point(0, 0, -1);

const MODULE = 1.8;
const SHOULDER = 4.3;
const NOSE = 6.1;

export function railBody(modules: number, material = MAT.body): Object3D {
  const side = new Shape();
  const outline: [number, number][] = [
    [0.9, -4.3],
    [SHOULDER, -4.3],
    [SHOULDER, -2.45],
    [NOSE, -2.2],
    [NOSE, 2.2],
    [SHOULDER, 2.45],
    [SHOULDER, 4.3],
    [0.9, 4.3],
    [0.9, 3.2],
    [0, 3.0],
    [0, 1.8],
    [0.75, 1.75],
    [0.75, -1.75],
    [0, -1.8],
    [0, -3.0],
    [0.9, -3.2],
  ];
  outline.forEach(([z, y], i) => (i === 0 ? side.moveTo(z, y) : side.lineTo(z, y)));
  side.closePath();
  const group = new Group();
  const width = MODULE - 0.05;
  for (let i = 0; i < modules; i++) {
    const geometry = new ExtrudeGeometry(side, {
      depth: width - 0.14,
      bevelThickness: 0.07,
      bevelSize: 0.07,
      bevelOffset: -0.07,
      bevelSegments: 3,
    });
    geometry.rotateY(-Math.PI / 2);
    geometry.translate((i - (modules - 1) / 2) * MODULE + width / 2 - 0.07, 0, 0);
    group.add(solid(geometry, material));
  }
  return group;
}

export function railPiece(length: number): Object3D {
  const base = new Shape();
  base.moveTo(-length / 2, -1.35);
  base.lineTo(length / 2, -1.35);
  base.lineTo(length / 2, 1.35);
  base.lineTo(-length / 2, 1.35);
  base.closePath();
  const count = Math.max(1, Math.floor(length / 2.5));
  for (let i = 0; i < count; i++)
    base.holes.push(slotHole((i - (count - 1) / 2) * 2.5, 0, 1.5, 0.62));
  const group = new Group();
  group.add(slab(base, 0.1, MAT.zinc, 0.01));
  for (const sign of [-1, 1]) {
    group.add(at(box(length, 0.1, 0.75, MAT.zinc, 0.02), 0, sign * 1.35, 0.37));
    group.add(at(box(length, 0.45, 0.1, MAT.zinc, 0.02), 0, sign * 1.53, 0.72));
  }
  return group;
}

const columnOf = (terminal: Terminal, modules: number) =>
  ((terminal.x - 30) / 60 - (modules - 1) / 2) * MODULE;

let plain: { mark?: string } | null = null;

function railDevice(type: PartType, face: (root: Group, modules: number) => void): Model {
  const { terminals, w } = CATALOG[type];
  const modules = w / 60;
  const root = new Group();
  if (!plain) root.add(at(railPiece(modules * MODULE + 3.4), 0, 0, -0.06));
  root.add(railBody(modules));
  const anchors = terminals.map((terminal): Anchor => {
    const x = columnOf(terminal, modules);
    const sign = terminal.side === 'up' ? 1 : -1;
    root.add(at(well(0.44), x, sign * 3.45, SHOULDER));
    root.add(at(screw(0.33), x, sign * 3.45, SHOULDER + 0.02));
    const markAt = sign > 0 ? 2.75 : -4.09;
    root.add(
      at(
        print(1.3, 0.44, terminal.mark, { size: sign > 0 ? 0.42 : 0.36 }),
        x,
        markAt,
        SHOULDER + 0.012,
      ),
    );
    root.add(at(box(0.8, 0.06, 0.9, MAT.black, 0.02), x, sign * 4.3, 3.1));
    const jacket = jacketOf(terminal.role, terminal.id);
    if (!plain)
      root.add(
        wire(
          point(x, sign * 4.0, 3.1),
          [
            point(x, sign * 5.1, 3.1),
            point(x + 0.04, sign * 5.8, 3.0),
            point(x + 0.02, sign * 6.4, 2.75),
          ],
          jacket,
          0.2,
        ),
      );
    return {
      id: terminal.id,
      mark: terminal.mark,
      at: point(x, sign * 3.45, SHOULDER + 0.15),
      out: FRONT,
    };
  });
  face(root, modules);
  return { root, anchors, front: [-0.5, 0.2], ends: [-0.12, 0.05], fit: 0.86 };
}

function lever(x: number, w: number, on: boolean, material = MAT.dark, y = 0.35): Object3D {
  const group = new Group();
  group.add(at(box(w + 0.24, 2.0, 0.05, MAT.black, 0.02), 0, 0, 0.01));
  const arm = box(w, 0.85, 1.15, material, 0.12);
  arm.rotation.x = on ? -0.42 : 0.42;
  group.add(at(arm, 0, on ? 0.42 : -0.42, 0.42));
  const cap = print(Math.min(w, 1), 0.5, on ? 'I' : 'O', { color: '#ffffff', size: 0.42 });
  cap.rotation.x = on ? -0.42 : 0.42;
  group.add(at(cap, 0, on ? 0.42 + 0.245 : -0.42 - 0.245, 0.42 + 0.535));
  return at(group, x, y, NOSE);
}

const breaker = (type: PartType, poles: number, mark: string) =>
  railDevice(type, (root) => {
    for (let i = 0; i < poles; i++) {
      const x = (i - (poles - 1) / 2) * MODULE;
      root.add(lever(x, 1.1, true));
      root.add(at(box(0.6, 0.22, 0.03, MAT.red, 0.02), x, -1.05, NOSE + 0.01));
    }
    if (poles > 1)
      root.add(at(box(poles * MODULE - 1, 0.26, 0.4, MAT.dark, 0.08), 0, 0.98, NOSE + 0.9));
    root.add(
      at(print(1.6, 0.6, plain?.mark ?? mark, { size: 0.55, weight: 800 }), 0, 1.72, NOSE + 0.012),
    );
    root.add(at(print(1.6, 0.6, '230/400 V~\n6000', { size: 0.2 }), 0, -1.65, NOSE + 0.012));
  });

const residual = (type: PartType) =>
  railDevice(type, (root, modules) => {
    const half = (modules * MODULE) / 2;
    const x = modules === 2 ? -0.75 : -1.6;
    root.add(lever(x, modules === 2 ? 1.2 : 2.4, true, MAT.blue));
    root.add(at(box(0.95, 0.62, 0.34, MAT.yellow, 0.1), half - 1.05, 0.85, NOSE + 0.1));
    root.add(at(print(0.8, 0.5, 'T', { size: 0.44, weight: 800 }), half - 1.05, 0.85, NOSE + 0.28));
    root.add(at(print(1.6, 0.3, 'TEST', { size: 0.24 }), half - 1.05, 1.42, NOSE + 0.012));
    root.add(
      at(
        print(1.7, 1.2, 'IΔn\n0,03 A', { size: 0.36, weight: 800 }),
        half - 1.05,
        -0.35,
        NOSE + 0.012,
      ),
    );
    root.add(
      at(
        print(modules * MODULE - 0.5, 0.5, modules === 2 ? '40 A   230 V~' : '40 A   230/400 V~', {
          size: 0.3,
        }),
        0,
        -1.75,
        NOSE + 0.012,
      ),
    );
  });

function wallDevice(type: PartType, front: (root: Group) => void, face = -0.1): Model {
  const { terminals } = CATALOG[type];
  const root = new Group();
  const frame = roundedShape(8.1, 8.1, 0.7);
  frame.holes.push(rectHole(0, 0, 5.5, 5.5));
  root.add(slab(frame, 0.85, MAT.white, 0.12));
  const ring = roundedShape(7.1, 7.1, 0.3);
  ring.holes.push(rectHole(0, 0, 4.4, 4.4));
  for (const [x, y] of [
    [-3, 0],
    [3, 0],
    [0, 3],
    [0, -3],
  ] as const)
    ring.holes.push(slotHole(x, y, 0.7, 0.34));
  root.add(at(slab(ring, 0.14, MAT.zinc, 0.02), 0, 0, -0.14));
  root.add(at(box(4.7, 4.7, 2.6 + face, MAT.bodyLow, 0.25), 0, 0, (face - 2.6) / 2));
  for (const sign of [-1, 1]) {
    const claw = box(0.3, 1.5, 1.3, MAT.zinc, 0.05);
    claw.rotation.z = sign * 0.12;
    root.add(at(claw, sign * 2.6, 0, -1.1));
  }
  const step = 4.3 / terminals.length;
  const anchors = terminals.map((terminal, i): Anchor => {
    const x = -(i - (terminals.length - 1) / 2) * step;
    const y = -0.95;
    const hole = new Group();
    hole.add(well(0.4));
    hole.add(at(screw(0.3, MAT.brass), 0, 0, 0.03));
    hole.rotation.y = Math.PI;
    root.add(at(hole, x, y, -2.61));
    const mark = print(1, 0.7, terminal.mark, { size: 0.6, weight: 800 });
    mark.rotation.y = Math.PI;
    root.add(at(mark, x, 0.05, -2.612));
    root.add(
      wire(
        point(x, y - 0.65, -2.35),
        [point(x, y - 0.75, -3.4), point(x * 1.1, y - 1.7, -4.5), point(x * 1.25, y - 3.4, -5.1)],
        jacketOf(terminal.role, terminal.id),
        0.19,
      ),
    );
    return { id: terminal.id, mark: terminal.mark, at: point(x, y, -2.75), out: BACK };
  });
  front(root);
  return { root, anchors, front: [-0.45, 0.16], ends: [Math.PI - 0.35, 0.12] };
}

function rocker(x: number, w: number, on: boolean, mark?: Parameters<typeof print>[2]): Object3D {
  const group = new Group();
  group.add(box(w, 5.4, 0.6, MAT.white, 0.14));
  if (mark) group.add(at(print(Math.min(w, 2), 1.2, mark, { color: '#7b858a' }), 0, 1.5, 0.312));
  group.rotation.x = on ? 0.09 : -0.09;
  return at(group, x, 0, 0.8);
}

const drawArrows = (context: CanvasRenderingContext2D, px: number) => {
  context.lineWidth = 0.08 * px;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(0.4 * px, 0.6 * px);
  context.lineTo(1.6 * px, 0.6 * px);
  for (const [x, d] of [
    [0.4, 0.25],
    [1.6, -0.25],
  ] as const) {
    context.moveTo((x + d) * px, 0.35 * px);
    context.lineTo(x * px, 0.6 * px);
    context.lineTo((x + d) * px, 0.85 * px);
  }
  context.stroke();
};
const drawCross = (context: CanvasRenderingContext2D, px: number) => {
  context.lineWidth = 0.08 * px;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(0.5 * px, 0.3 * px);
  context.lineTo(1.5 * px, 0.9 * px);
  context.moveTo(1.5 * px, 0.3 * px);
  context.lineTo(0.5 * px, 0.9 * px);
  context.stroke();
};
const drawBell = (context: CanvasRenderingContext2D, px: number) => {
  context.lineWidth = 0.08 * px;
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(0.62 * px, 0.88 * px);
  context.quadraticCurveTo(0.7 * px, 0.14 * px, px, 0.14 * px);
  context.quadraticCurveTo(1.3 * px, 0.14 * px, 1.38 * px, 0.88 * px);
  context.closePath();
  context.stroke();
  context.beginPath();
  context.arc(px, 0.98 * px, 0.12 * px, 0, Math.PI);
  context.fill();
};

function terminalRow(
  root: Group,
  terminals: Terminal[],
  y: number,
  z = 0,
  { step = 1.15, up = 1, width = 0.18 } = {},
): Anchor[] {
  return terminals.map((terminal, i) => {
    const x = (i - (terminals.length - 1) / 2) * step;
    root.add(at(box(step - 0.08, 1.5, 1.1, MAT.porcelain, 0.12), x, y, z));
    for (const dy of [-0.4, 0.4]) {
      root.add(at(well(0.3), x, y + dy, z + 0.56));
      root.add(at(screw(0.23, MAT.brass), x, y + dy, z + 0.57));
    }
    root.add(
      wire(
        point(x, y + up * 0.7, z),
        [
          point(x, y + up * 1.6, z),
          point(x * 1.12, y + up * 2.5, z - 0.1),
          point(x * 1.35, y + up * 3.5, z - 0.35),
        ],
        jacketOf(terminal.role, terminal.id),
        width,
      ),
    );
    return {
      id: terminal.id,
      mark: terminal.mark,
      at: point(x, y + up * 0.4, z + 0.68),
      out: FRONT,
    };
  });
}

function bulb(r = 1.5): Object3D {
  const group = new Group();
  group.add(solid(new SphereGeometry(r, 40, 28), MAT.glow));
  group.add(
    at(
      turned(
        [
          [r * 0.86, -r * 0.5],
          [r * 0.6, 0.15],
          [r * 0.42, 0.7],
          [r * 0.42, 1.5],
          [0, 1.5],
        ],
        MAT.steel,
        40,
      ),
      0,
      r * 0.62,
      0,
    ),
  );
  return group;
}

function bar(type: PartType): Model {
  const { terminals } = CATALOG[type];
  const earth = type === 'busPE';
  const root = new Group();
  const holder = earth ? MAT.green : MAT.blue;
  root.add(at(box(9.6, 0.7, 1.1, holder, 0.12), 0, -0.55, -0.35));
  for (const sign of [-1, 1]) root.add(at(box(0.6, 1.9, 1.5, holder, 0.12), sign * 4.7, 0, -0.1));
  root.add(at(box(8.8, 0.95, 0.95, MAT.brass, 0.05), 0, 0.2, 0));
  const anchors = terminals.map((terminal, i): Anchor => {
    const x = (i - 2.5) * 1.4;
    root.add(at(rod(0.3, 0.55, MAT.steel, 0.3, 24), x, 0.9, 0));
    root.add(at(box(0.44, 0.03, 0.08, MAT.black, 0.01), x, 1.185, 0));
    root.add(at(disc(0.26, 0.03, MAT.black), x, 0.2, 0.475));
    root.add(
      wire(
        point(x, 0.2, 0.2),
        [point(x, 0.2, 1.5), point(x * 1.05, -0.5, 2.7), point(x * 1.14, -2.6, 3.2)],
        jacketOf(terminal.role),
        0.2,
      ),
    );
    return { id: terminal.id, mark: terminal.id, at: point(x, 1.2, 0.1), out: point(0, 0.6, 0.8) };
  });
  return { root, anchors, front: [-0.4, 0.42], ends: [-0.08, 0.5] };
}

function connectorBody(n: number, openLast: boolean): Group {
  const root = new Group();
  const w = n * 0.62 + 0.2;
  root.add(at(box(w, 0.86, 1.9, MAT.clear, 0.12), 0, 0, 0));
  root.add(at(box(w - 0.24, 0.1, 1.0, MAT.copper, 0.03), 0, -0.18, 0.1));
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.62;
    const arm = box(0.5, 0.13, 1.25, MAT.yellow, 0.05);
    if (openLast && i === n - 1) {
      arm.rotation.x = 1.25;
      root.add(at(arm, x, 1.0, -0.62));
    } else root.add(at(arm, x, 0.47, -0.1));
    root.add(at(box(0.36, 0.42, 0.34, MAT.steel, 0.04), x, 0.02, 0.25));
    root.add(at(disc(0.19, 0.03, MAT.black), x, -0.05, 0.945));
  }
  return root;
}

function connector(type: PartType): Model {
  const { terminals } = CATALOG[type];
  const n = terminals.length;
  const root = connectorBody(n, true);
  root.add(at(connectorBody(2, false), -2.35, 0, -0.5));
  root.add(at(connectorBody(5, false), 3.2, 0, -0.5));
  const anchors = terminals.map((terminal, i): Anchor => {
    const x = (i - (n - 1) / 2) * 0.62;
    root.add(
      wire(
        point(x, -0.05, 0.4),
        [point(x, -0.05, 1.5), point(x * 1.25, -0.2, 2.5), point(x * 1.7, -0.75, 3.6)],
        (['brown', 'black', 'grey'] as const)[i]!,
        0.13,
      ),
    );
    return { id: terminal.id, mark: terminal.mark, at: point(x, 0.15, 0.96), out: FRONT };
  });
  return { root, anchors, front: [-0.55, 0.5], ends: [-0.1, 0.32] };
}

function supply(type: PartType): Model {
  const { terminals } = CATALOG[type];
  const root = new Group();
  root.add(at(box(9, 9.5, 3.4, MAT.body, 0.5), 0, 3, 0));
  root.add(at(box(7.4, 3.6, 0.3, MAT.clear, 0.12), 0, 5, 1.72));
  root.add(at(box(6, 2, 0.12, MAT.dark, 0.06), 0, 5, 1.72));
  root.add(
    at(
      print(5.6, 1.7, type === 'supply1' ? '230 V~' : '230/400 V~', {
        color: '#b9f5c8',
        size: type === 'supply1' ? 1.15 : 0.95,
        background: '#17231c',
      }),
      0,
      5,
      1.885,
    ),
  );
  root.add(at(print(6, 0.6, '50 Hz', { size: 0.5 }), 0, 2.4, 1.712));
  root.add(at(box(8.2, 2.3, 0.5, MAT.bodyLow, 0.2), 0, -0.2, 1.6));
  const step = terminals.length === 3 ? 2.4 : 1.6;
  const anchors = terminals.map((terminal, i): Anchor => {
    const x = (i - (terminals.length - 1) / 2) * step;
    root.add(at(well(0.5), x, -0.2, 1.86));
    root.add(at(screw(0.38, MAT.brass), x, -0.2, 1.88));
    root.add(
      wire(
        point(x, -1.2, 0.9),
        [point(x, -2.6, 0.9), point(x * 1.05, -4, 1.1), point(x * 1.15, -5.8, 1.6)],
        jacketOf(terminal.role, terminal.id),
        0.28,
      ),
    );
    root.add(at(print(1.4, 0.6, terminal.mark, { size: 0.52 }), x, 0.6, 1.862));
    return { id: terminal.id, mark: terminal.mark, at: point(x, -0.2, 2), out: FRONT };
  });
  return { root, anchors, front: [-0.5, 0.16], ends: [-0.15, 0.05] };
}

const legs = (
  root: Group,
  type: PartType,
  places: [number, number, number][],
  way: (p: [number, number, number], i: number) => Vector3[],
  r: number,
): Anchor[] =>
  CATALOG[type].terminals.map((terminal, i) => {
    const place = places[i]!;
    root.add(
      wire(
        point(...place),
        way(place, i),
        terminal.role === 'minus' ? 'black' : i === 0 ? 'red' : 'black',
        r,
      ),
    );
    return { id: terminal.id, mark: terminal.mark, at: point(...place), out: FRONT };
  });

function motorBody(plate: string): Group {
  const root = new Group();
  const lie = (item: Object3D) => {
    item.rotation.z = Math.PI / 2;
    return item;
  };
  root.add(lie(rod(3.2, 8, MAT.cast)));
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    if (Math.sin(angle) > 0.75) continue;
    const fin = box(7.4, 0.55, 0.16, MAT.cast, 0.04);
    fin.rotation.x = -angle + Math.PI / 2 + Math.PI / 2;
    root.add(at(fin, 0, Math.sin(angle) * 3.35, Math.cos(angle) * 3.35));
  }
  for (const sign of [-1, 1]) {
    const bell = rod(3.35, 0.9, MAT.cast, 2.7, 48);
    bell.rotation.z = -sign * (Math.PI / 2);
    root.add(at(bell, sign * 4.4, 0, 0));
  }
  root.add(at(lie(rod(0.55, 3.2, MAT.steel)), 6.4, 0, 0));
  root.add(at(box(1.4, 0.2, 0.3, MAT.steel, 0.04), 7.1, 0.52, 0));
  for (const x of [-2.6, 2.6]) root.add(at(box(1.5, 0.7, 6.6, MAT.cast, 0.15), x, -3.5, 0));
  root.add(at(box(6, 1.4, 4, MAT.cast, 0.25), 0, 3.7, 0));
  root.add(at(box(5.4, 0.2, 3.4, MAT.dark, 0.05), 0, 4.42, 0));
  root.add(at(print(2.8, 1.3, plate, { size: 0.42, background: '#d8dcdd' }), -1.4, 0.2, 3.72));
  return root;
}

const BUILD: Record<PartType, () => Model> = {
  supply1: () => supply('supply1'),
  supply3: () => supply('supply3'),
  isolator: () =>
    railDevice('isolator', (root) => {
      root.add(lever(0, 2.7, true, MAT.red));
      root.add(at(print(3, 0.6, '40 A', { size: 0.5, weight: 800 }), 0, 1.72, NOSE + 0.012));
      root.add(at(print(3, 0.4, '230/400 V~', { size: 0.24 }), 0, -1.7, NOSE + 0.012));
    }),
  mcb: () => breaker('mcb', 1, 'B16'),
  mcb3: () => breaker('mcb3', 3, 'B16'),
  motorSwitch: () =>
    railDevice('motorSwitch', (root) => {
      root.add(at(box(4.8, 3.6, 0.14, MAT.bodyLow, 0.08), 0, 0, NOSE + 0.05));
      root.add(at(disc(0.92, 0.22, MAT.dark, 0.86), -1.15, 0.25, NOSE + 0.18));
      root.add(at(disc(0.72, 0.34, MAT.white, 0.66), -1.15, 0.25, NOSE + 0.32));
      const pointer = box(0.14, 0.68, 0.08, MAT.orange, 0.02);
      pointer.rotation.z = -0.35;
      root.add(at(pointer, -1.07, 0.42, NOSE + 0.5));
      for (let i = 0; i < 7; i++) {
        const angle = Math.PI * (1.15 - (i / 6) * 1.3);
        const tick = box(0.05, 0.18, 0.03, MAT.dark, 0.01);
        tick.rotation.z = angle - Math.PI / 2;
        root.add(
          at(tick, -1.15 + Math.cos(angle) * 1.08, 0.25 + Math.sin(angle) * 1.08, NOSE + 0.13),
        );
      }
      root.add(at(box(1.45, 0.9, 0.36, MAT.red, 0.08), 1.2, 0.8, NOSE + 0.27));
      root.add(
        at(
          print(0.9, 0.6, 'O', { size: 0.5, color: '#ffffff', weight: 800 }),
          1.2,
          0.8,
          NOSE + 0.46,
        ),
      );
      root.add(at(box(1.45, 0.9, 0.52, MAT.dark, 0.08), 1.2, -0.35, NOSE + 0.35));
      root.add(
        at(
          print(0.9, 0.6, 'I', { size: 0.5, color: '#ffffff', weight: 800 }),
          1.2,
          -0.35,
          NOSE + 0.62,
        ),
      );
      root.add(
        at(print(4.4, 0.45, '3,4 A   690 V~', { size: 0.34, weight: 800 }), 0, -1.45, NOSE + 0.132),
      );
    }),
  fuse: () =>
    railDevice('fuse', (root) => {
      const cap = new Group();
      cap.add(disc(0.8, 1.3, MAT.porcelain, 0.68));
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const ridge = box(0.1, 0.1, 1.0, MAT.porcelain, 0.04);
        cap.add(at(ridge, Math.cos(angle) * 0.76, Math.sin(angle) * 0.76, -0.05));
      }
      cap.add(at(disc(0.36, 0.06, MAT.black), 0, 0, 0.65));
      cap.add(at(disc(0.2, 0.06, MAT.yellow), 0, 0, 0.68));
      root.add(at(cap, 0, 0.35, NOSE + 0.6));
      root.add(at(print(1.6, 0.6, 'gG 16', { size: 0.42, weight: 800 }), 0, -1.3, NOSE + 0.012));
      root.add(at(print(1.6, 0.4, '400 V~', { size: 0.24 }), 0, -1.8, NOSE + 0.012));
    }),
  rcd2: () => residual('rcd2'),
  rcd4: () => residual('rcd4'),
  busN: () => bar('busN'),
  busPE: () => bar('busPE'),
  rail: () => {
    const root = new Group();
    root.add(railPiece(17));
    return { root, anchors: [], front: [-0.55, 0.42], ends: [-0.1, 0.2] };
  },
  joint: () => connector('joint'),
  switch1: () => wallDevice('switch1', (root) => root.add(rocker(0, 5.4, true))),
  switch2: () =>
    wallDevice('switch2', (root) => root.add(rocker(-1.37, 2.66, true), rocker(1.37, 2.66, false))),
  switchTwoWay: () =>
    wallDevice('switchTwoWay', (root) => root.add(rocker(0, 5.4, true, drawArrows))),
  switchInter: () =>
    wallDevice('switchInter', (root) => root.add(rocker(0, 5.4, false, drawCross))),
  push: () => wallDevice('push', (root) => root.add(rocker(0, 5.4, false, drawBell))),
  dimmer: () =>
    wallDevice('dimmer', (root) => {
      root.add(at(box(5.4, 5.4, 0.5, MAT.white, 0.1), 0, 0, 0.6));
      root.add(at(disc(1.75, 1.3, MAT.white, 1.6), 0, 0, 1.4));
      root.add(at(box(0.16, 0.8, 0.06, MAT.orange, 0.03), 0.62, 0.9, 2.06));
      for (let i = 0; i < 11; i++) {
        const angle = Math.PI * (1.25 - (i / 10) * 1.5);
        const tick = box(0.07, 0.26, 0.03, MAT.dark, 0.01);
        tick.rotation.z = angle - Math.PI / 2;
        root.add(at(tick, Math.cos(angle) * 2.2, Math.sin(angle) * 2.2, 0.86));
      }
    }),
  motion: () => {
    const model = wallDevice('motion', (root) => {
      root.add(at(box(5.5, 5.5, 0.7, MAT.white, 0.2), 0, 0, 0.6));
      const dome = solid(
        new SphereGeometry(2.15, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2),
        new MeshPhysicalMaterial({ color: '#f3f4f1', roughness: 0.55, flatShading: true }),
      );
      dome.rotation.x = Math.PI / 2;
      root.add(at(dome, 0, 0.1, 0.9));
      root.add(at(disc(0.14, 0.05, MAT.red), 2.2, -2.2, 0.97));
    });
    return model;
  },
  socket: () =>
    wallDevice(
      'socket',
      (root) => {
        const cover = roundedShape(5.46, 5.46, 0.2);
        cover.holes.push(roundHole(0, 0, 2.15));
        root.add(at(slab(cover, 0.7, MAT.white, 0.08), 0, 0, 0.35));
        const cup = turned(
          [
            [2.16, 0],
            [2.08, -1.7],
            [0, -1.7],
          ],
          new MeshStandardMaterial({ color: '#e9e9e4', roughness: 0.5, side: 2 }),
        );
        cup.rotation.x = Math.PI / 2;
        root.add(at(cup, 0, 0, 1.0));
        for (const sign of [-1, 1]) {
          root.add(at(disc(0.36, 0.04, MAT.bodyLow), sign * 0.95, 0, -0.69));
          root.add(at(disc(0.27, 0.05, MAT.black), sign * 0.95, 0, -0.68));
        }
        root.add(at(disc(0.24, 1.5, MAT.steel, 0.2), 0, 1.1, 0.05));
      },
      -0.8,
    ),
  lamp: () => {
    const root = new Group();
    const anchors = terminalRow(root, CATALOG.lamp.terminals, 4.6);
    root.add(at(box(4.4, 0.3, 2.4, MAT.white, 0.12), 0, 3.65, 0));
    root.add(at(rod(0.12, 2.6, MAT.black), 0, 2.3, 0));
    root.add(
      at(
        turned(
          [
            [0.45, 2.0],
            [0.6, 1.5],
            [1.2, 1.1],
            [3.1, -1.2],
            [3.15, -1.35],
            [3.0, -1.3],
            [1.1, 1.0],
            [0.4, 1.4],
          ],
          new MeshStandardMaterial({
            color: '#2b3034',
            roughness: 0.4,
            metalness: 0.5,
            side: 2,
          }),
        ),
        0,
        -0.6,
        0,
      ),
    );
    root.add(at(bulb(1.15), 0, -2.0, 0));
    return { root, anchors, front: [-0.45, -0.02], ends: [-0.1, 0.1] };
  },
  chandelier: () => {
    const root = new Group();
    const anchors = terminalRow(root, CATALOG.chandelier.terminals, 5.4);
    root.add(at(box(5.2, 0.3, 2.4, MAT.white, 0.12), 0, 4.45, 0));
    root.add(at(rod(0.14, 5, MAT.brass), 0, 1.9, 0));
    root.add(at(solid(new SphereGeometry(0.55, 32, 20), MAT.brass), 0, -0.6, 0));
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + 0.3;
      const arm = solid(new TorusGeometry(1.7, 0.1, 12, 40, Math.PI), MAT.brass);
      arm.rotation.set(0, -angle, Math.PI);
      const [x, z] = [Math.cos(angle), Math.sin(angle)];
      root.add(at(arm, x * 1.7, -0.6, z * 1.7));
      root.add(at(rod(0.32, 0.5, MAT.brass, 0.42), x * 3.4, -0.5, z * 3.4));
      const lit = i < 2;
      root.add(
        at(
          solid(new SphereGeometry(0.75, 32, 20), lit ? MAT.glow : MAT.porcelain),
          x * 3.4,
          0.4,
          z * 3.4,
        ),
      );
    }
    return { root, anchors, front: [-0.45, 0.14], ends: [-0.08, 0.12] };
  },
  heater: () => {
    const root = new Group();
    root.add(at(box(14, 8.6, 1.9, MAT.white, 0.4), 0, 1.4, 0));
    for (let i = 0; i < 12; i++)
      root.add(at(box(11.6, 0.18, 0.1, MAT.dark, 0.04), 0, 4.6 - i * 0.42, 0.93));
    root.add(at(disc(0.75, 0.5, MAT.dark, 0.65), 5.4, -1.7, 1.15));
    root.add(at(box(0.09, 0.45, 0.04, MAT.white, 0.02), 5.4, -1.45, 1.42));
    root.add(at(disc(0.16, 0.1, MAT.lit), 4.1, -1.7, 0.98));
    root.add(at(print(4, 0.8, '2000 W', { size: 0.6 }), -3.6, -1.7, 0.962));
    for (const x of [-5.4, 5.4]) root.add(at(box(0.8, 0.8, 4, MAT.dark, 0.2), x, -3.2, 0));
    const anchors = terminalRow(root, CATALOG.heater.terminals, -4.2, 0.2, {
      step: 1.5,
      up: -1,
    });
    return { root, anchors, front: [-0.5, 0.14], ends: [-0.1, 0.02] };
  },
  motor: () => {
    const root = motorBody('1500 W\n400 V 3~');
    const anchors = CATALOG.motor.terminals.map((terminal, i): Anchor => {
      const x = (i - 1.5) * 1.3;
      root.add(at(rod(0.3, 0.3, MAT.brass, 0.3, 6), x, 4.65, 0.5));
      root.add(at(rod(0.13, 0.8, MAT.brass), x, 4.9, 0.5));
      root.add(
        wire(
          point(x, 4.75, 0.3),
          [point(x, 5.4, -0.6), point(x * 1.05, 6.4, -1.4), point(x * 1.2, 7.8, -1.7)],
          jacketOf(terminal.role, terminal.id),
          0.2,
        ),
      );
      const mark = print(0.9, 0.55, terminal.mark, { size: 0.5, color: '#ffffff' });
      mark.rotation.x = -Math.PI / 2;
      root.add(at(mark, x, 4.535, 1.25));
      return {
        id: terminal.id,
        mark: terminal.mark,
        at: point(x, 5.2, 0.5),
        out: point(0, 0.8, 0.6),
      };
    });
    return { root, anchors, front: [-0.6, 0.3], ends: [-0.12, 0.62] };
  },
  motor6: () => {
    const root = motorBody('1500 W\n400/690 V');
    const [column, row] = [1.45, 0.95];
    const top = 4.52;
    root.add(at(box(4.6, 0.07, 0.42, MAT.copper, 0.03), -0.45, top + 0.12, -row));
    const anchors = CATALOG.motor6.terminals.map((terminal, i): Anchor => {
      const earth = terminal.id === 'PE';
      const x = earth ? 2.35 : ((i % 3) - 1) * column - 0.45;
      const z = i < 3 ? -row : row;
      const wired = i > 2;
      root.add(at(rod(0.28, 0.24, MAT.brass, 0.28, 6), x, top + 0.24, z));
      root.add(at(rod(0.13, 0.7, MAT.brass), x, top + 0.4, z));
      if (wired)
        root.add(
          wire(
            point(x, top + 0.14, z),
            [point(x, top + 0.8, z + 1), point(x * 1.05, top + 1.1, 3), point(x * 1.1, 2.6, 4.6)],
            jacketOf(terminal.role, terminal.id[0]!),
            0.18,
          ),
        );
      const mark = print(0.75, 0.42, terminal.mark, { size: 0.4, color: '#ffffff' });
      mark.rotation.x = -Math.PI / 2;
      root.add(
        at(mark, x + (earth ? 0 : 0.62), top + 0.015, z + (earth ? -0.7 : i < 3 ? 0.55 : -0.55)),
      );
      return {
        id: terminal.id,
        mark: terminal.mark,
        at: point(x, top + 0.75, z),
        out: point(0, 0.8, i < 3 ? -0.6 : 0.6),
      };
    });
    return { root, anchors, front: [-0.4, 0.62], ends: [-0.08, 1.05] };
  },
  relay: () =>
    railDevice('relay', (root) => {
      root.add(at(box(2.8, 3.4, 1.4, MAT.clear, 0.1), 0.7, 0, NOSE + 0.6));
      root.add(at(rod(0.75, 1.7, MAT.copper), 0.2, -0.1, NOSE + 0.75));
      root.add(at(rod(0.85, 0.12, MAT.dark), 0.2, 0.8, NOSE + 0.75));
      root.add(at(rod(0.85, 0.12, MAT.dark), 0.2, -1.0, NOSE + 0.75));
      root.add(at(box(0.12, 2.2, 0.5, MAT.brass, 0.03), 1.45, 0, NOSE + 0.75));
      root.add(at(disc(0.18, 0.08, MAT.lit), -1.9, 1.2, NOSE + 0.02));
      root.add(at(print(1.5, 0.9, '230 V~\n10 A', { size: 0.3 }), -1.75, -0.2, NOSE + 0.012));
    }),
  stairTimer: () =>
    railDevice('stairTimer', (root) => {
      root.add(at(disc(0.95, 0.5, MAT.white, 0.85), 0, 0.2, NOSE + 0.22));
      root.add(at(box(0.16, 0.8, 0.06, MAT.orange, 0.03), 0.2, 0.55, NOSE + 0.49));
      for (let i = 0; i < 9; i++) {
        const angle = Math.PI * (1.2 - (i / 8) * 1.4);
        const tick = box(0.06, 0.22, 0.03, MAT.dark, 0.01);
        tick.rotation.z = angle - Math.PI / 2;
        root.add(at(tick, Math.cos(angle) * 1.2, 0.2 + Math.sin(angle) * 1.2, NOSE + 0.02));
      }
      root.add(at(disc(0.14, 0.06, MAT.lit), 1.35, 1.75, NOSE + 0.02));
      root.add(at(print(3, 0.5, '0,5 – 10 min', { size: 0.34 }), 0, -1.65, NOSE + 0.012));
    }),
  stepRelay: () =>
    railDevice('stepRelay', (root) => {
      root.add(at(box(1.9, 2.3, 0.4, MAT.bodyLow, 0.1), 0, 0.15, NOSE + 0.14));
      root.add(lever(0, 1.1, true, MAT.dark));
      root.add(at(disc(0.14, 0.06, MAT.lit), -1.35, 1.75, NOSE + 0.02));
      root.add(at(print(0.5, 0.5, 'I', { size: 0.4 }), 1.35, 0.9, NOSE + 0.012));
      root.add(at(print(0.5, 0.5, 'O', { size: 0.4 }), 1.35, -0.6, NOSE + 0.012));
      root.add(at(print(3, 0.5, '230 V~  16 A', { size: 0.32 }), 0, -1.65, NOSE + 0.012));
    }),
  contactor: () =>
    railDevice('contactor', (root) => {
      root.add(at(box(5.2, 3.1, 0.5, MAT.bodyLow, 0.12), 0, 0, NOSE + 0.2));
      root.add(at(box(1.5, 1.0, 0.5, MAT.dark, 0.1), 0, 0.3, NOSE + 0.55));
      root.add(at(print(1.2, 0.7, 'I', { size: 0.6, color: '#ffffff' }), 0, 0.3, NOSE + 0.81));
      root.add(at(print(4.6, 0.6, '230 V~   AC-3', { size: 0.36 }), 0, -1.05, NOSE + 0.46));
      root.add(at(disc(0.18, 0.08, MAT.lit), -3.6, 1.3, NOSE + 0.02));
    }),
  bellTransformer: () =>
    railDevice('bellTransformer', (root) => {
      for (let i = 0; i < 6; i++)
        root.add(at(box(2.4, 0.13, 0.04, MAT.black, 0.02), 0, 1.6 - i * 0.32, NOSE + 0.01));
      root.add(
        at(
          print(3.2, 1.3, '230 V~ / 8 V~\n8 VA', { size: 0.42, weight: 800 }),
          0,
          -1.0,
          NOSE + 0.012,
        ),
      );
    }),
  meter: () =>
    railDevice('meter', (root) => {
      root.add(at(box(4.4, 1.5, 0.3, MAT.dark, 0.1), 0, 0.85, NOSE + 0.08));
      root.add(
        at(
          print(4, 1.1, '01482,6 kWh', { size: 0.62, color: '#d7f3dc', background: '#20352a' }),
          0,
          0.85,
          NOSE + 0.24,
        ),
      );
      root.add(at(disc(0.12, 0.06, MAT.red), -2.1, -0.55, NOSE + 0.02));
      root.add(at(print(3.2, 0.5, '1000 imp/kWh', { size: 0.32 }), 0.1, -0.55, NOSE + 0.012));
      root.add(
        at(print(4.4, 0.5, '230 V  50 Hz  5(40) A', { size: 0.32 }), 0, -1.35, NOSE + 0.012),
      );
    }),
  spd: () =>
    railDevice('spd', (root) => {
      for (const x of [-MODULE / 2, MODULE / 2]) {
        root.add(at(box(1.55, 3.7, 0.7, MAT.white, 0.1), x, 0, NOSE + 0.28));
        root.add(at(box(0.62, 0.42, 0.04, MAT.lit, 0.02), x, 1.2, NOSE + 0.64));
        root.add(at(print(1.3, 1.5, 'T2\n275 V~\n20 kA', { size: 0.34 }), x, -0.45, NOSE + 0.642));
      }
    }),
  phaseLamps: () =>
    railDevice('phaseLamps', (root) => {
      [MAT.red, MAT.yellow, MAT.lit].forEach((material, i) => {
        const x = (i - 1) * MODULE;
        root.add(at(disc(0.62, 0.16, MAT.dark), x, 0.35, NOSE + 0.04));
        root.add(at(disc(0.46, 0.4, material, 0.34), x, 0.35, NOSE + 0.2));
        root.add(at(print(1.2, 0.5, `L${i + 1}`, { size: 0.4 }), x, -0.95, NOSE + 0.012));
      });
    }),
  bell: () => {
    const root = new Group();
    const anchors = terminalRow(root, CATALOG.bell.terminals, 3.4, 0.1);
    root.add(at(box(4.4, 4.2, 1.8, MAT.white, 0.4), 0, 0.5, 0));
    const gong = turned(
      [
        ...Array.from({ length: 15 }, (_, i): [number, number] => {
          const angle = (i / 14) * 1.45;
          return [Math.sin(angle) * 2.9, Math.cos(angle) * 1.5 - 0.3];
        }),
        [2.75, -0.2],
        [0, 1.05],
      ],
      MAT.steel,
    );
    gong.rotation.x = Math.PI / 2;
    root.add(at(gong, 0, -3.3, 0.5));
    root.add(at(screw(0.4), 0, -3.3, 1.8));
    root.add(at(rod(0.08, 2.4, MAT.zinc), 1.5, -1.2, 0.4));
    root.add(at(solid(new SphereGeometry(0.3, 24, 16), MAT.brass), 1.5, -0.55, 0.4));
    return { root, anchors, front: [-0.5, 0.14], ends: [-0.1, 0.08] };
  },
  battery: () => {
    const root = new Group();
    root.add(at(box(2.65, 4.5, 1.75, MAT.dark, 0.25), 0, 0, 0));
    root.add(at(box(2.67, 1.4, 1.77, MAT.yellow, 0.25), 0, 1.5, 0));
    root.add(
      at(print(2.2, 1.6, '9 V', { size: 1.1, color: '#ffffff', weight: 850 }), 0, -0.7, 0.885),
    );
    root.add(at(print(2.2, 0.7, '+        −', { size: 0.62, weight: 850 }), 0, 1.5, 0.895));
    root.add(at(rod(0.38, 0.35, MAT.steel, 0.34), -0.65, 2.4, 0));
    root.add(at(rod(0.42, 0.35, MAT.steel, 0.52, 6), 0.65, 2.4, 0));
    const anchors = legs(
      root,
      'battery',
      [
        [-0.65, 2.6, 0],
        [0.65, 2.6, 0],
      ],
      ([x]) => [point(x, 3.2, 0), point(x * 1.3, 4.1, 0.2), point(x * 2.6, 5, 0.1)],
      0.13,
    );
    return { root, anchors, front: [-0.5, 0.2], ends: [-0.12, 0.35] };
  },
  resistor: () => {
    const root = new Group();
    const lie = (item: Object3D) => {
      item.rotation.z = Math.PI / 2;
      return item;
    };
    const clay = new MeshPhysicalMaterial({ color: '#dcc090', roughness: 0.35, clearcoat: 0.6 });
    root.add(lie(solid(new CapsuleGeometry(0.42, 1.9, 12, 32), clay)));
    for (const sign of [-1, 1])
      root.add(at(solid(new SphereGeometry(0.52, 32, 20), clay), sign * 0.98, 0, 0));
    const shades: Record<string, string> = {
      black: '#15181a',
      brown: '#6d3b1c',
      red: '#c22a2a',
      orange: '#e8741c',
      yellow: '#f0c419',
      green: '#2f8f4a',
      blue: '#2a62bd',
      violet: '#7b46ad',
      grey: '#8d9498',
      white: '#f5f5f2',
      gold: '#c9a13b',
    };
    closestBands(470).forEach((band, i) => {
      const place = [-0.98, -0.4, 0.05, 0.95][i]!;
      const ring = lie(
        solid(
          rod(Math.abs(place) > 0.9 ? 0.53 : 0.43, 0.17, MAT.black).geometry,
          new MeshPhysicalMaterial({ color: shades[band] ?? '#c9a13b', roughness: 0.4 }),
        ),
      );
      root.add(at(ring, place, 0, 0));
    });
    for (const sign of [-1, 1]) root.add(at(lie(rod(0.06, 1.5, MAT.steel)), sign * 2.1, 0, 0));
    const anchors = legs(
      root,
      'resistor',
      [
        [-2.7, 0, 0],
        [2.7, 0, 0],
      ],
      ([x]) => [point(x * 1.2, 0, 0), point(x * 1.45, -0.35, 0.1), point(x * 1.65, -1.2, 0.3)],
      0.12,
    );
    return { root, anchors, front: [-0.35, 0.3], ends: [-0.05, 0.15] };
  },
  led: () => {
    const root = new Group();
    const epoxy = new MeshPhysicalMaterial({
      color: '#ff3b30',
      emissive: '#d3140c',
      emissiveIntensity: 0.55,
      roughness: 0.08,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1,
    });
    root.add(at(rod(1.25, 1.7, epoxy), 0, 0.9, 0));
    root.add(
      at(
        solid(new SphereGeometry(1.25, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), epoxy),
        0,
        1.75,
        0,
      ),
    );
    root.add(at(rod(1.48, 0.3, epoxy), 0, 0, 0));
    root.add(at(box(0.9, 0.55, 0.16, MAT.steel, 0.04), 0.35, 1.0, 0));
    root.add(at(box(0.3, 0.75, 0.16, MAT.steel, 0.04), -0.5, 0.95, 0));
    root.add(at(solid(new SphereGeometry(0.16, 16, 12), MAT.glow), 0.25, 1.4, 0));
    root.add(at(box(0.16, 5, 0.16, MAT.steel, 0.03), -0.5, -1.7, 0));
    root.add(at(box(0.16, 4, 0.16, MAT.steel, 0.03), 0.5, -1.2, 0));
    const anchors = legs(
      root,
      'led',
      [
        [-0.5, -3.7, 0.05],
        [0.5, -2.8, 0.05],
      ],
      ([x, y]) => [
        point(x * 1.4, y - 0.9, 0.05),
        point(x * 2.6, y - 1.7, 0.2),
        point(x * 5, y - 2.3, 0.2),
      ],
      0.17,
    );
    return { root, anchors, front: [-0.45, 0.16], ends: [-0.1, 0.05] };
  },
  button: () => {
    const root = new Group();
    root.add(box(3.4, 3.4, 1.5, MAT.dark, 0.12));
    root.add(at(box(3.3, 3.3, 0.14, MAT.zinc, 0.05), 0, 0, 0.8));
    root.add(at(disc(0.98, 0.9, MAT.orange, 0.92), 0, 0, 1.25));
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        root.add(at(disc(0.24, 0.12, MAT.dark), x * 1.25, y * 1.25, 0.9));
        const leg = box(0.55, 0.12, 1.5, MAT.steel, 0.04);
        root.add(at(leg, x * 1.05, y * 1.78, -0.75));
      }
    const anchors = legs(
      root,
      'button',
      [
        [-1.05, -1.8, -1.2],
        [1.05, -1.8, -1.2],
      ],
      ([x, y]) => [
        point(x * 1.1, y - 0.8, -1.1),
        point(x * 1.5, y - 1.7, -0.7),
        point(x * 2.2, y - 2.4, -0.3),
      ],
      0.15,
    );
    return { root, anchors, front: [-0.55, 0.45], ends: [-0.15, 0.02] };
  },
  buzzer: () => {
    const root = new Group();
    root.add(disc(2.2, 1.7, MAT.dark, 2.12));
    root.add(at(disc(0.4, 0.05, MAT.black), 0, 0, 0.86));
    root.add(at(solid(new TorusGeometry(0.42, 0.05, 10, 40), MAT.zinc), 0, 0, 0.88));
    root.add(at(print(1, 1, '+', { size: 1, color: '#ffffff', weight: 850 }), -1.25, 1.0, 0.862));
    for (const x of [-0.8, 0.8]) root.add(at(rod(0.09, 1.2, MAT.steel), x, 2.4, -0.4));
    const anchors = legs(
      root,
      'buzzer',
      [
        [-0.8, 2.8, -0.4],
        [0.8, 2.8, -0.4],
      ],
      ([x, y]) => [
        point(x * 1.05, y + 0.8, -0.3),
        point(x * 1.5, y + 1.6, 0),
        point(x * 2.4, y + 2.2, 0.2),
      ],
      0.14,
    );
    return { root, anchors, front: [-0.5, 0.16], ends: [-0.1, 0.05] };
  },
};

export const buildModel = (type: PartType): Model => BUILD[type]();

export function bareDevice(type: PartType, mark?: string): Model {
  plain = { mark };
  try {
    return buildModel(type);
  } finally {
    plain = null;
  }
}
