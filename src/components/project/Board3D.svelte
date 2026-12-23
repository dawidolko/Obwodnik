<!--
  The consumer unit of the project in 3D, with its wires up to the chosen one.
  It turns under the hand, with the arrow keys and with two buttons. What it
  shows is also in the flat view and in the table, so it is hidden from
  screen readers apart from its name.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { boardOf, type BoardWire, rowsOf } from '../../lib/project/circuits.ts';
  import type { Project } from '../../lib/project/types.ts';
  import type { Viewer } from '../../lib/three/viewer.ts';

  interface Props {
    project: Project;
    wires: BoardWire[];
    label: string;
    names: { left: string; right: string; failed: string };
  }
  let { project, wires, label, names }: Props = $props();

  let stage: HTMLDivElement;
  let canvas: HTMLCanvasElement;
  let viewer = $state.raw<Viewer>();
  let make = $state.raw<typeof import('../../lib/three/board.ts').buildBoard>();
  let failed = $state(false);

  onMount(() => {
    let gone = false;
    const sizes = new ResizeObserver(() => viewer?.size(stage.clientWidth, stage.clientHeight));
    void (async () => {
      try {
        const [eye, board] = await Promise.all([
          import('../../lib/three/viewer.ts'),
          import('../../lib/three/board.ts'),
          document.fonts.ready,
        ]);
        if (gone) return;
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        viewer = new eye.Viewer(canvas, { calm });
        viewer.size(stage.clientWidth, stage.clientHeight);
        make = board.buildBoard;
        sizes.observe(stage);
      } catch {
        failed = true;
      }
    })();
    return () => {
      gone = true;
      sizes.disconnect();
      viewer?.stop();
    };
  });
  $effect(() => {
    if (!viewer || !make) return;
    const rows = rowsOf(boardOf(project));
    viewer.put(
      make(
        rows,
        wires,
        project.lines.map((line) => line.name),
      ),
      true,
    );
  });

  let held = false;
  function key(event: KeyboardEvent) {
    const by: Record<string, [number, number]> = {
      ArrowLeft: [-0.25, 0],
      ArrowRight: [0.25, 0],
      ArrowUp: [0, 0.15],
      ArrowDown: [0, -0.15],
    };
    const turn = by[event.key];
    if (!turn) return;
    event.preventDefault();
    viewer?.turn(...turn);
  }
</script>

<div class="stage band" bind:this={stage}>
  <canvas
    bind:this={canvas}
    tabindex="0"
    role="img"
    aria-label={label}
    onpointerdown={(event) => {
      held = true;
      canvas.setPointerCapture(event.pointerId);
    }}
    onpointermove={(event) => held && viewer?.drag(event.movementX, event.movementY)}
    onpointerup={() => (held = false)}
    onpointercancel={() => (held = false)}
    onkeydown={key}
  ></canvas>
  {#if failed}<p>{names.failed}</p>{/if}
  <div class="turns">
    <button
      type="button"
      class="btn btn-icon"
      aria-label={names.left}
      onclick={() => viewer?.turn(-0.4)}
    >
      <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
        <path d="M13 5l-6 6 6 6" />
      </svg>
    </button>
    <button
      type="button"
      class="btn btn-icon"
      aria-label={names.right}
      onclick={() => viewer?.turn(0.4)}
    >
      <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
        <path d="M9 5l6 6-6 6" />
      </svg>
    </button>
  </div>
</div>

<style>
  .stage {
    position: relative;
    height: 100%;
    min-height: 20rem;
    background: radial-gradient(circle at 50% 40%, #3a4248, var(--band) 75%);
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    touch-action: pan-y;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  p {
    position: relative;
    padding: 2rem;
  }
  .turns {
    position: absolute;
    right: 0.7rem;
    bottom: 0.7rem;
    display: flex;
    gap: 0.35rem;
  }
  path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
  }
</style>
