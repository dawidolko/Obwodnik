/*
 * The flat under voltage: which lamps burn and which appliances run, the
 * current of each circuit, what trips and why, and a hidden fault to look for.
 */
import { ampsOf } from './circuits.ts';
import { roomAt } from './plan.ts';
import { isSwitch, type Point, type Project, SPECS } from './types.ts';

export type FaultKind = 'short' | 'leak' | 'neutral' | 'earth';
export const FAULT_KINDS: FaultKind[] = ['short', 'leak', 'neutral', 'earth'];
export interface Hidden {
  point: string;
  kind: FaultKind;
}
export interface Trial {
  /* Switches that are on and appliances that run, by the id of the point. */
  on: string[];
  /* Circuits switched off by hand or tripped, and groups of a residual-current device. */
  off: string[];
  offRcd: number[];
  hidden?: Hidden;
}
export const REST: Trial = { on: [], off: [], offRcd: [] };

export interface Trip {
  cause: 'short' | 'overload' | 'leak';
  line?: string;
  rcd?: number;
  amps?: number;
}

/* A lamp follows the switches of its room; without a switch there it follows its own tap. */
export function lampOn(project: Project, trial: Trial, lamp: Point): boolean {
  const room = roomAt(project, lamp.x, lamp.y);
  const switches = project.points.filter(
    (item) => isSwitch(item.type) && roomAt(project, item.x, item.y) === room,
  );
  if (switches.length === 0) return trial.on.includes(lamp.id);
  return switches.filter((item) => trial.on.includes(item.id)).length % 2 === 1;
}

export function liveLine(project: Project, trial: Trial, line?: string): boolean {
  const own = project.lines.find((item) => item.id === line);
  return (
    Boolean(own) &&
    !trial.off.includes(own!.id) &&
    !(own!.rcd > 0 && trial.offRcd.includes(own!.rcd))
  );
}

/* The sockets run a kettle when switched on by a tap. */
export const KETTLE = 2200;
export function runs(project: Project, trial: Trial, point: Point): boolean {
  if (!liveLine(project, trial, point.circuit)) return false;
  if (trial.hidden?.point === point.id && trial.hidden.kind === 'neutral') return false;
  return point.type === 'lamp'
    ? lampOn(project, trial, point)
    : trial.on.includes(point.id) && !isSwitch(point.type);
}
const drawn = (point: Point) => (point.type === 'socket' ? KETTLE : SPECS[point.type].watts);

export function currents(project: Project, trial: Trial): Record<string, number> {
  return Object.fromEntries(
    project.lines.map((line) => [
      line.id,
      ampsOf(
        project.points
          .filter((item) => item.circuit === line.id && runs(project, trial, item))
          .reduce((sum, item) => sum + drawn(item), 0),
        line,
      ),
    ]),
  );
}

/* Lets the protection act until nothing more changes. */
export function settle(project: Project, trial: Trial): { trial: Trial; trips: Trip[] } {
  const trips: Trip[] = [];
  let now = trial;
  const fault = trial.hidden;
  const point = project.points.find((item) => item.id === fault?.point);
  if (fault && point && liveLine(project, now, point.circuit)) {
    const line = project.lines.find((item) => item.id === point.circuit)!;
    if (fault.kind === 'short') {
      now = { ...now, off: [...now.off, line.id] };
      trips.push({ cause: 'short', line: line.id });
    } else if (fault.kind === 'leak' && line.rcd > 0) {
      now = { ...now, offRcd: [...now.offRcd, line.rcd] };
      trips.push({ cause: 'leak', rcd: line.rcd, line: line.id });
    }
  }
  for (const line of project.lines) {
    const amps = currents(project, now)[line.id]!;
    if (amps > line.rating * 1.45) {
      now = { ...now, off: [...now.off, line.id] };
      trips.push({ cause: 'overload', line: line.id, amps });
    }
  }
  return { trial: now, trips };
}

/* What a tester shows at a point. */
export function probe(project: Project, trial: Trial, point: Point) {
  const live = liveLine(project, trial, point.circuit);
  const here = trial.hidden?.point === point.id ? trial.hidden.kind : undefined;
  return {
    ln: live && here !== 'neutral' ? 230 : 0,
    lpe: live && here !== 'earth' ? 230 : 0,
    pe: here === 'earth' ? undefined : 0.3,
    iso: here === 'short' ? 0 : here === 'leak' ? 0.02 : 500,
  };
}

/* A fault at a socket or an appliance that stands on a circuit. */
export function hide(project: Project, random: () => number): Hidden | undefined {
  const list = project.points.filter(
    (item) => item.circuit && !isSwitch(item.type) && item.type !== 'push' && item.type !== 'lamp',
  );
  const point = list[Math.floor(random() * list.length)];
  return (
    point && { point: point.id, kind: FAULT_KINDS[Math.floor(random() * FAULT_KINDS.length)]! }
  );
}
