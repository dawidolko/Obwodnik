/*
 * How a part lies on the board. A part may be mirrored left to right and then
 * turned clockwise by quarters; both are absent on a part that lies as drawn,
 * so circuits made before turning existed stay the same to the letter. Only
 * the geometry changes: the terminals keep their names, order and roles.
 * poseOf: Both facts as one number, the quarter turns plus four when mirrored.
 * placed: The size and the terminals of a part as it lies; everything that draws or measures asks for this,
 * while the simulation goes on asking specOf.
 * matrixOf: The same change for a drawing, moved so that the turned part still starts at its own corner.
 */
import { type PartSpec, type Side, specOf, type Terminal } from './sim/catalog.ts';
import type { Part } from './sim/types.ts';

type Lying = Pick<Part, 'type' | 'params' | 'turn' | 'flip'>;
export type Matrix = [a: number, b: number, c: number, d: number, e: number, f: number];

const SIDES: Side[] = ['up', 'right', 'down', 'left'];
const TURNS: Matrix[] = [
  [1, 0, 0, 1, 0, 0],
  [0, 1, -1, 0, 0, 0],
  [-1, 0, 0, -1, 0, 0],
  [0, -1, 1, 0, 0, 0],
];

export const poseOf = (part: Pick<Part, 'turn' | 'flip'>): number =>
  (part.turn ?? 0) + (part.flip ? 4 : 0);

export const isUpright = (part: Pick<Part, 'turn'>): boolean => (part.turn ?? 0) % 2 === 0;

export function withPose(part: Part, pose: number): Part {
  const { turn: _turn, flip: _flip, ...rest } = part;
  const turn = (pose % 4) as 0 | 1 | 2 | 3;
  return { ...rest, ...(turn ? { turn } : {}), ...(pose > 3 ? { flip: true as const } : {}) };
}

export function matrixOf(pose: number, w: number, h: number): Matrix {
  const [a, b, c, d] = TURNS[pose % 4]!;
  const way = pose > 3 ? -1 : 1;
  const e = Math.max(0, -a * w, -c * h);
  const f = Math.max(0, -b * w, -d * h);
  return way > 0 ? [a, b, c, d, e, f] : [-a, -b, c, d, e + a * w, f + b * w];
}

const kept = new WeakMap<PartSpec, Map<number, PartSpec>>();

export function placed(part: Lying): PartSpec {
  const spec = specOf(part);
  const pose = poseOf(part);
  if (pose === 0) return spec;
  if (!kept.has(spec)) kept.set(spec, new Map());
  const poses = kept.get(spec)!;
  if (!poses.has(pose)) {
    const [a, b, c, d, e, f] = matrixOf(pose, spec.w, spec.h);
    const place = (terminal: Terminal): Terminal => {
      const side = SIDES.indexOf(terminal.side);
      return {
        ...terminal,
        x: a * terminal.x + c * terminal.y + e,
        y: b * terminal.x + d * terminal.y + f,
        side: SIDES[((pose > 3 ? 4 - side : side) + (pose % 4)) % 4]!,
      };
    };
    const [w, h] = pose % 2 ? [spec.h, spec.w] : [spec.w, spec.h];
    poses.set(pose, { ...spec, w, h, terminals: spec.terminals.map(place) });
  }
  return poses.get(pose)!;
}
