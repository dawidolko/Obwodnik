<!--
  The consumer unit seen from the front, drawn in modules on its rails with
  the bars below. A chosen wire lights up between its two ends.
-->
<script lang="ts">
  import { type BoardDevice, type BoardWire, boardOf, rowsOf } from '../../lib/project/circuits.ts';
  import { boardSize, deviceBox, MODULE } from '../../lib/project/papers.ts';
  import type { Project } from '../../lib/project/types.ts';

  interface Props {
    project: Project;
    device: string;
    wire?: BoardWire;
    label: string;
    onpick: (id: string) => void;
    onshift: (line: string, by: -1 | 1) => void;
  }
  let { project, device, wire, label, onpick, onshift }: Props = $props();

  const rows = $derived(rowsOf(boardOf(project)));
  const size = $derived(boardSize(rows));
  const boxes = $derived(deviceBox(rows));
  const groups = $derived(
    rows
      .flat()
      .filter((item) => item.kind === 'rcd')
      .map((item) => `N${item.id.slice(2)}`),
  );
  const bars = $derived(['PE', ...(groups.length > 0 ? groups : ['N'])]);
  const step = $derived((size.w - 38) / bars.length);
  const barY = $derived(size.h + 10);
  /* What stands on the front of a device, and its name for a screen reader, which begins with the same words. */
  const printed = (item: BoardDevice) =>
    item.kind === 'lamps' ? '' : item.kind === 'rcd' ? '30 mA' : item.label.replace(/^[24]P /, '');
  const spoken = (item: BoardDevice) =>
    [
      item.id,
      printed(item),
      item.label.replace(printed(item), '').replace(/\s+/g, ' ').trim(),
      nameOf(item.line),
    ]
      .filter(Boolean)
      .join(' ');
  const nameOf = (id?: string) => project.lines.find((item) => item.id === id)?.name ?? '';

  function end(id: string, top: boolean): [number, number] {
    const box = boxes.find((item) => item.item.id === id);
    if (box) return [box.x + box.w / 2, top ? box.y + 8 : box.y + box.h - 8];
    const bar = bars.indexOf(id);
    if (bar >= 0) return [24 + bar * step + step / 2 - 5, barY + 10];
    return id === 'WLZ' ? [size.w / 2, -14] : [size.w - 10, barY + 60];
  }
  /* A breaker follows the finger along its group, one place at a time. */
  let svg: SVGSVGElement;
  let held: { line: string; x: number } | null = null;
  const across = (event: PointerEvent) =>
    new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse()).x;
  function down(event: PointerEvent, line?: string) {
    if (!line || event.button > 0) return;
    held = { line, x: across(event) };
    svg.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    if (!held) return;
    const by = across(event) - held.x;
    if (Math.abs(by) < MODULE * 0.9) return;
    onshift(held.line, by > 0 ? 1 : -1);
    held.x += Math.sign(by) * MODULE;
  }

  /* From the lower screw of one device, down the side of the case when it goes far, into the upper screw of the other. */
  const path = $derived.by(() => {
    if (!wire) return '';
    const device = boxes.some((item) => item.item.id === wire.to);
    const known = device || bars.includes(wire.to);
    const [x1, y1] = end(wire.from, false);
    if (!known) return `M${x1} ${y1}V${y1 + 52}`;
    const [x2, y2] = end(wire.to, true);
    const [low, high] = [y1 + 30, device ? y2 - 24 : y2 - 16];
    if (wire.from === 'WLZ')
      return device ? `M${x1} -14V4H${x2}V${y2}` : `M8 -14V${high}H${x2}V${y2}`;
    if (high >= low && high - low < 60) return `M${x1} ${y1}V${low}H${x2}V${y2}`;
    return `M${x1} ${y1}V${low}H8V${high}H${x2}V${y2}`;
  });
</script>

<svg
  viewBox={`-10 -30 ${size.w + 20} ${size.h + 90}`}
  role="group"
  aria-label={label}
  bind:this={svg}
  onpointermove={move}
  onpointerup={() => (held = null)}
  onpointercancel={() => (held = null)}
>
  <rect x="0" y="-20" width={size.w} height={size.h + 70} rx="14" class="case" />
  {#each rows as _, r (r)}
    <rect x="14" y={r * 190 + 72} width={size.w - 28} height="34" class="rail" />
    <path d={`M14 ${r * 190 + 80}H${size.w - 14}M14 ${r * 190 + 98}H${size.w - 14}`} class="fold" />
  {/each}
  {#each boxes as { item, x, y, w, h } (item.id)}
    <g
      class={[
        'device',
        item.kind,
        {
          movable: item.line,
          chosen: item.id === device || wire?.from === item.id || wire?.to === item.id,
        },
      ]}
      role="button"
      tabindex="0"
      aria-label={spoken(item)}
      aria-pressed={item.id === device}
      onpointerdown={(event) => {
        onpick(item.id);
        down(event, item.line);
      }}
      onclick={() => onpick(item.id)}
      onkeydown={(event) =>
        (event.key === 'Enter' || event.key === ' ') && (event.preventDefault(), onpick(item.id))}
    >
      <rect x={x + 1} {y} width={w - 2} height={h} rx="4" class="body" />
      <rect x={x + 1} y={y + 26} width={w - 2} height={h - 52} class="front" />
      {#each { length: item.modules } as _, m (m)}
        <circle cx={x + (m + 0.5) * MODULE} cy={y + 13} r="6" class="screw" />
        <circle cx={x + (m + 0.5) * MODULE} cy={y + h - 13} r="6" class="screw" />
      {/each}
      {#if item.kind === 'lamps'}
        {#each [40, 58, 76] as dy (dy)}<circle
            cx={x + w / 2}
            cy={y + dy}
            r="5"
            class="lamp"
          />{/each}
      {:else if item.kind === 'spd'}
        <rect x={x + 8} y={y + 40} width={w - 16} height="38" rx="3" class="cartridge" />
      {:else}
        <rect
          x={x + w / 2 - Math.min(w / 2 - 6, 24)}
          y={y + 40}
          width={Math.min(w - 12, 48)}
          height="26"
          rx="3"
          class="slot"
        />
        <rect
          x={x + w / 2 - Math.min(w / 2 - 8, 22)}
          y={y + 41}
          width={Math.min(w - 16, 44)}
          height="13"
          rx="2"
          class="lever"
        />
      {/if}
      <text x={x + w / 2} y={y + 36} class="mark">{item.id}</text>
      {' '}
      <text x={x + w / 2} y={y + 88} class="value">{printed(item)}</text>
    </g>
    {#if item.line}
      <text transform={`translate(${x + w / 2 + 4} ${y + h + 6}) rotate(38)`} class="name">
        {nameOf(item.line).slice(0, 14)}
      </text>
    {/if}
  {/each}
  {#each bars as bar, i (bar)}
    <g transform={`translate(${24 + i * step} ${barY})`}>
      <rect width={step - 10} height="18" rx="3" class={bar === 'PE' ? 'bar pe' : 'bar n'} />
      {#each { length: Math.floor((step - 20) / 22) } as _, x (x)}<circle
          cx={16 + x * 22}
          cy="9"
          r="4.5"
          class="screw"
        />{/each}
      <text x={(step - 10) / 2} y="34" class="under-bar">{bar}</text>
    </g>
  {/each}
  {#if path}
    <path d={path} class="under" />
    <path
      d={path}
      class={['wire', wire?.cores === 'PE' ? 'pe' : wire?.cores === 'N' ? 'n' : 'l']}
    />
  {/if}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
    max-height: 46rem;
    padding: 0.8rem;
    background: var(--board);
  }
  .case {
    fill: var(--plate);
    stroke: var(--edge);
    stroke-width: 3;
  }
  .rail {
    fill: #b7bfbd;
  }
  .fold {
    stroke: #8b9592;
    stroke-width: 2;
  }
  .device {
    cursor: pointer;
  }
  .movable {
    cursor: ew-resize;
    touch-action: none;
  }
  .device:focus {
    outline: none;
  }
  .body {
    fill: #dfe3e1;
    stroke: #6f7a80;
    stroke-width: 1.5;
  }
  .front {
    fill: #f7f8f7;
  }
  .screw {
    fill: #aeb6b3;
    stroke: #545e63;
    stroke-width: 1.5;
  }
  .slot {
    fill: #22282c;
  }
  .lever {
    fill: #1f62b5;
  }
  .rcd .lever,
  .main .lever {
    fill: #15191c;
    stroke: #8b9592;
  }
  .rcd .lever {
    fill: #ffc21a;
  }
  .cartridge {
    fill: #c43b28;
  }
  .lamp {
    fill: #ffb800;
    stroke: #6f7a80;
  }
  .device:hover .body,
  .chosen .body,
  .device:focus-visible .body {
    stroke: var(--accent);
    stroke-width: 4;
  }
  text {
    font-family: var(--text);
    text-anchor: middle;
    pointer-events: none;
  }
  .mark {
    fill: #15191c;
    font-size: 11px;
    font-weight: 700;
  }
  .value {
    fill: #15191c;
    font-size: 11px;
    font-weight: 600;
  }
  .under-bar {
    fill: var(--ink);
    font-size: 13px;
    font-weight: 650;
  }
  .name {
    fill: var(--ink);
    font-size: 11.5px;
    text-anchor: start;
  }
  .bar {
    stroke: #545e63;
  }
  .pe {
    fill: #2f8f4f;
  }
  .n {
    fill: #2f6fc0;
  }
  .under,
  .wire {
    fill: none;
    stroke-width: 11;
    stroke: #15191c;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }
  .wire {
    stroke-width: 7;
    stroke: #8a5229;
  }
  .wire.n {
    stroke: #2f6fc0;
  }
  .wire.pe {
    stroke: #2f8f4f;
  }
</style>
