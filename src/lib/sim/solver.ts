/*
 * Nodal analysis: given resistors and real voltage sources (a source always
 * has an internal resistance), it returns the voltage of every node. All
 * impedances are treated as resistances, so one matrix serves the real part,
 * the imaginary part and the direct-current part of the sources at once.
 * A tiny conductance from every node to earth keeps unconnected islands
 * solvable; it is far too small to show in any reading.
 * branchCurrent: Current from a to b through a branch, a source driving current out of a.
 */
import type { Phasor } from './types.ts';

export const GROUND = '0';

export interface Branch {
  a: string;
  b: string;
  ohms: number;
  emf?: Phasor;
  tag?: string;
}

const LEAK_TO_GROUND = 1e-8;

export function solve(branches: Branch[]): Map<string, Phasor> {
  const index = new Map<string, number>();
  const nodeIndex = (node: string): number => {
    if (node === GROUND) return -1;
    const known = index.get(node);
    if (known !== undefined) return known;
    index.set(node, index.size);
    return index.size - 1;
  };
  const rows = branches.map((branch) => ({
    a: nodeIndex(branch.a),
    b: nodeIndex(branch.b),
    g: 1 / branch.ohms,
    emf: branch.emf,
  }));
  const n = index.size;
  const width = n + 3;
  const m = Array.from({ length: n }, () => new Float64Array(width));
  for (let i = 0; i < n; i += 1) m[i]![i]! += LEAK_TO_GROUND;
  for (const { a, b, g, emf } of rows) {
    if (a >= 0) m[a]![a]! += g;
    if (b >= 0) m[b]![b]! += g;
    if (a >= 0 && b >= 0) {
      m[a]![b]! -= g;
      m[b]![a]! -= g;
    }
    if (emf) {
      for (let k = 0; k < 3; k += 1) {
        if (a >= 0) m[a]![n + k]! += g * emf[k]!;
        if (b >= 0) m[b]![n + k]! -= g * emf[k]!;
      }
    }
  }
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < n; row += 1)
      if (Math.abs(m[row]![col]!) > Math.abs(m[pivot]![col]!)) pivot = row;
    if (pivot !== col) [m[col], m[pivot]] = [m[pivot]!, m[col]!];
    const head = m[col]!;
    for (let row = col + 1; row < n; row += 1) {
      const line = m[row]!;
      if (line[col] === 0) continue;
      const factor = line[col]! / head[col]!;
      for (let k = col; k < width; k += 1) line[k]! -= factor * head[k]!;
    }
  }
  const x = Array.from({ length: n }, (): Phasor => [0, 0, 0]);
  for (let row = n - 1; row >= 0; row -= 1) {
    const line = m[row]!;
    for (let k = 0; k < 3; k += 1) {
      let sum = line[n + k]!;
      for (let col = row + 1; col < n; col += 1) sum -= line[col]! * x[col]![k]!;
      x[row]![k] = sum / line[row]!;
    }
  }
  const volts = new Map<string, Phasor>([[GROUND, [0, 0, 0]]]);
  for (const [node, i] of index) volts.set(node, x[i]!);
  return volts;
}

export const subtract = (a: Phasor, b: Phasor): Phasor => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: Phasor, b: Phasor): Phasor => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a: Phasor, by: number): Phasor => [a[0] * by, a[1] * by, a[2] * by];
export const size = (a: Phasor): number => Math.hypot(a[0], a[1], a[2]);

export function branchCurrent(branch: Branch, volts: Map<string, Phasor>): Phasor {
  const drop = subtract(volts.get(branch.a)!, volts.get(branch.b)!);
  return scale(branch.emf ? subtract(drop, branch.emf) : drop, 1 / branch.ohms);
}
