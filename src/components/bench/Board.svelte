<!--
  The drawing one can work on. All pointer work goes through four handlers on
  the svg: a press is matched to the nearest terminal, a lever, a part, a wire
  or the background, and what it becomes (tap, wire, move, pan, pinch) is
  decided by how it goes on. The keyboard walks the same parts and terminals.
  A page can still be scrolled with one finger on an empty place of the board
  until the board is zoomed in.
-->
<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity';
  import {
    actionsOf,
    type BenchTexts,
    partName,
    stateText,
    terminalText,
    wiresAt,
  } from '../../lib/describe.ts';
  import { pathData, type Point, routeWires, terminalPoint } from '../../lib/draw/router.ts';
  import {
    byDepth,
    nameMarkup,
    partMarkup,
    sceneBox,
    terminalMarkup,
    wireMarkup,
  } from '../../lib/draw/scene.ts';
  import { CATALOG, splitRef } from '../../lib/sim/index.ts';
  import type { BenchModel } from './model.svelte.ts';

  interface Props {
    model: BenchModel;
    t: BenchTexts;
    describedBy?: string;
    label?: string;
    margin?: number;
    hint?: string | null;
  }
  let { model, t, describedBy, label, margin = 30, hint = null }: Props = $props();

  const TAP = 6;
  const REACH = 28;
  const ZOOM = { min: 0.18, max: 3 };

  let svg = $state<SVGSVGElement>();
  let size = $state.raw({ w: 800, h: 520 });
  let camera = $state.raw({ x: 0, y: 0, scale: 1 });
  let fitScale = $state(1);
  let hover = $state<string | null>(null);
  let band = $state.raw<{ from: string; to: Point } | null>(null);
  let cursor = $state.raw<{ part: string; terminal: number } | null>(null);
  let byKeys = $state(false);

  type Drag =
    | { kind: 'terminal'; ref: string; again: boolean }
    | { kind: 'act'; name: string; part: string }
    | { kind: 'part'; part: string; dx: number; dy: number }
    | { kind: 'wire'; id: string }
    | { kind: 'pan'; x: number; y: number };
  let drag: (Drag & { pointer: number; sx: number; sy: number; moved: boolean }) | null = null;
  const touches = new SvelteMap<number, { x: number; y: number }>();
  let pinch: { distance: number; scale: number; at: Point } | null = null;

  const routes = $derived(routeWires(model.circuit));
  const parts = $derived(byDepth(model.circuit.parts));
  const viewBox = $derived(
    `${camera.x} ${camera.y} ${size.w / camera.scale} ${size.h / camera.scale}`,
  );

  export function fit() {
    const area = model.circuit.parts.length
      ? sceneBox(model.circuit, margin)
      : { x: 0, y: 0, w: 640, h: 480 };
    const scale = Math.min(size.w / area.w, size.h / area.h, 1.3);
    fitScale = scale;
    camera = {
      scale,
      x: area.x - (size.w / scale - area.w) / 2,
      y: area.y - (size.h / scale - area.h) / 2,
    };
  }

  export function centre() {
    return {
      x: camera.x + size.w / camera.scale / 2,
      y: camera.y + size.h / camera.scale / 2,
    };
  }

  export function zoom(factor: number, around?: Point) {
    const at = around ?? [centre().x, centre().y];
    const scale = Math.min(ZOOM.max, Math.max(ZOOM.min, camera.scale * factor));
    const k = camera.scale / scale;
    camera = { scale, x: at[0] - (at[0] - camera.x) * k, y: at[1] - (at[1] - camera.y) * k };
  }

  export function pointAt(clientX: number, clientY: number): Point | null {
    const area = svg?.getBoundingClientRect();
    if (!area) return null;
    if (clientX < area.left || clientX > area.right) return null;
    if (clientY < area.top || clientY > area.bottom) return null;
    return toBoard(clientX, clientY);
  }

  function toBoard(clientX: number, clientY: number): Point {
    const area = svg!.getBoundingClientRect();
    return [
      camera.x + (clientX - area.left) / camera.scale,
      camera.y + (clientY - area.top) / camera.scale,
    ];
  }

  $effect(() => {
    if (!svg) return;
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      if (width < 1 || height < 1) return;
      const wasFitted = Math.abs(camera.scale - fitScale) < 0.001;
      size = { w: width, h: height };
      if (wasFitted) fit();
    });
    watcher.observe(svg);
    return () => watcher.disconnect();
  });

  let lastFit = 0;
  $effect(() => {
    if (model.fits === lastFit || !svg) return;
    lastFit = model.fits;
    fit();
  });

  /* Stops the page from scrolling only when a finger lands on something. */
  $effect(() => {
    const target = svg;
    if (!target) return;
    const guard = (event: TouchEvent) => {
      const touch = event.touches[0]!;
      const zoomed = camera.scale > fitScale * 1.02;
      if (event.touches.length > 1 || zoomed || hit(touch.clientX, touch.clientY, touch.target))
        event.preventDefault();
    };
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.0022), toBoard(event.clientX, event.clientY));
    };
    target.addEventListener('touchstart', guard, { passive: false });
    target.addEventListener('wheel', wheel, { passive: false });
    return () => {
      target.removeEventListener('touchstart', guard);
      target.removeEventListener('wheel', wheel);
    };
  });

  function nearest(clientX: number, clientY: number, reach = REACH): string | null {
    const [x, y] = toBoard(clientX, clientY);
    let best: string | null = null;
    let least = reach / camera.scale;
    for (const part of model.circuit.parts)
      for (const terminal of CATALOG[part.type].terminals) {
        const away = Math.hypot(part.x + terminal.x - x, part.y + terminal.y - y);
        if (away < least) {
          least = away;
          best = `${part.id}.${terminal.id}`;
        }
      }
    return best;
  }

  function hit(clientX: number, clientY: number, target: EventTarget | null): Drag | null {
    const element = target instanceof Element ? target : null;
    const button = element?.closest('[data-act]');
    const holder = element?.closest('[data-part]')?.getAttribute('data-part');
    const terminal = nearest(clientX, clientY, button ? 11 : REACH);
    if (terminal) return { kind: 'terminal', ref: terminal, again: model.picked !== null };
    if (button && holder)
      return { kind: 'act', name: button.getAttribute('data-act')!, part: holder };
    const wire = element?.closest('[data-wire]')?.getAttribute('data-wire');
    if (wire) return { kind: 'wire', id: wire };
    const part = model.circuit.parts.find((item) => item.id === holder);
    if (part) {
      const [x, y] = toBoard(clientX, clientY);
      return { kind: 'part', part: part.id, dx: x - part.x, dy: y - part.y };
    }
    return null;
  }

  function pointerdown(event: PointerEvent) {
    if (event.button !== 0) return;
    byKeys = false;
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (touches.size === 2) {
      release();
      const [a, b] = [...touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
      pinch = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        scale: camera.scale,
        at: toBoard((a.x + b.x) / 2, (a.y + b.y) / 2),
      };
      return;
    }
    const found = hit(event.clientX, event.clientY, event.target) ?? {
      kind: 'pan' as const,
      x: camera.x,
      y: camera.y,
    };
    drag = {
      ...found,
      pointer: event.pointerId,
      sx: event.clientX,
      sy: event.clientY,
      moved: false,
    };
    if (drag.kind === 'act' && drag.name === 'press')
      model.do({ kind: 'press', part: drag.part, down: true });
    svg?.setPointerCapture(event.pointerId);
  }

  function pointermove(event: PointerEvent) {
    if (touches.has(event.pointerId))
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch && touches.size === 2) {
      const [a, b] = [...touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const area = svg!.getBoundingClientRect();
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const scale = Math.min(
        ZOOM.max,
        Math.max(ZOOM.min, (pinch.scale * distance) / Math.max(1, pinch.distance)),
      );
      camera = {
        scale,
        x: pinch.at[0] - ((a.x + b.x) / 2 - area.left) / scale,
        y: pinch.at[1] - ((a.y + b.y) / 2 - area.top) / scale,
      };
      return;
    }
    if (!drag || drag.pointer !== event.pointerId) {
      if (event.pointerType === 'mouse') hover = nearest(event.clientX, event.clientY, 18);
      return;
    }
    if (!drag.moved && Math.hypot(event.clientX - drag.sx, event.clientY - drag.sy) < TAP) return;
    const at = toBoard(event.clientX, event.clientY);
    if (!drag.moved) {
      drag.moved = true;
      if (drag.kind === 'act') {
        const part = model.circuit.parts.find(
          (item) => item.id === (drag as { part: string }).part,
        );
        if (drag.name === 'press' || !part) return;
        const start = toBoard(drag.sx, drag.sy);
        drag = {
          ...drag,
          kind: 'part',
          part: part.id,
          dx: start[0] - part.x,
          dy: start[1] - part.y,
        };
      }
      if (drag.kind === 'part') model.beginMove();
      if (drag.kind === 'terminal') model.picked = drag.ref;
    }
    if (drag.kind === 'part') model.move(drag.part, at[0] - drag.dx, at[1] - drag.dy);
    if (drag.kind === 'terminal') {
      band = { from: drag.ref, to: at };
      const target = nearest(event.clientX, event.clientY);
      hover = target === drag.ref ? null : target;
    }
    if (drag.kind === 'pan')
      camera = {
        ...camera,
        x: drag.x - (event.clientX - drag.sx) / camera.scale,
        y: drag.y - (event.clientY - drag.sy) / camera.scale,
      };
  }

  function pointerup(event: PointerEvent) {
    touches.delete(event.pointerId);
    if (pinch) {
      if (touches.size === 0) pinch = null;
      return;
    }
    if (!drag || drag.pointer !== event.pointerId) return;
    const done = drag;
    release();
    if (done.kind === 'terminal') {
      if (!done.moved) model.tapTerminal(done.ref);
      else {
        const target = nearest(event.clientX, event.clientY);
        if (target && target !== done.ref) model.join(done.ref, target);
        else model.picked = null;
      }
    } else if (!done.moved) {
      if (done.kind === 'act') {
        if (done.name !== 'press') model.perform(done.name, done.part);
        model.selected = { kind: 'part', id: done.part };
        model.picked = null;
      } else if (done.kind === 'part') {
        model.selected = { kind: 'part', id: done.part };
        model.picked = null;
      } else if (done.kind === 'wire') {
        model.selected = { kind: 'wire', id: done.id };
        model.picked = null;
      } else model.cancel();
    }
  }

  /* Ends whatever was going on: a held button springs back, a move is kept. */
  function release() {
    if (drag?.kind === 'act' && drag.name === 'press')
      model.do({ kind: 'press', part: drag.part, down: false });
    if (drag?.kind === 'part' && drag.moved) model.endMove();
    drag = null;
    band = null;
    hover = null;
  }

  function pointercancel(event: PointerEvent) {
    touches.delete(event.pointerId);
    if (touches.size === 0) pinch = null;
    if (drag?.kind === 'terminal' && drag.moved) model.picked = null;
    release();
  }

  const cursorRef = $derived(
    cursor && cursor.terminal >= 0 ? model.terminals(cursor.part)[cursor.terminal] : undefined,
  );

  function speak() {
    if (!cursor) return;
    const part = model.circuit.parts.find((item) => item.id === cursor!.part);
    if (!part) return;
    const ref = model.terminals(part.id)[cursor.terminal];
    model.say(
      ref
        ? terminalText(model.circuit, model.result, ref, t)
        : [part.id, partName(part, t), stateText(part, model.result, t)].filter(Boolean).join(', '),
    );
  }

  function step(parts: number, terminals: number) {
    const order = model.reading;
    if (order.length === 0) return;
    const index = order.findIndex((part) => part.id === cursor?.part);
    if (index < 0) cursor = { part: order[0]!.id, terminal: -1 };
    else if (parts !== 0) {
      const next = order[(index + parts + order.length) % order.length]!;
      cursor = { part: next.id, terminal: -1 };
    } else {
      const stops = model.terminals(cursor!.part).length + 1;
      const now = cursor!.terminal + 1;
      cursor = { part: cursor!.part, terminal: ((now + terminals + stops) % stops) - 1 };
    }
    reveal();
    speak();
  }

  /* Brings the keyboard position into view when the board is zoomed in. */
  function reveal() {
    const part = model.circuit.parts.find((item) => item.id === cursor?.part);
    if (!part) return;
    const spec = CATALOG[part.type];
    const w = size.w / camera.scale;
    const h = size.h / camera.scale;
    const x = part.x + spec.w / 2;
    const y = part.y + spec.h / 2;
    if (x < camera.x || x > camera.x + w || y < camera.y || y > camera.y + h)
      camera = { ...camera, x: x - w / 2, y: y - h / 2 };
  }

  const MOVES: Record<string, [number, number]> = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  };

  function keydown(event: KeyboardEvent) {
    byKeys = true;
    const command = event.ctrlKey || event.metaKey;
    if (command && event.key.toLowerCase() === 'z') {
      if (event.shiftKey) model.redo();
      else model.undo();
    } else if (command || event.altKey) return;
    else if (MOVES[event.key]) {
      const [dx, dy] = MOVES[event.key]!;
      if (event.shiftKey && cursor) model.nudge(cursor.part, dx * 20, dy * 20);
      else step(dy, dx);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!cursor) step(0, 0);
      else if (cursorRef) model.tapTerminal(cursorRef);
      else {
        const part = model.circuit.parts.find((item) => item.id === cursor!.part);
        const main = part && actionsOf(part, model.result)[0];
        model.selected = { kind: 'part', id: cursor.part };
        if (main && main !== 'touch') model.perform(main, cursor.part);
        speak();
      }
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      if (model.selected?.kind === 'wire') model.remove(model.selected);
      else if (cursorRef) {
        const wire = wiresAt(model.circuit, cursorRef).at(-1);
        if (wire) model.remove({ kind: 'wire', id: wire.id });
      } else if (cursor) model.remove({ kind: 'part', id: cursor.part });
    } else if (event.key === 'Escape') {
      if (model.picked === null && model.selected === null) return;
      model.cancel();
    } else return;
    event.preventDefault();
  }

  const place = (ref: string | null | undefined) =>
    ref ? terminalPoint(model.circuit, ref)?.at : undefined;
  const pickedAt = $derived(place(model.picked));
  const hoverAt = $derived(place(hover));
  const cursorAt = $derived(place(cursorRef));
  const hintAt = $derived(place(hint));
  const cursorPart = $derived(
    cursor && cursor.terminal < 0
      ? model.circuit.parts.find((part) => part.id === cursor!.part)
      : undefined,
  );
  const chosen = $derived(
    model.selected?.kind === 'part'
      ? model.circuit.parts.find((part) => part.id === model.selected!.id)
      : undefined,
  );
  const bandFrom = $derived(band ? place(band.from) : undefined);
  const near = $derived(new Set([model.picked, hover].map((ref) => (ref ? splitRef(ref)[0] : ''))));
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<svg
  bind:this={svg}
  class={['board', model.view, { wiring: model.picked !== null }]}
  {viewBox}
  role="application"
  aria-roledescription={t.bench.boardRole}
  aria-label={label ?? t.bench.board}
  aria-describedby={describedBy}
  tabindex="0"
  onpointerdown={pointerdown}
  onpointermove={pointermove}
  onpointerup={pointerup}
  onpointercancel={pointercancel}
  onpointerleave={() => (hover = drag ? hover : null)}
  onkeydown={keydown}
  onfocus={() => {
    if (!cursor && model.reading[0]) cursor = { part: model.reading[0].id, terminal: -1 };
  }}
>
  <defs>
    <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1.1" class="dot" />
    </pattern>
  </defs>
  <rect x={camera.x} y={camera.y} width="100%" height="100%" fill="url(#dots)" />

  {#each parts as part (part.id)}
    <g transform="translate({part.x} {part.y})" data-part={part.id} class="part">
      <rect width={CATALOG[part.type].w} height={CATALOG[part.type].h} class="a-hit" />
      {#if chosen?.id === part.id}
        <rect
          x="-7"
          y="-7"
          width={CATALOG[part.type].w + 14}
          height={CATALOG[part.type].h + 14}
          rx="8"
          class="chosen"
        />
      {/if}
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html partMarkup(part, model.result, model.view)}
    </g>
  {/each}

  {#each model.circuit.wires as wire (wire.id)}
    {@const d = pathData(routes.get(wire.id) ?? [])}
    <g data-wire={wire.id} class="wire">
      {#if model.selected?.kind === 'wire' && model.selected.id === wire.id}
        <path {d} class="wire-chosen" />
      {/if}
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html wireMarkup(
        wire,
        d,
        model.result.solution.wires[wire.id] ?? { amps: 0, live: false },
        model.view,
      )}
      <path {d} class="wire-hit" />
    </g>
  {/each}

  {#each parts as part (part.id)}
    <g
      transform="translate({part.x} {part.y})"
      class={['terminals', { near: near.has(part.id) }]}
      data-ends={part.id}
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html CATALOG[part.type].terminals
        .map((terminal) => terminalMarkup(part, terminal, model.view))
        .join('') + nameMarkup(part, model.view)}
    </g>
  {/each}

  <g class="marks">
    {#if hintAt && !model.picked}
      <circle cx={hintAt[0]} cy={hintAt[1]} r="17" class="hint" />
    {/if}
    {#if bandFrom && band}
      <path d="M{bandFrom[0]} {bandFrom[1]}L{band.to[0]} {band.to[1]}" class="band" />
    {/if}
    {#if hoverAt}
      <circle cx={hoverAt[0]} cy={hoverAt[1]} r="13" class="hover" />
    {/if}
    {#if pickedAt}
      <circle cx={pickedAt[0]} cy={pickedAt[1]} r="15" class="picked" />
    {/if}
    {#if byKeys && cursorPart}
      <rect
        x={cursorPart.x - 11}
        y={cursorPart.y - 11}
        width={CATALOG[cursorPart.type].w + 22}
        height={CATALOG[cursorPart.type].h + 22}
        rx="9"
        class="cursor"
      />
    {/if}
    {#if byKeys && cursorAt}
      <circle cx={cursorAt[0]} cy={cursorAt[1]} r="19" class="cursor" />
    {/if}
  </g>
</svg>

<style>
  .board {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--board);
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
    cursor: grab;
  }
  .board:active {
    cursor: grabbing;
  }
  .board:focus-visible {
    outline: 3px solid var(--neutral);
    outline-offset: -3px;
  }
  .dot {
    fill: var(--board-dot);
  }
  .part {
    cursor: move;
  }
  .terminals,
  .marks {
    pointer-events: none;
  }
  .wire {
    cursor: pointer;
  }
  .wire-hit {
    fill: none;
    stroke: transparent;
    stroke-width: 18;
  }
  .wire-chosen {
    fill: none;
    stroke: var(--neutral);
    stroke-width: 18;
    stroke-opacity: 0.45;
    stroke-linejoin: round;
  }
  .chosen {
    fill: none;
    stroke: var(--neutral);
    stroke-width: 2.5;
  }
  .hover,
  .picked,
  .cursor,
  .hint {
    fill: none;
    stroke: var(--neutral);
    stroke-width: 3;
  }
  .picked {
    stroke-width: 4.5;
  }
  .hint {
    stroke: var(--accent);
    stroke-width: 3.5;
    stroke-dasharray: 7 5;
  }
  .cursor {
    stroke: var(--ink);
    stroke-dasharray: 6 4;
  }
  .band {
    fill: none;
    stroke: var(--neutral);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-dasharray: 1 9;
  }
  .wiring {
    cursor: crosshair;
  }
  @media (prefers-reduced-motion: no-preference) {
    .hint {
      animation: call 1.6s ease-in-out infinite;
    }
  }
  @keyframes call {
    50% {
      stroke-opacity: 0.35;
    }
  }
</style>
