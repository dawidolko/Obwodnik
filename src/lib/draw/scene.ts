/*
 * Puts a whole circuit together as SVG markup: wires, parts, terminals and
 * names, in the pictorial or the schematic view. The static pages, the file
 * export and the brand images use sceneSvg; the bench draws the same pieces
 * one by one so it can keep the focus and move single parts.
 */
import { specOf, type Terminal } from '../sim/catalog.ts';
import type { Circuit, Part, SimResult, Wire } from '../sim/types.ts';
import { picture } from './picture.ts';
import { boundsOf, type Box, pathData, routeWires } from './router.ts';
import { circle, group, path, rect, text } from './svg.ts';
import { symbol } from './symbol.ts';

export type View = 'picture' | 'schematic';

export interface Flow {
  amps: number;
  live: boolean;
  back?: boolean;
}

export function wireMarkup(wire: Wire, d: string, flow: Flow, view: View): string {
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

export function partMarkup(part: Part, result: SimResult | null, view: View): string {
  const look = {
    state: result?.state.parts[part.id] ?? {},
    reading: result?.solution.readings[part.id],
  };
  return view === 'schematic' ? symbol(part, look) : picture(part, look);
}

/* Bars and connectors join all their terminals, so numbers would say nothing. */
const isMarked = (part: Part) => !['busN', 'busPE', 'joint'].includes(part.type);

export function terminalMarkup(part: Part, terminal: Terminal, view: View): string {
  const { x, y, side } = terminal;
  const dot =
    view === 'schematic'
      ? circle(x, y, 5, 't-open')
      : circle(x, y, 8, 't-clamp') + `<path d="M${x - 4} ${y - 4}l8 8" class="t-slot"/>`;
  if (!isMarked(part)) return dot;
  if (side === 'left' || side === 'right') return dot;
  return dot + text(x + 11, side === 'up' ? y - 7 : y + 17, terminal.mark, 't-mark', 'start');
}

/* Where the name goes: clear of the side the wires leave from. */
export function nameMarkup(part: Part, view: View): string {
  const { w, h, terminals, din } = specOf(part);
  if (part.type === 'rail') return '';
  if (din && view === 'picture') return text(w / 2, 27, part.id, 'b-name b-name-in');
  const up = terminals.some((terminal) => terminal.side === 'up');
  const down = terminals.some((terminal) => terminal.side === 'down');
  if (up && down) return text(38, 26, part.id, 'b-name', 'start');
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
        return group(wireMarkup(wire, pathData(routes.get(wire.id) ?? []), flow, view));
      })
      .join('') +
    parts
      .map((part) =>
        place(
          part,
          specOf(part)
            .terminals.map((item) => terminalMarkup(part, item, view))
            .join('') + nameMarkup(part, view),
        ),
      )
      .join('');
  return { box: area, inner: group(inner, `class="${view}"`) };
}

/* The parts and every bend of the wires, with a margin. */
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
