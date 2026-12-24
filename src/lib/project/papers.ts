/*
 * The papers of a project: the plan with symbols, the single-line diagram and
 * the board as clean SVG, the table of circuits and the list of materials.
 */
import { SYMBOLS } from '../draw/standard.ts';
import { escapeText as e } from '../draw/svg.ts';
import { ampsOf, type BoardDevice, boardOf, dropFor, ROW, wattsOf } from './circuits.ts';
import { inward, nameSpots, outline, routeOf } from './plan.ts';
import { type Point, type Project, SPECS } from './types.ts';

/* The symbol of a point: from the printed ones, or a box with a letter for an appliance. */
const LETTER: Partial<Record<Point['type'], string>> = {
  hob: 'P',
  oven: 'PK',
  dishwasher: 'ZM',
  washer: 'PR',
  boiler: 'B',
  board: 'R',
};
/* The letter as part of a spoken name, so that what is seen can also be said. */
export const letterOf = ({ type }: Point): string =>
  type !== 'board' && LETTER[type] ? ` ${LETTER[type]}` : '';

export function pointMark(point: Point): string {
  if (point.type === 'bath' || point.type === 'shower') {
    const { w, h } = outline(point);
    const cross =
      point.type === 'shower'
        ? `<path d="M${-w / 2} ${-h / 2}L${w / 2} ${h / 2}M${w / 2} ${-h / 2}L${-w / 2} ${h / 2}" class="pp-thin"/>`
        : `<rect x="${-w / 2 + 8}" y="${-h / 2 + 8}" width="${w - 16}" height="${h - 16}" rx="16" class="pp-thin"/>`;
    return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" class="pp-tub"/>${cross}`;
  }
  const letter = LETTER[point.type];
  if (letter) {
    const [w, h] = SPECS[point.type].size;
    const [a, b] = point.turn % 180 === 0 ? [w, h] : [h, w];
    const dy = point.type === 'board' ? 0 : 6;
    return `<rect x="${-a / 2}" y="${-b / 2}" width="${a}" height="${b}" rx="3" class="pp-box${point.type === 'board' ? ' pp-board' : ''}"/>${point.type === 'board' ? '' : `<text y="${dy}" class="pp-letter">${letter}</text>`}`;
  }
  const { inner } = SYMBOLS[point.type as 'socket'].plan!;
  const [dx, dy] = inward(point.turn);
  const drawn = (anchor: number, turn: number) =>
    `<g transform="translate(${dx * 5} ${dy * 5}) rotate(${turn}) scale(0.42) translate(-70 ${-anchor})">${inner}</g>`;
  if (point.type === 'lamp')
    return `<g class="pp-mark"><g transform="scale(0.44) translate(-70 -70)">${inner}</g></g>`;
  /* A socket hangs on its stem, a switch stands on its circle, signs with letters never turn. */
  const mark =
    point.type === 'socket'
      ? drawn(22, point.turn)
      : point.type === 'push' || point.type === 'motion'
        ? `<g transform="translate(${dx * 21} ${dy * 21}) scale(0.42) translate(-70 -70)">${inner}</g>`
        : drawn(point.type === 'switchTwoWay' ? 126 : 101, point.turn + 180);
  return `<g class="pp-mark">${mark}</g>`;
}

export function planBox(project: Project, margin = 60) {
  const left = Math.min(...project.rooms.map((r) => r.x)) - margin;
  const top = Math.min(...project.rooms.map((r) => r.y)) - margin;
  return {
    x: left,
    y: top,
    w: Math.max(...project.rooms.map((r) => r.x + r.w)) + margin - left,
    h: Math.max(...project.rooms.map((r) => r.y + r.h)) + margin - top,
  };
}

/* Sizes in metres the way the language writes them. */
export const metresText = (value: number, lang: string, digits = 2) =>
  value.toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export function planPaper(project: Project, lang: string): string {
  const box = planBox(project);
  const rooms = project.rooms
    .map(
      (r) =>
        `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" class="pp-room ${r.kind === 'outside' ? 'outside' : ''}"/>`,
    )
    .join('');
  const spots = nameSpots(project);
  const names = project.rooms
    .map((r) => {
      const { x, y } = spots.get(r.id)!;
      return `<text x="${x}" y="${y - 2}" class="pp-name">${e(r.name)}</text><text x="${x}" y="${y + 17}" class="pp-small">${metresText((r.w * r.h) / 10000, lang, 1)} m²</text>`;
    })
    .join('');
  const gaps = project.openings
    .map(
      (o) =>
        `<rect x="${o.x - (o.upright ? 7 : o.w / 2)}" y="${o.y - (o.upright ? o.w / 2 : 7)}" width="${o.upright ? 14 : o.w}" height="${o.upright ? o.w : 14}" class="pp-gap ${o.kind}"/>`,
    )
    .join('');
  const points = project.points
    .map((p) => `<g transform="translate(${p.x} ${p.y})">${pointMark(p)}</g>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" class="paper-svg">${rooms}${gaps}${names}${points}</svg>`;
}

/* The single-line diagram: one stroke per cable, small slashes for the number of cores. */
export function singleLine(project: Project, lang: string): string {
  const devices = boardOf(project);
  const lines = devices.filter((item) => item.line);
  const step = 96;
  const width = Math.max(560, 90 + lines.length * step);
  const cores = (x: number, y: number, n: number) =>
    `<path d="M${x - 6} ${y + 5}l12 -10" class="pp-thin"/><text x="${x + 9}" y="${y + 4}" class="pp-small start">${n}</text>`;
  const box = (x: number, y: number, a: string, b: string) =>
    `<rect x="${x - 34}" y="${y}" width="68" height="44" rx="3" class="pp-box"/><text x="${x}" y="${y + 18}" class="pp-mid">${e(a)}</text><text x="${x}" y="${y + 34}" class="pp-small">${e(b)}</text>`;
  const three = project.phases === 3;
  let out = `<text x="60" y="22" class="pp-mid start">WLZ ${three ? '5' : '3'} × 10 mm²</text><path d="M44 8V150" class="pp-line"/>${cores(44, 34, three ? 5 : 3)}${box(44, 50, 'Q0', devices[0]!.label)}<path d="M44 150H${width - 30}" class="pp-bus"/>`;
  out += `<path d="M150 150V96" class="pp-line"/>${box(150, 52, 'FA', 'T2')}`;
  if (three) out += `<path d="M240 150V96" class="pp-line"/>${box(240, 52, 'H1', 'L1 L2 L3')}`;
  const groups = [...new Set(lines.map((item) => item.rcd))];
  let i = 0;
  for (const group of groups) {
    const own = lines.filter((item) => item.rcd === group);
    const rcd = devices.find((item) => item.kind === 'rcd' && item.rcd === group && group! > 0);
    const from = 70 + i * step;
    const to = from + (own.length - 1) * step;
    const mid = (from + to) / 2;
    out += `<path d="M${mid} 150V${rcd ? 180 : 262}" class="pp-line"/>`;
    if (rcd)
      out += `${box(mid, 180, rcd.id, rcd.label.replace('40 A ', ''))}<path d="M${mid} 224V262" class="pp-line"/>`;
    out += `<path d="M${from} 262H${to}" class="pp-bus"/>`;
    for (const item of own) {
      const x = 70 + i * step;
      const line = project.lines.find((l) => l.id === item.line)!;
      out += `<path d="M${x} 262V420" class="pp-line"/>${box(x, 286, item.id, item.label)}${cores(x, 356, line.phase === 'all' ? 5 : 3)}<text x="${x}" y="438" class="pp-small">${line.phase === 'all' ? '5' : '3'} × ${line.mm2.toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-GB')} mm²</text><text x="${x}" y="456" class="pp-small">${line.phase === 'all' ? 'L1-L3' : line.phase}</text><text transform="translate(${x + 4} 472) rotate(90)" class="pp-mid start">${e(line.name)}</text>`;
      i += 1;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 640" class="paper-svg">${out}</svg>`;
}

export const MODULE = 36;
export function deviceBox(rows: BoardDevice[][]) {
  return rows.flatMap((row, r) => {
    let x = 0;
    return row.map((item) => {
      const place = { item, x: 24 + x * MODULE, y: 30 + r * 190, w: item.modules * MODULE, h: 120 };
      x += item.modules;
      return place;
    });
  });
}
export const boardSize = (rows: BoardDevice[][]) => ({
  w: 48 + ROW * MODULE,
  h: 20 + rows.length * 190,
});

export interface CircuitRow {
  mark: string;
  name: string;
  points: number;
  watts: number;
  amps: number;
  device: string;
  cable: string;
  phase: string;
  metres: number;
  cableMetres: number;
  drop: number;
  rcd: string;
}
export function circuitTable(project: Project): CircuitRow[] {
  const devices = boardOf(project);
  return devices
    .filter((item) => item.line)
    .map((item) => {
      const line = project.lines.find((l) => l.id === item.line)!;
      const watts = wattsOf(project, line.id);
      const { metres, percent } = dropFor(project, line);
      return {
        mark: item.id,
        name: line.name,
        points: project.points.filter((p) => p.circuit === line.id).length,
        watts,
        amps: ampsOf(watts, line),
        device: item.label,
        cable: `${line.phase === 'all' ? 5 : 3} × ${line.mm2}`,
        phase: line.phase === 'all' ? 'L1-L3' : project.phases === 1 ? 'L' : line.phase,
        metres,
        cableMetres: routeOf(project, line.id).cable,
        drop: percent,
        rcd: devices.find((d) => d.kind === 'rcd' && d.rcd === line.rcd && line.rcd > 0)?.id ?? '',
      };
    });
}

/* Quantities by key: `cable:3 × 2.5` in metres, `device:B16` and `point:socket` in pieces. */
export function materials(project: Project): Map<string, number> {
  const out = new Map<string, number>();
  const add = (key: string, n: number) => out.set(key, (out.get(key) ?? 0) + n);
  for (const row of circuitTable(project)) add(`cable:${row.cable}`, row.cableMetres);
  for (const item of boardOf(project)) add(`device:${item.kind}:${item.label}`, 1);
  for (const point of project.points) if (SPECS[point.type].wired) add(`point:${point.type}`, 1);
  for (const [key, n] of out)
    if (key.startsWith('cable:')) out.set(key, Math.ceil((n * 1.1) / 5) * 5);
  return out;
}
