<!--
  The plan of the flat on a sheet that can be moved and zoomed. It draws rooms
  with their sizes, openings, zones, cables and points, and reports what was
  touched or dragged; what that means is decided by the page around it.
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { boardOf } from '../../lib/project/circuits.ts';
  import { lampOn, liveLine, runs, type Trial } from '../../lib/project/live.ts';
  import { letterOf, metresText, planBox, pointMark } from '../../lib/project/papers.ts';
  import {
    centreOf,
    nameSpots,
    outline,
    roomOf,
    routeOf,
    type Side,
  } from '../../lib/project/plan.ts';
  import { isSwitch, type Point, type Project } from '../../lib/project/types.ts';

  export type Grab =
    { kind: 'point' | 'room' | 'opening'; id: string } | { kind: 'wall'; id: string; side: Side };
  interface Props {
    project: Project;
    lang: string;
    label: string;
    names: { zoomIn: string; zoomOut: string; fit: string; points: Record<string, string> };
    selected?: string[];
    line?: string;
    cables?: boolean;
    trial?: Trial;
    walls?: boolean;
    placing?: boolean;
    bad?: string[];
    onplace?: (x: number, y: number) => void;
    onpick?: (grab: Grab | null) => void;
    ondrag?: (grab: Grab, x: number, y: number) => void;
    ondrop?: () => void;
    /* Called for every point a drawn route passes. */
    ontrace?: (id: string) => void;
  }
  let {
    project,
    lang,
    label,
    names,
    selected = [],
    line,
    cables = false,
    trial,
    walls = false,
    placing = false,
    bad = [],
    onplace,
    onpick,
    ondrag,
    ondrop,
    ontrace,
  }: Props = $props();

  let svg = $state<SVGSVGElement>();
  /* On a narrow sheet the letters grow, so they stay readable. */
  let size = $state(1);
  onMount(() => {
    size = svg!.clientWidth < 560 ? 1.45 : 1;
  });
  const whole = () => planBox(project, 46);
  let view = $state(untrack(whole));
  const colours = [
    '#c2410c',
    '#1d6fd1',
    '#0f8a4b',
    '#9a3d9e',
    '#b8860b',
    '#0e7c86',
    '#c2255c',
    '#5b6b1f',
  ];
  const colourOf = (id?: string) =>
    colours[project.lines.findIndex((item) => item.id === id) % colours.length] ?? 'var(--edge)';
  const marks = $derived(new Map(boardOf(project).map((item) => [item.line, item.id])));

  const wires = $derived(
    cables
      ? project.lines.map((item, lane) => {
          const { order, board } = routeOf(project, item.id);
          const stops = [board, ...order].filter((point) => point !== undefined).map(centreOf);
          /* Each circuit runs in a lane of its own, so cables along one wall stay apart. */
          const aside = ((lane % 7) - 3) * 5;
          const d = stops.map((p, i) => {
            const before = stops[i - 1];
            return before ? `V${before.y + aside}H${p.x}V${p.y}` : `M${p.x} ${p.y}`;
          });
          return { id: item.id, d: d.join('') };
        })
      : [],
  );
  const spots = $derived(nameSpots(project, size));
  const ring = (point: Point) => {
    const { x, y } = centreOf(point);
    return { cx: x - point.x, cy: y - point.y };
  };
  const tubs = $derived(
    project.points
      .filter((point) => point.type === 'bath' || point.type === 'shower')
      .map((point) => ({
        id: point.id,
        box: outline(point),
        room: roomOf(project, point),
      })),
  );
  const lit = $derived(
    new Set(
      trial
        ? project.points
            .filter(
              (p) =>
                p.type === 'lamp' &&
                lampOn(project, trial, p) &&
                liveLine(project, trial, p.circuit),
            )
            .map((p) => roomOf(project, p)?.id)
        : [],
    ),
  );
  const active = (point: Point) =>
    trial
      ? isSwitch(point.type)
        ? trial.on.includes(point.id)
        : runs(project, trial, point)
      : false;

  /* A place on the screen as a place on the plan, or nothing when it is beside the sheet. */
  export function placeAt(clientX: number, clientY: number) {
    const box = svg!.getBoundingClientRect();
    const inside =
      clientX > box.left && clientX < box.right && clientY > box.top && clientY < box.bottom;
    return inside ? at({ clientX, clientY }) : null;
  }
  export function fit() {
    view = whole();
  }
  function zoom(by: number, x = view.x + view.w / 2, y = view.y + view.h / 2) {
    const k = Math.min(Math.max(by, 200 / view.w), 4000 / view.w);
    view = { x: x - (x - view.x) * k, y: y - (y - view.y) * k, w: view.w * k, h: view.h * k };
  }
  function at(event: { clientX: number; clientY: number }) {
    const matrix = svg!.getScreenCTM()!.inverse();
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    return { x: p.x, y: p.y };
  }

  /* Fingers on the sheet: one drags what it holds or the sheet, two zoom. */
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- never read by the page
  const fingers = new Map<number, { clientX: number; clientY: number }>();
  let held: Grab | null = null;
  let from = { x: 0, y: 0 };
  let moved = false;
  let spread = 0;
  let trail = $state.raw<{ x: number; y: number }[]>([]);
  const gap = () => {
    const [a, b] = [...fingers.values()];
    return a && b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
  };
  function grabOf(target: EventTarget | null): Grab | null {
    const node = (target as Element | null)?.closest<SVGElement>('[data-kind]');
    if (!node) return null;
    const { kind, id, side } = node.dataset;
    return { kind, id, side } as Grab;
  }
  function down(event: PointerEvent) {
    if (event.button > 0) return;
    svg!.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, event);
    spread = gap();
    if (fingers.size > 1) {
      held = null;
      return;
    }
    held = grabOf(event.target);
    from = at(event);
    moved = false;
  }
  function move(event: PointerEvent) {
    if (!fingers.has(event.pointerId)) return;
    const last = fingers.get(event.pointerId)!;
    fingers.set(event.pointerId, event);
    if (fingers.size > 1) {
      const now = gap();
      const middle = [...fingers.values()].map(at);
      if (now > 0 && spread > 0)
        zoom(spread / now, (middle[0]!.x + middle[1]!.x) / 2, (middle[0]!.y + middle[1]!.y) / 2);
      spread = now;
      moved = true;
      return;
    }
    const here = at(event);
    if (!moved && Math.hypot(here.x - from.x, here.y - from.y) * (svg!.clientWidth / view.w) < 5)
      return;
    moved = true;
    if (ontrace && held?.kind === 'point') {
      trail = [...(trail.length > 0 ? trail : [from]), here];
      const passed = project.points.find((point) => {
        const { x, y } = centreOf(point);
        return Math.hypot(x - here.x, y - here.y) < 26;
      });
      if (trail.length === 2) ontrace(held.id);
      if (passed) ontrace(passed.id);
      return;
    }
    if (held && held.kind !== 'room' && ondrag && !placing) ondrag(held, here.x, here.y);
    else {
      const before = at(last);
      view = { ...view, x: view.x - (here.x - before.x), y: view.y - (here.y - before.y) };
    }
  }
  function up(event: PointerEvent) {
    fingers.delete(event.pointerId);
    if (!moved) {
      if (placing) onplace?.(from.x, from.y);
      else onpick?.(held);
    } else if (held) ondrop?.();
    held = null;
    trail = [];
  }
  function wheel(event: WheelEvent) {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const p = at(event);
    zoom(event.deltaY > 0 ? 1.12 : 0.89, p.x, p.y);
  }
  function key(event: KeyboardEvent, grab: Grab, x: number, y: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onpick?.(grab);
    }
    const step: Record<string, [number, number]> = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    };
    const by = step[event.key];
    if (by && ondrag) {
      event.preventDefault();
      ondrag(grab, x + by[0], y + by[1]);
      ondrop?.();
    }
  }
</script>

<div class="sheet-area" class:placing>
  <svg
    bind:this={svg}
    viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
    role="group"
    aria-label={label}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onwheel={wheel}
  >
    {#each project.rooms as room (room.id)}
      <rect
        x={room.x}
        y={room.y}
        width={room.w}
        height={room.h}
        class={[
          'pp-room',
          {
            lit: lit.has(room.id),
            chosen: selected.includes(room.id),
            outside: room.kind === 'outside',
          },
        ]}
        data-kind="room"
        data-id={room.id}
      />
    {/each}
    {#each tubs as tub (tub.id)}
      {#if tub.room}
        <clipPath id={`zone-${tub.id}`}>
          <rect x={tub.room.x} y={tub.room.y} width={tub.room.w} height={tub.room.h} />
        </clipPath>
        <rect
          x={tub.box.x - 60}
          y={tub.box.y - 60}
          width={tub.box.w + 120}
          height={tub.box.h + 120}
          rx="60"
          class="zone"
          clip-path={`url(#zone-${tub.id})`}
        />
      {/if}
    {/each}
    {#each project.openings as item (item.id)}
      <rect
        x={item.x - (item.upright ? 7 : item.w / 2)}
        y={item.y - (item.upright ? item.w / 2 : 7)}
        width={item.upright ? 14 : item.w}
        height={item.upright ? item.w : 14}
        class={['pp-gap', item.kind, { chosen: selected.includes(item.id) }]}
        data-kind="opening"
        data-id={item.id}
      />
    {/each}
    {#each project.rooms as room (room.id)}
      {#if walls}
        {#each [['top', room.x, room.y, room.x + room.w, room.y], ['bottom', room.x, room.y + room.h, room.x + room.w, room.y + room.h], ['left', room.x, room.y, room.x, room.y + room.h], ['right', room.x + room.w, room.y, room.x + room.w, room.y + room.h]] as [side, x1, y1, x2, y2] (side)}
          <line
            {x1}
            {y1}
            {x2}
            {y2}
            class="grip {side}"
            data-kind="wall"
            data-id={room.id}
            data-side={side}
          />
        {/each}
      {/if}
    {/each}
    {#each wires as wire (wire.id)}
      <path
        d={wire.d}
        class={['cable', { dim: line && line !== wire.id }]}
        style:stroke={colourOf(wire.id)}
      />
    {/each}
    {#each project.rooms as room (room.id)}
      <g
        transform={`translate(${spots.get(room.id)!.x} ${spots.get(room.id)!.y}) scale(${size})`}
        class="plate"
      >
        <text y="-2" class="pp-name">{room.name}</text>
        <text y="17" class="pp-small">
          {metresText(room.w / 100, lang)} × {metresText(room.h / 100, lang)} m
        </text>
      </g>
    {/each}
    {#each project.points as point (point.id)}
      <g
        transform={`translate(${point.x} ${point.y})`}
        class={[
          'point',
          {
            chosen: selected.includes(point.id),
            bad: bad.includes(point.id),
            on: active(point),
            dim: line && point.circuit !== line,
          },
        ]}
        data-kind="point"
        data-id={point.id}
        role="button"
        tabindex="0"
        aria-label={`${names.points[point.type]}${letterOf(point)} ${marks.get(point.circuit) ?? ''}, ${roomOf(project, point)?.name ?? ''}`}
        aria-pressed={selected.includes(point.id) || active(point)}
        onkeydown={(event) => key(event, { kind: 'point', id: point.id }, point.x, point.y)}
      >
        <circle {...ring(point)} r="25" class="reach" />
        {#if cables && point.circuit}
          <circle {...ring(point)} r="21" class="spot" style:stroke={colourOf(point.circuit)} />
        {/if}
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own markup -->
        {@html pointMark(point)}
      </g>
    {/each}
    {#if trail.length > 1}
      <polyline points={trail.map((p) => `${p.x},${p.y}`).join(' ')} class="trail" />
    {/if}
  </svg>
  <div class="zoom">
    <button
      type="button"
      class="btn btn-icon"
      aria-label={names.zoomOut}
      onclick={() => zoom(1.25)}
    >
      <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true"><path d="M4 11h14" /></svg>
    </button>
    <button type="button" class="btn btn-icon" aria-label={names.fit} onclick={fit}>
      <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
        <path d="M4 8V4h4M14 4h4v4M18 14v4h-4M8 18H4v-4" />
      </svg>
    </button>
    <button type="button" class="btn btn-icon" aria-label={names.zoomIn} onclick={() => zoom(0.8)}>
      <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
        <path d="M4 11h14M11 4v14" />
      </svg>
    </button>
  </div>
</div>

<style>
  .sheet-area {
    position: relative;
    height: 100%;
    min-height: 0;
    background: var(--board);
  }
  .sheet-area > svg {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
    user-select: none;
    cursor: grab;
  }
  .placing > svg {
    cursor: crosshair;
  }
  .zoom {
    position: absolute;
    right: 0.7rem;
    bottom: 0.7rem;
    display: flex;
    gap: 0.35rem;
  }
  .zoom path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
  }
  .zone {
    fill: var(--neutral);
    fill-opacity: 0.12;
    stroke: var(--neutral);
    stroke-width: 2;
    stroke-dasharray: 9 6;
    pointer-events: none;
  }
  .grip {
    stroke: transparent;
    stroke-width: 26;
    cursor: ew-resize;
  }
  .grip.top,
  .grip.bottom {
    cursor: ns-resize;
  }
  .grip:hover {
    stroke: var(--main);
    stroke-opacity: 0.55;
  }
  text {
    pointer-events: none;
  }
  .trail {
    fill: none;
    stroke: var(--main);
    stroke-width: 7;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }
  .cable {
    fill: none;
    stroke-width: 4;
    stroke-linejoin: round;
    opacity: 0.75;
    pointer-events: none;
  }
  .cable.dim {
    opacity: 0.14;
  }
  .point {
    cursor: pointer;
  }
  .point.dim {
    opacity: 0.4;
  }
  .point:focus {
    outline: none;
  }
  .reach {
    fill: transparent;
    stroke-width: 3;
  }
  .point:hover .reach {
    fill: var(--main);
    fill-opacity: 0.25;
  }
  .point:focus-visible .reach {
    stroke: var(--focus);
  }
  .spot {
    fill: var(--plate);
    stroke-width: 4;
  }
  .bad .reach {
    stroke: var(--danger);
    stroke-dasharray: 7 5;
  }
  .on .reach {
    fill: var(--main);
    fill-opacity: 0.85;
  }
  .chosen .reach {
    fill: var(--main);
    fill-opacity: 0.5;
    stroke: var(--ink);
  }
</style>
