/*
 * Which terminals are joined, looked at without running the circuit. Three
 * depths are used: "wired" follows wires, connectors, bars and the brass plates
 * of a motor; "fed"
 * also passes through protective devices; "any" also passes through every
 * switch contact in whatever position. The diagnostics compare the depths to
 * tell a missing wire from an open switch.
 */
import { specOf, splitRef } from './catalog.ts';
import {
  contactPairs,
  isOvercurrent,
  isProtective,
  isResidual,
  platesOf,
  polesOf,
} from './engine.ts';
import type { Circuit, Part } from './types.ts';

export interface Nets {
  same: (a: string, b: string) => boolean;
  members: (ref: string) => string[];
  has: (ref: string, supplyTerminals: string[]) => boolean;
}

export type Through = (part: Part) => [string, string][];

const joints = new Set(['busN', 'busPE', 'joint']);

export function buildNets(circuit: Circuit, through: Through = () => []): Nets {
  const parent = new Map<string, string>();
  const find = (ref: string): string => {
    let root = ref;
    while ((parent.get(root) ?? root) !== root) root = parent.get(root)!;
    return root;
  };
  const join = (a: string, b: string) => {
    parent.set(find(a), find(b));
  };
  for (const part of circuit.parts) {
    const { terminals } = specOf(part);
    for (const terminal of terminals)
      parent.set(`${part.id}.${terminal.id}`, `${part.id}.${terminal.id}`);
    if (joints.has(part.type))
      for (const terminal of terminals)
        join(`${part.id}.${terminals[0]!.id}`, `${part.id}.${terminal.id}`);
    for (const [a, b] of platesOf(part)) join(`${part.id}.${a}`, `${part.id}.${b}`);
  }
  for (const wire of circuit.wires)
    if (parent.has(wire.a) && parent.has(wire.b)) join(wire.a, wire.b);
  for (const part of circuit.parts)
    for (const [a, b] of through(part)) join(`${part.id}.${a}`, `${part.id}.${b}`);
  const refs = [...parent.keys()];
  return {
    same: (a, b) => find(a) === find(b),
    members: (ref) => refs.filter((other) => find(other) === find(ref)),
    has: (ref, targets) => targets.some((target) => find(target) === find(ref)),
  };
}

export const protectionPoles: Through = (part) =>
  isProtective(part.type) ? polesOf(part.type) : part.type === 'meter' ? contactPairs('meter') : [];

export const everyContact: Through = (part) => [
  ...protectionPoles(part),
  ...contactPairs(part.type),
];

export const withoutOvercurrent: Through = (part) =>
  isOvercurrent(part.type) ? [] : everyContact(part);

export const withoutResidual: Through = (part) => (isResidual(part.type) ? [] : everyContact(part));

export function supplyTerminals(circuit: Circuit): {
  lines: string[];
  neutrals: string[];
  earths: string[];
} {
  const out = { lines: [] as string[], neutrals: [] as string[], earths: [] as string[] };
  for (const part of circuit.parts) {
    if (part.type !== 'supply1' && part.type !== 'supply3') continue;
    for (const terminal of specOf(part).terminals) {
      const ref = `${part.id}.${terminal.id}`;
      if (terminal.role === 'line') out.lines.push(ref);
      else if (terminal.role === 'neutral') out.neutrals.push(ref);
      else out.earths.push(ref);
    }
  }
  return out;
}

export function isWired(circuit: Circuit, partId: string): boolean {
  return circuit.wires.some(
    (wire) => splitRef(wire.a)[0] === partId || splitRef(wire.b)[0] === partId,
  );
}
