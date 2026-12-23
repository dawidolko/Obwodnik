<!--
  A stage with one device in 3D. A still picture stands there from the start;
  the model takes its place once the script has come. It can be turned by hand,
  with the buttons and with the arrow keys, and each terminal in sight carries
  its name at the end of a line. The names are also in the list of terminals,
  which is a part of the page, so nothing here is only for the eye.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { Device } from '../../lib/device.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import type { Spot, Viewer } from '../../lib/three/viewer.ts';

  let {
    device,
    t,
    active = $bindable(null),
  }: { device: Device; t: Texts['model']; active?: string | null } = $props();

  const NARROW = 620;
  const GAP = 14;

  let stage: HTMLDivElement;
  let canvas: HTMLCanvasElement;
  let viewer: Viewer | undefined;
  let live = $state(false);
  let touched = $state(false);
  let side = $state<'front' | 'ends'>('front');
  let wide = $state(true);
  let grabbed = $state(false);
  let behind = $state(false);
  let calm = false;

  const tags: Record<string, HTMLElement> = {};
  const lines: Record<string, SVGPolylineElement> = {};
  const dots: Record<string, SVGCircleElement> = {};
  /* Where each name is now and on which side, so it glides instead of jumping. */
  let kept: Record<string, { y: number; left: boolean }> = {};

  const few = $derived(device.endings.length <= 4);

  function show(spots: Spot[], pace: number) {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const seen = spots.filter((spot) => spot.seen);
    behind = spots.length > 0 && seen.length === 0;
    for (const spot of spots) {
      tags[spot.id]?.classList.toggle('seen', spot.seen);
      lines[spot.id]?.classList.toggle('seen', spot.seen && wide);
      dots[spot.id]?.classList.toggle('seen', spot.seen && wide);
    }
    if (!wide) {
      for (const spot of seen) {
        const tag = tags[spot.id];
        if (tag) tag.style.transform = `translate(${spot.x}px, ${spot.y}px) translate(-50%, -50%)`;
      }
      return;
    }
    const across = [...seen].sort((a, b) => (Math.abs(a.x - b.x) < 12 ? a.y - b.y : a.x - b.x));
    /* Terminals in one row belong together: all their names go above it or all below. */
    const heights = seen.map((spot) => spot.y);
    const low = Math.min(...heights);
    const high = Math.max(...heights);
    const above = (spot: Spot) =>
      high - low < height * 0.25 ? (low + high) / 2 < height * 0.55 : spot.y < height / 2;
    const half = Math.ceil(across.length / 2);
    let moving = false;
    [across.slice(0, half), across.slice(half)].forEach((column, index) => {
      const left = index === 0;
      /* The further in a terminal is, the further from the middle its name, so the lines do not cross. */
      const depth = (spot: Spot) => (left ? spot.x : width - spot.x);
      const outer = Math.min(...column.map(depth));
      const place = (spot: Spot) => spot.y + (above(spot) ? -0.55 : 0.55) * (depth(spot) - outer);
      const sizes = (spot: Spot) => tags[spot.id]?.offsetHeight ?? 32;
      column.sort((a, b) => place(a) - place(b));
      const top = 8;
      const bottom = height - 8;
      const tops = column.map((spot) => place(spot) - 17);
      const upper = column.filter(above).length;
      const push = (i: number) => {
        const floor = i === 0 ? top : tops[i - 1]! + sizes(column[i - 1]!) + GAP;
        tops[i] = Math.max(tops[i]!, floor);
      };
      const lift = (i: number) => {
        const next = tops[i + 1];
        const ceiling = next === undefined ? bottom : next - GAP;
        tops[i] = Math.min(tops[i]!, ceiling - sizes(column[i]!));
      };
      /* First each half away from its outermost name, then all of them into the stage. */
      for (let i = upper - 2; i >= 0; i--) lift(i);
      for (let i = upper + 1; i < column.length; i++) push(i);
      for (let i = column.length - 1; i >= 0; i--) lift(i);
      for (let i = 0; i < column.length; i++) push(i);
      column.forEach((spot, i) => {
        const tag = tags[spot.id];
        if (!tag) return;
        const before = kept[spot.id];
        const jump = calm || !before || before.left !== left;
        const y = jump ? tops[i]! : before.y + (tops[i]! - before.y) * Math.min(1, pace * 1.8);
        const settled = Math.abs(y - tops[i]!) < 0.4;
        kept[spot.id] = { y: settled ? tops[i]! : y, left };
        if (!settled) moving = true;
        const x = left ? 0 : width - tag.offsetWidth;
        tag.style.transform = `translate(${x}px, ${y}px)`;
        tag.classList.toggle('left', left);
        const edge = left ? tag.offsetWidth + 4 : x - 4;
        const middle = y + 17;
        const bend = left ? edge + 18 : edge - 18;
        lines[spot.id]?.setAttribute(
          'points',
          `${edge},${middle} ${bend},${middle} ${spot.x},${spot.y}`,
        );
        dots[spot.id]?.setAttribute('cx', String(spot.x));
        dots[spot.id]?.setAttribute('cy', String(spot.y));
      });
    });
    if (moving) viewer?.wake();
  }

  function fit() {
    wide = stage.clientWidth >= NARROW;
    kept = {};
    viewer?.size(stage.clientWidth, stage.clientHeight);
  }

  onMount(() => {
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    wide = stage.clientWidth >= NARROW;
    let gone = false;
    const resize = new ResizeObserver(fit);
    const watch = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watch.disconnect();
        try {
          const { Viewer } = await import('../../lib/three/viewer.ts');
          await document.fonts.load('700 40px "Onest"');
          if (gone) return;
          viewer = new Viewer(canvas, { calm, onSpots: show });
          fit();
          viewer.show(device.type);
          resize.observe(stage);
          live = true;
        } catch {
          /* Without WebGL the still picture and the list say the same. */
        }
      },
      { rootMargin: '200px' },
    );
    watch.observe(stage);
    return () => {
      gone = true;
      watch.disconnect();
      resize.disconnect();
      viewer?.stop();
    };
  });

  let shown: string | undefined;
  $effect(() => {
    const { type } = device;
    if (shown && shown !== type) {
      kept = {};
      side = 'front';
      viewer?.show(type);
    }
    shown = type;
  });
  $effect(() => {
    if (active) viewer?.reveal(active);
  });

  function face() {
    side = side === 'front' ? 'ends' : 'front';
    viewer?.face(side);
  }
  function press(event: PointerEvent) {
    if (!live || event.button !== 0) return;
    grabbed = true;
    touched = true;
    stage.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    if (!grabbed) return;
    viewer?.drag(event.movementX, event.pointerType === 'mouse' ? event.movementY : 0);
  }
  function keys(event: KeyboardEvent) {
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-0.35, 0],
      ArrowRight: [0.35, 0],
      ArrowUp: [0, 0.25],
      ArrowDown: [0, -0.25],
    };
    const by = turns[event.key];
    if (!by) return;
    event.preventDefault();
    viewer?.turn(...by);
  }
</script>

<div class="device" class:live class:wide class:few>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="stage"
    class:grabbed
    bind:this={stage}
    onpointerdown={press}
    onpointermove={move}
    onpointerup={() => (grabbed = false)}
    onpointercancel={() => (grabbed = false)}
  >
    <img src={device.poster} alt="" width="640" height="640" draggable="false" />
    <canvas bind:this={canvas} aria-hidden="true"></canvas>
    <div class="names" aria-hidden="true">
      <svg>
        {#each device.endings as item (`${device.type}.${item.id}`)}
          <polyline class:active={active === item.id} bind:this={lines[item.id]} />
          <circle r="4.5" class:active={active === item.id} bind:this={dots[item.id]} />
        {/each}
      </svg>
      {#each device.endings as item (`${device.type}.${item.id}`)}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="tag"
          class:active={active === item.id}
          bind:this={tags[item.id]}
          onpointerenter={() => (active = item.id)}
          onpointerleave={() => (active = null)}
        >
          <b>{item.mark}</b>
          <span class="name">
            {item.name}
            {#if few}<small>{item.connects}</small>{/if}
          </span>
        </div>
      {/each}
    </div>
  </div>
  {#if live}
    <p class="grab" class:touched aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22">
        <path d="M4 12c0-2.6 3.6-4.6 8-4.6s8 2 8 4.6-3.6 4.6-8 4.6M9 13.4l3 3.2-3 3.2" />
      </svg>
      {t.drag}
    </p>
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div
      class="controls"
      role="group"
      aria-label={t.label.replace('{name}', device.name)}
      onkeydown={keys}
    >
      <button
        type="button"
        class="btn btn-icon btn-dark"
        aria-label={t.left}
        title={t.left}
        onclick={() => viewer?.turn(-0.6)}
      >
        <svg viewBox="0 0 24 24"><path d="M5 9h9a5 5 0 0 1 0 10h-3M9 5L5 9l4 4" /></svg>
      </button>
      <button type="button" class="btn btn-dark face" class:behind onclick={face}>
        {side === 'front' ? t.ends : t.front}
      </button>
      <button
        type="button"
        class="btn btn-icon btn-dark"
        aria-label={t.right}
        title={t.right}
        onclick={() => viewer?.turn(0.6)}
      >
        <svg viewBox="0 0 24 24"><path d="M19 9h-9a5 5 0 0 0 0 10h3M15 5l4 4-4 4" /></svg>
      </button>
      <button
        type="button"
        class="btn btn-icon btn-dark"
        aria-label={t.further}
        title={t.further}
        onclick={() => viewer?.scale(1 / 1.3)}
      >
        <svg viewBox="0 0 24 24"><path d="M5 12h14" /></svg>
      </button>
      <button
        type="button"
        class="btn btn-icon btn-dark"
        aria-label={t.closer}
        title={t.closer}
        onclick={() => viewer?.scale(1.3)}
      >
        <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14" /></svg>
      </button>
    </div>
  {/if}
</div>

<style>
  button {
    pointer-events: auto;
  }
  .device {
    position: relative;
    height: 100%;
    color: var(--on-band);
  }
  .stage {
    position: absolute;
    inset: 0 0 3.9rem;
    touch-action: pan-y;
    user-select: none;
  }
  .live .stage {
    cursor: grab;
  }
  .live .stage.grabbed {
    cursor: grabbing;
  }
  img,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  canvas {
    opacity: 0;
    transition: opacity 0.35s;
  }
  .live canvas {
    opacity: 1;
  }
  .live img {
    opacity: 0;
    transition: opacity 0.25s;
  }
  .names {
    position: absolute;
    inset: 0;
    overflow: hidden;
    visibility: hidden;
  }
  .live .names {
    visibility: visible;
  }
  .names svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  polyline {
    fill: none;
    stroke: var(--on-band-soft);
    stroke-width: 1.5;
    stroke-linejoin: round;
  }
  circle {
    fill: var(--main);
    stroke: #15191c;
    stroke-width: 2;
  }
  polyline.active {
    stroke: var(--main);
    stroke-width: 2.5;
  }
  .names :is(polyline, circle, .tag) {
    opacity: 0;
    transition: opacity 0.2s;
  }
  .names :is(polyline, circle, .tag):global(.seen) {
    opacity: 1;
  }
  .tag {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
  }
  .tag:global(.seen) {
    pointer-events: auto;
  }
  .tag b {
    flex: none;
    display: grid;
    place-items: center;
    min-width: 1.9rem;
    height: 1.9rem;
    padding: 0 0.35rem;
    border-radius: 6px;
    background: var(--main);
    color: var(--on-main);
    font-size: 0.94rem;
    font-weight: 760;
    line-height: 1;
  }
  .name {
    display: none;
  }
  .device:not(.wide) .tag b {
    min-width: 1.6rem;
    height: 1.6rem;
    border: 2px solid #15191c;
    font-size: 0.82rem;
  }
  .wide .tag {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    max-width: 11.5rem;
  }
  .wide .tag:global(.left) {
    flex-direction: row-reverse;
    text-align: right;
  }
  .wide .name {
    display: block;
    padding-top: 0.22rem;
    font-size: 0.98rem;
    font-weight: 660;
    line-height: 1.25;
  }
  small {
    display: block;
    margin-top: 0.2rem;
    color: var(--on-band-soft);
    font-size: 0.85rem;
    font-weight: 480;
    line-height: 1.35;
  }
  .tag.active b {
    outline: 3px solid var(--on-band);
  }
  .controls {
    position: absolute;
    right: 0;
    bottom: 0.6rem;
    left: 0;
    display: flex;
    justify-content: center;
    gap: 0.35rem;
    pointer-events: none;
  }
  .face {
    min-width: 9.5rem;
    padding-inline: 0.9rem;
  }
  .face.behind {
    transition: none;
    border-color: var(--main);
    background: var(--main);
    color: var(--on-main);
  }
  button svg {
    width: 1.35rem;
    height: 1.35rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.1;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .grab {
    white-space: nowrap;
    position: absolute;
    top: 0.6rem;
    left: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    max-width: 6.5rem;
    margin: 0;
    color: var(--on-band-soft);
    font-size: 0.94rem;
    line-height: 1.3;
    pointer-events: none;
    transition: opacity 0.4s;
  }
  .wide .grab {
    top: auto;
    bottom: 1.35rem;
    max-width: none;
  }
  .grab.touched {
    opacity: 0;
  }
  .grab svg {
    flex: none;
    fill: none;
    stroke: var(--main);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* On a phone and tablet the controls are a bar of their own at the thumb. */
  @media (max-width: 63.99rem) {
    .controls {
      bottom: 0;
      padding: 0.45rem 0.5rem 0.6rem;
      border-top: 2px solid var(--main);
      background: rgb(12 14 16 / 0.92);
    }
  }
  /* Four square buttons leave a small phone too little room for the words in one line. */
  @media (max-width: 23rem) {
    .controls {
      gap: 0.25rem;
    }
    .face {
      flex: 1;
      min-width: 0;
      padding-inline: 0.3rem;
      font-size: 0.9rem;
      line-height: 1.15;
    }
  }
</style>
