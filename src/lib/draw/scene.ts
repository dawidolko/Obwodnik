/*
 * Puts a whole circuit together as SVG markup: wires, parts, terminals and
 * names, in the pictorial or the schematic view. The static pages, the file
 * export and the brand images use sceneSvg; the bench draws the same pieces
 * one by one so it can keep the focus and move single parts.
 * isMarked: Bars and connectors join all their terminals, so numbers would say nothing.
 * partMarkup: A part that lies as drawn comes out as it always did; a turned one goes into a group of its own.
 * readable: Letters are never mirrored or upside down. On a part turned by a quarter longer words run along it,
 * as on a real device, and a mark of one or two signs stands upright, so N is not taken for Z.
 * terminalMarkup: The resistor has no marks at its leads; a terminal that a turn put on the side keeps its own.
 * sceneBox: The parts and every bend of the wires, with a margin.
 */
import { matrixOf, placed, poseOf } from '../pose.ts';
import { specOf, type Terminal, terminalOf } from '../sim/catalog.ts';
import type { Circuit, Part, SimResult, Wire } from '../sim/types.ts';
import { picture } from './picture.ts';
import { boundsOf, type Box, pathData, type Point, routeWires } from './router.ts';
import { circle, group, path, rect, text } from './svg.ts';
import { symbol } from './symbol.ts';

export type View = 'picture' | 'schematic';

export interface Flow {
  amps: number;
  live: boolean;
  back?: boolean;
}

const PLACE: Partial<Record<Wire['color'], number>> = { blue: 0.5, grey: 0.5, gy: 0.75 };

export function lengthMarkup(wire: Wire, points: Point[]): string {
  if (!wire.m || points.length < 2) return '';
  const parts = points.slice(1).map((end, i) => ({ start: points[i]!, end }));
  const span = ({ start, end }: (typeof parts)[number]) =>
    Math.abs(end[0] - start[0]) + Math.abs(end[1] - start[1]);
  const { start, end } = parts.reduce((best, part) => (span(part) > span(best) ? part : best));
  const along = PLACE[wire.color] ?? 0.25;
  const x = Math.round(start[0] + (end[0] - start[0]) * along);
  const y = Math.round(start[1] + (end[1] - start[1]) * along);
  return rect(x - 23, y - 11, 46, 22, 'w-tag', 2) + text(x, y + 5, `${wire.m} m`, 'w-tag-text');
}

export function wireMarkup(wire: Wire, points: Point[], flow: Flow, view: View): string {
  const d = pathData(points);
  const width = 3.6 + wire.mm2 * 0.55;
  const line = (cls: string, w: number) => `<path d="${d}" class="${cls}" stroke-width="${w}"/>`;
  const live = flow.live ? line('w-live', width + 9) : '';
  const moving = flow.amps > 0 ? `<path d="${d}" class="w-flow${flow.back ? ' back' : ''}"/>` : '';
  if (view === 'schematic')
    return (flow.live ? line('w-live', 9) : '') + path(d, 'w-plan') + moving;
  return (
    live +
    line('w-edge', width + 2.4) +
    line(`w-core w-${wire.color}`, width) +
    (wire.color === 'gy' ? line('w-gy-dash', width) : '') +
    moving
  );
}

const TEXT = /<text x="([^"]+)" y="([^"]+)" class="([^"]*)" text-anchor="(\w+)">([^<]*)<\/text>/g;
const LIFT = 5;
const LETTER = 9;
const OTHER_END: Record<string, string> = { start: 'end', end: 'start', middle: 'middle' };

function readable(inner: string, pose: number): string {
  return inner.replace(TEXT, (_, left: string, base: string, cls: string, from: string, words) => {
    const sideways = pose % 2 === 1;
    const length = String(words).replace(/&#\d+;/g, '_').length;
    const upright = !sideways || (length <= 2 && !/^(M|3~)$/.test(words));
    const [a, b, c, d] = upright ? matrixOf(pose, 0, 0) : pose > 3 ? [-1, 0, 0, 1] : [1, 0, 0, 1];
    const middled = sideways && upright;
    const shift = middled ? { start: LETTER / 2, end: -LETTER / 2, middle: 0 }[from]! * length : 0;
    const x = Number(left) + shift;
    const y = Number(base) - LIFT;
    const anchor = middled ? 'middle' : a === -1 ? OTHER_END[from]! : from;
    const back = [a, c, b, d, x - a * x - b * y, y - c * x - d * y].join(' ');
    return `<text x="${x}" y="${base}" class="${cls}" text-anchor="${anchor}" transform="matrix(${back})">${words}</text>`;
  });
}

function lying(part: Part, inner: string): string {
  const pose = poseOf(part);
  if (pose === 0) return inner;
  const { w, h } = specOf(part);
  return group(readable(inner, pose), `transform="matrix(${matrixOf(pose, w, h).join(' ')})"`);
}

export function partMarkup(part: Part, result: SimResult | null, view: View): string {
  const look = {
    state: result?.state.parts[part.id] ?? {},
    reading: result?.solution.readings[part.id],
  };
  return lying(part, view === 'schematic' ? symbol(part, look) : picture(part, look));
}

const isMarked = (part: Part) => !['busN', 'busPE', 'joint'].includes(part.type);

export function terminalMarkup(part: Part, terminal: Terminal, view: View): string {
  const { x, y, side } = terminal;
  const dot =
    view === 'schematic'
      ? circle(x, y, 5, 't-open')
      : circle(x, y, 8, 't-clamp') + `<path d="M${x - 4} ${y - 4}l8 8" class="t-slot"/>`;
  if (!isMarked(part)) return dot;
  if (side === 'left' || side === 'right') {
    const own = terminalOf(part, terminal.id)?.side;
    if (own === 'left' || own === 'right') return dot;
    return side === 'left'
      ? dot + text(x - 12, y - 8, terminal.mark, 't-mark', 'end')
      : dot + text(x + 12, y - 8, terminal.mark, 't-mark', 'start');
  }
  return dot + text(x + 11, side === 'up' ? y - 7 : y + 17, terminal.mark, 't-mark', 'start');
}

export function nameMarkup(part: Part, view: View): string {
  const { w, h, terminals, din } = placed(part);
  if (part.type === 'rail') return '';
  if (din && view === 'picture')
    return lying(part, text(specOf(part).w / 2, 27, part.id, 'b-name b-name-in'));
  if (din) return lying(part, text(38, 26, part.id, 'b-name', 'start'));
  const up = terminals.some((terminal) => terminal.side === 'up');
  const down = terminals.some((terminal) => terminal.side === 'down');
  if (up && down) return text(w + 8, h / 2 + 5, part.id, 'b-name', 'start');
  if (up) return text(w / 2, h + 19, part.id, 'b-name');
  return text(2, -9, part.id, 'b-name', 'start');
}

export interface SceneOptions {
  view?: View;
  margin?: number;
  box?: Box;
  background?: boolean;
}

export const byDepth = (parts: Part[]): Part[] => [
  ...parts.filter((part) => part.type === 'rail'),
  ...parts.filter((part) => part.type !== 'rail'),
];

export function sceneMarkup(
  circuit: Circuit,
  result: SimResult | null,
  { view = 'picture', margin = 34, box, background = false }: SceneOptions = {},
): { box: Box; inner: string } {
  const routes = routeWires(circuit);
  const area = box ?? sceneBox(circuit, margin);
  const place = (part: Part, inner: string) =>
    group(inner, `transform="translate(${part.x} ${part.y})"`);
  const parts = byDepth(circuit.parts);
  const inner =
    (background ? rect(area.x, area.y, area.w, area.h, 'b-wall') : '') +
    parts.map((part) => place(part, partMarkup(part, result, view))).join('') +
    circuit.wires
      .map((wire) => {
        const flow = result?.solution.wires[wire.id] ?? { amps: 0, live: false };
        return group(wireMarkup(wire, routes.get(wire.id) ?? [], flow, view));
      })
      .join('') +
    circuit.wires.map((wire) => lengthMarkup(wire, routes.get(wire.id) ?? [])).join('') +
    parts
      .map((part) =>
        place(
          part,
          placed(part)
            .terminals.map((item) => terminalMarkup(part, item, view))
            .join('') + nameMarkup(part, view),
        ),
      )
      .join('');
  return { box: area, inner: group(inner, `class="${view}"`) };
}

export function sceneBox(circuit: Circuit, margin = 34): Box {
  const box = boundsOf(circuit.parts, 0);
  let left = box.x;
  let top = box.y - 18;
  let right = box.x + box.w;
  let bottom = box.y + box.h + 18;
  for (const points of routeWires(circuit).values())
    for (const [x, y] of points) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  return {
    x: left - margin,
    y: top - margin,
    w: right - left + margin * 2,
    h: bottom - top + margin * 2,
  };
}
