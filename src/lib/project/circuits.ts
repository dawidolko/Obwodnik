/*
 * Dividing the points of a flat into circuits, the load and the voltage drop
 * of each, sharing the phases, and the devices of the consumer unit that
 * follow from them.
 */
import { dropOf } from '../calc.ts';
import { metres, roomAt, routeOf } from './plan.ts';
import {
  APPLIANCES,
  type CircuitKind,
  type Line,
  type Phase,
  type Point,
  type Project,
  SPECS,
} from './types.ts';

const PHASES: Exclude<Phase, 'all'>[] = ['L1', 'L2', 'L3'];
export const PER_LIGHT = 20;
export const PER_SOCKETS = 10;

export type Names = Record<
  CircuitKind | 'hob' | 'oven' | 'dishwasher' | 'washer' | 'boiler',
  string
>;

const kindOf = (project: Project, point: Point): CircuitKind => {
  if (point.type === 'hob') return 'hob';
  if (APPLIANCES.includes(point.type)) return 'appliance';
  if (point.type !== 'socket') return 'light';
  const room = roomAt(project, point.x, point.y)?.kind;
  return room === 'kitchen' ? 'kitchen' : room === 'bathroom' ? 'bathroom' : 'sockets';
};

const newLine = (id: string, kind: CircuitKind, name: string, phases: 1 | 3): Line => {
  const light = kind === 'light';
  const single = kind === 'hob' && phases === 1;
  return {
    id,
    kind,
    name,
    curve: 'B',
    rating: light ? 10 : single ? 32 : 16,
    mm2: light ? 1.5 : single ? 6 : 2.5,
    phase: kind === 'hob' && phases === 3 ? 'all' : 'L1',
    rcd: 1,
  };
};

/* All points divided anew: heavy appliances alone, wet rooms and the kitchen apart, the rest by number. */
export function autoCircuits(project: Project, names: Names): Project {
  const lines: Line[] = [];
  const points = project.points.map((point) => ({
    ...point,
    circuit: undefined as string | undefined,
  }));
  const wired = points.filter((point) => SPECS[point.type].wired);
  const add = (kind: CircuitKind, name: string, list: Point[]) => {
    const id = `c${lines.length + 1}`;
    lines.push(newLine(id, kind, name, project.phases));
    for (const point of list) point.circuit = id;
  };
  for (const [kind, limit] of [
    ['light', PER_LIGHT],
    ['sockets', PER_SOCKETS],
    ['kitchen', PER_SOCKETS],
    ['bathroom', PER_SOCKETS],
  ] as const) {
    const list = wired
      .filter((point) => kindOf(project, point) === kind)
      .sort((a, b) => a.x + a.y / 10 - b.x - b.y / 10);
    const counted =
      kind === 'light' ? list.filter((point) => point.type === 'lamp').length : list.length;
    const parts = Math.ceil(counted / limit) || (list.length > 0 ? 1 : 0);
    const size = Math.ceil(list.length / Math.max(parts, 1));
    for (let i = 0; i < parts; i += 1)
      add(
        kind,
        parts > 1 ? `${names[kind]} ${i + 1}` : names[kind],
        list.slice(i * size, (i + 1) * size),
      );
  }
  for (const point of wired.filter((item) => APPLIANCES.includes(item.type)))
    add(kindOf(project, point), names[point.type as 'hob'], [point]);
  const next = { ...project, points, lines };
  return shareRcds(balance(next));
}

/* The largest load first, each to the phase that carries least so far. */
export function balance(project: Project): Project {
  if (project.phases === 1)
    return { ...project, lines: project.lines.map((line) => ({ ...line, phase: 'L1' as const })) };
  const sum = { L1: 0, L2: 0, L3: 0 };
  const phase = new Map<string, Phase>();
  for (const line of [...project.lines].sort(
    (a, b) => wattsOf(project, b.id) - wattsOf(project, a.id),
  )) {
    const watts = wattsOf(project, line.id);
    if (line.kind === 'hob') {
      phase.set(line.id, 'all');
      for (const item of PHASES) sum[item] += watts / 3;
      continue;
    }
    const least = [...PHASES].sort((a, b) => sum[a] - sum[b])[0]!;
    sum[least] += watts;
    phase.set(line.id, least);
  }
  return {
    ...project,
    lines: project.lines.map((line) => ({ ...line, phase: phase.get(line.id)! })),
  };
}

/* Groups of up to five circuits, the wet rooms in one of their own. */
function shareRcds(project: Project): Project {
  let dry = 0;
  const wet = (line: Line) =>
    line.kind === 'bathroom' ||
    project.points.some(
      (point) =>
        point.circuit === line.id &&
        point.type !== 'lamp' &&
        line.kind === 'appliance' &&
        roomAt(project, point.x, point.y)?.kind === 'bathroom',
    );
  return {
    ...project,
    lines: project.lines.map((line) => ({
      ...line,
      rcd: wet(line) ? 1 : 2 + Math.floor(dry++ / 5),
    })),
  };
}

export const wattsOf = (project: Project, line: string): number =>
  project.points
    .filter((item) => item.circuit === line)
    .reduce((sum, item) => sum + SPECS[item.type].watts, 0);

export const ampsOf = (watts: number, line: Pick<Line, 'phase'>) =>
  watts / (line.phase === 'all' ? 690 : 230);

export function phaseLoad(project: Project): Record<'L1' | 'L2' | 'L3', number> {
  const sum = { L1: 0, L2: 0, L3: 0 };
  for (const line of project.lines) {
    const watts = wattsOf(project, line.id);
    if (line.phase === 'all') for (const item of PHASES) sum[item] += watts / 3;
    else sum[line.phase] += watts;
  }
  return sum;
}

/* Voltage drop to the furthest point at the rated current of the breaker or at its load, the smaller. */
export function dropFor(project: Project, line: Line): { metres: number; percent: number } {
  const { order, board } = routeOf(project, line.id);
  const far = board ? Math.max(0, ...order.map((point) => metres(board, point))) : 0;
  const top = line.rating * (line.phase === 'all' ? 690 : 230);
  const watts =
    line.kind === 'light' || line.kind === 'appliance' || line.kind === 'hob'
      ? Math.min(wattsOf(project, line.id), top)
      : 2300;
  return {
    metres: Math.round(far * 10) / 10,
    percent: far > 0 ? dropOf(watts, far, line.mm2, line.phase === 'all' ? 3 : 1) : 0,
  };
}

export type DeviceKind = 'main' | 'spd' | 'lamps' | 'rcd' | 'mcb' | 'mcb3';
export interface BoardDevice {
  id: string;
  kind: DeviceKind;
  modules: number;
  label: string;
  line?: string;
  rcd?: number;
}
export const ROW = 12;

/* The devices in the order of the current: main switch, surge device, then each group behind its device. */
export function boardOf(project: Project): BoardDevice[] {
  const three = project.phases === 3;
  const list: BoardDevice[] = [
    { id: 'Q0', kind: 'main', modules: three ? 4 : 2, label: three ? '4P 40 A' : '2P 40 A' },
    { id: 'FA', kind: 'spd', modules: three ? 4 : 2, label: 'T2' },
  ];
  if (three) list.push({ id: 'H1', kind: 'lamps', modules: 1, label: 'L1 L2 L3' });
  const groups = [...new Set(project.lines.map((line) => line.rcd))].sort(
    (a, b) => (a || 99) - (b || 99),
  );
  let n = 0;
  groups.forEach((group, i) => {
    if (group > 0)
      list.push({
        id: `FR${i + 1}`,
        kind: 'rcd',
        modules: three ? 4 : 2,
        label: '40 A 30 mA',
        rcd: group,
      });
    for (const line of project.lines.filter((item) => item.rcd === group))
      list.push({
        id: `F${(n += 1)}`,
        kind: line.phase === 'all' ? 'mcb3' : 'mcb',
        modules: line.phase === 'all' ? 3 : 1,
        label: `${line.curve}${line.rating}`,
        line: line.id,
        rcd: group,
      });
  });
  return list;
}

/* Rows of the rail; a group goes to a new row when it does not fit whole and would fit there. */
export function rowsOf(devices: BoardDevice[]): BoardDevice[][] {
  const rows: BoardDevice[][] = [[]];
  let used = 0;
  devices.forEach((item, i) => {
    const group =
      item.kind === 'rcd'
        ? devices
            .slice(i)
            .filter((x) => x.rcd === item.rcd)
            .reduce((sum, x) => sum + x.modules, 0)
        : item.modules;
    if (used + item.modules > ROW || (item.kind === 'rcd' && used + group > ROW && group <= ROW)) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1)!.push(item);
    used += item.modules;
  });
  return rows;
}

export interface BoardWire {
  from: string;
  to: string;
  cores: string;
  mm2: number;
}
/* The wiring of the board, wire by wire, in the order of work. */
export function boardWires(project: Project): BoardWire[] {
  const devices = boardOf(project);
  const three = project.phases === 3;
  const feed = three ? 'L1 L2 L3 N' : 'L N';
  const out: BoardWire[] = [
    { from: 'WLZ', to: 'Q0', cores: feed, mm2: 10 },
    { from: 'WLZ', to: 'PE', cores: 'PE', mm2: 10 },
    { from: 'Q0', to: 'FA', cores: three ? 'L1 L2 L3 N' : 'L N', mm2: 6 },
    { from: 'FA', to: 'PE', cores: 'PE', mm2: 6 },
  ];
  if (three) out.push({ from: 'Q0', to: 'H1', cores: 'L1 L2 L3 N', mm2: 1.5 });
  for (const item of devices) {
    if (item.kind === 'rcd') {
      out.push(
        { from: 'Q0', to: item.id, cores: feed, mm2: 6 },
        { from: item.id, to: `N${item.id.slice(2)}`, cores: 'N', mm2: 6 },
      );
    }
    const line = project.lines.find((x) => x.id === item.line);
    if (!line) continue;
    const parent = devices.find((x) => x.kind === 'rcd' && x.rcd === item.rcd && item.rcd! > 0);
    const phase = line.phase === 'all' ? 'L1 L2 L3' : three ? line.phase : 'L';
    out.push({ from: parent?.id ?? 'Q0', to: item.id, cores: phase, mm2: 4 });
    out.push({
      from: item.id,
      to: line.name,
      cores: `${phase}, N ${parent ? `(N${parent.id.slice(2)})` : ''}, PE`.replace(' ,', ','),
      mm2: line.mm2,
    });
  }
  return out;
}
