/*
 * Building blocks of the 3D models: materials, rounded solids, screws, printed
 * marks and wire ends. One unit is one centimetre, the front of a device looks
 * along +z and its top along +y.
 */
import {
  type BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { TerminalRole } from '../sim/index.ts';

const plastic = (color: string, roughness = 0.42) =>
  new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.15, clearcoatRoughness: 0.5 });
const metal = (color: string, roughness = 0.28) =>
  new MeshStandardMaterial({ color, roughness, metalness: 1 });

export const MAT = {
  body: plastic('#e8e9e6'),
  bodyLow: plastic('#d3d6d3'),
  white: plastic('#f7f7f4', 0.3),
  dark: plastic('#24282b', 0.5),
  black: plastic('#121416', 0.6),
  yellow: plastic('#ffc21a', 0.35),
  orange: plastic('#e8590c', 0.4),
  red: plastic('#c8202b', 0.4),
  green: plastic('#1f8a45', 0.4),
  blue: plastic('#1f63c4', 0.4),
  porcelain: plastic('#fbfaf5', 0.16),
  steel: metal('#c3c9cc'),
  zinc: metal('#aeb6ba', 0.42),
  brass: metal('#d6a94a'),
  copper: metal('#d07b45'),
  cast: new MeshStandardMaterial({ color: '#5d7482', roughness: 0.6, metalness: 0.35 }),
  cabinet: new MeshStandardMaterial({ color: '#c9cdca', roughness: 0.6 }),
  clear: new MeshPhysicalMaterial({
    color: '#dfe9ec',
    roughness: 0.08,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1,
    depthWrite: false,
  }),
  glow: new MeshStandardMaterial({
    color: '#fff3d0',
    emissive: '#ffc766',
    emissiveIntensity: 1.7,
    roughness: 0.35,
  }),
  lit: new MeshBasicMaterial({ color: '#58e08a' }),
};

const JACKETS: Record<string, Material> = {
  brown: plastic('#5f2f12', 0.55),
  black: plastic('#1c1f21', 0.55),
  grey: plastic('#878e92', 0.55),
  blue: plastic('#135fc2', 0.5),
  earth: plastic('#1f8a3e', 0.5),
  red: plastic('#cc2430', 0.5),
};
const STRIPE = plastic('#f5cf1b', 0.5);

export type Jacket = keyof typeof JACKETS;
/* The second and the third line conductor, by the names of their terminals. */
const SECOND = new Set(['L2', 'i2', 'o2', '3', '4', 'V']);
const THIRD = new Set(['L3', 'i3', 'o3', '5', '6', 'W']);
export const jacketOf = (role: TerminalRole, id = ''): Jacket => {
  if (role === 'neutral') return 'blue';
  if (role === 'earth') return 'earth';
  if (role === 'plus') return 'red';
  if (role === 'minus' || role === 'switched') return 'black';
  if (role === 'signal') return 'grey';
  return SECOND.has(id) ? 'black' : THIRD.has(id) ? 'grey' : 'brown';
};

export const at = <T extends { position: Vector3 }>(
  item: T,
  x: number,
  y: number,
  z: number,
): T => {
  item.position.set(x, y, z);
  return item;
};
export const solid = (geometry: BufferGeometry, material: Material) => {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};
export const box = (w: number, h: number, d: number, material: Material, r = 0.08) =>
  solid(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), material);
export const rod = (r: number, length: number, material: Material, to = r, sides = 40) =>
  solid(new CylinderGeometry(to, r, length, sides), material);
/* A round part whose axis looks at the viewer. */
export const disc = (r: number, depth: number, material: Material, to = r) => {
  const mesh = rod(r, depth, material, to);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
};
export const turned = (points: [number, number][], material: Material, sides = 64) => {
  const mesh = solid(
    new LatheGeometry(
      points.map(([x, y]) => new Vector2(x, y)),
      sides,
    ),
    material,
  );
  return mesh;
};

export const roundedShape = (w: number, h: number, r: number): Shape => {
  const [x, y] = [w / 2, h / 2];
  const shape = new Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
};
export const roundHole = (x: number, y: number, r: number): Path =>
  new Path().absarc(x, y, r, 0, Math.PI * 2, true) as Path;
export const slotHole = (x: number, y: number, w: number, h: number): Path => {
  const path = new Path();
  const r = h / 2;
  const s = w / 2 - r;
  path.moveTo(x - s, y - r);
  path.absarc(x - s, y, r, -Math.PI / 2, Math.PI / 2, true);
  path.absarc(x + s, y, r, Math.PI / 2, -Math.PI / 2, true);
  return path;
};
export const rectHole = (x: number, y: number, w: number, h: number): Path => {
  const path = new Path();
  path.moveTo(x - w / 2, y - h / 2);
  path.lineTo(x - w / 2, y + h / 2);
  path.lineTo(x + w / 2, y + h / 2);
  path.lineTo(x + w / 2, y - h / 2);
  path.closePath();
  return path;
};
/* A flat outline given a thickness, its back at z = 0. */
export const slab = (shape: Shape, depth: number, material: Material, bevel = 0.06) => {
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geometry.translate(0, 0, bevel);
  return solid(geometry, material);
};

/* A screw head with a cross slot, looking at the viewer. */
export const screw = (r = 0.34, material: Material = MAT.steel) => {
  const group = new Group();
  group.add(disc(r, 0.16, material, r * 0.92));
  for (const turn of [0, Math.PI / 2]) {
    const cut = box(r * 1.35, r * 0.2, 0.04, MAT.black, 0.01);
    cut.rotation.z = turn + 0.5;
    group.add(at(cut, 0, 0, 0.08));
  }
  return group;
};
/* The dark well around a terminal screw. */
export const well = (r = 0.5) => at(disc(r, 0.04, MAT.black), 0, 0, 0);

export interface Print {
  size?: number;
  color?: string;
  weight?: number;
  background?: string;
}
/* Printed text, or any drawing, as a thin sheet in front of a surface. */
export function print(
  w: number,
  h: number,
  draw: string | ((context: CanvasRenderingContext2D, px: number) => void),
  { size = h * 0.8, color = '#1b1f22', weight = 700, background }: Print = {},
) {
  const px = Math.min(160, 900 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * px);
  canvas.height = Math.round(h * px);
  const context = canvas.getContext('2d')!;
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.fillStyle = color;
  context.strokeStyle = color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  if (typeof draw === 'string') {
    const lines = draw.split('\n');
    context.font = `${weight} ${size * px}px "Encode Sans", Arial, sans-serif`;
    lines.forEach((line, i) =>
      context.fillText(
        line,
        canvas.width / 2,
        canvas.height / 2 + (i - (lines.length - 1) / 2) * size * px * 1.2 + size * px * 0.05,
        canvas.width,
      ),
    );
  } else draw(context, px);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const mesh = new Mesh(
    new PlaneGeometry(w, h),
    new MeshStandardMaterial({
      map: texture,
      transparent: !background,
      roughness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  return mesh;
}

/* The end of a wire: jacket, bare copper at the terminal, the far end cut flat. */
export function wire(from: Vector3, way: Vector3[], jacket: Jacket, r = 0.17): Group {
  const group = new Group();
  const curve = new CatmullRomCurve3([from, ...way]);
  const length = curve.getLength();
  const strip = Math.min(0.55, length * 0.25);
  const copper = new CatmullRomCurve3(
    [0, 0.5, 1].map((share) => curve.getPointAt((share * strip * 1.3) / length)),
  );
  const covered = new CatmullRomCurve3(
    Array.from({ length: 18 }, (_, i) =>
      curve.getPointAt(strip / length + (1 - strip / length) * (i / 17)),
    ),
  );
  group.add(solid(new TubeGeometry(copper, 12, r * 0.62, 14), MAT.copper));
  group.add(solid(new TubeGeometry(covered, 40, r, 18), JACKETS[jacket]!));
  if (jacket === 'earth') {
    for (const turn of [0, Math.PI]) {
      const frames = covered.computeFrenetFrames(80);
      const points = Array.from({ length: 81 }, (_, i) => {
        const angle = turn + i * 0.24;
        return covered
          .getPointAt(i / 80)
          .addScaledVector(frames.normals[i]!, Math.cos(angle) * r * 0.74)
          .addScaledVector(frames.binormals[i]!, Math.sin(angle) * r * 0.74);
      });
      group.add(solid(new TubeGeometry(new CatmullRomCurve3(points), 160, r * 0.36, 8), STRIPE));
    }
  }
  const end = new Mesh(new CircleGeometry(r * 0.62, 20), MAT.copper);
  end.position.copy(curve.getPointAt(1));
  end.lookAt(end.position.clone().add(curve.getTangentAt(1)));
  end.position.addScaledVector(curve.getTangentAt(1), 0.01);
  const rim = new Mesh(new CircleGeometry(r, 20), JACKETS[jacket]!);
  rim.position.copy(curve.getPointAt(1)).addScaledVector(curve.getTangentAt(1), 0.005);
  rim.quaternion.copy(end.quaternion);
  (rim.material as Material).side = DoubleSide;
  group.add(rim, end);
  return group;
}
export const point = (x: number, y: number, z: number) => new Vector3(x, y, z);
