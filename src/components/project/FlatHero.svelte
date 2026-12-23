<!--
  A small flat under voltage in the hero of the home page: a tap on a room
  switches its light, heaters go into the sockets, the breakers below show the
  current and trip by the same rules as in the flat project.
-->
<script lang="ts">
  import { put } from '../../lib/describe.ts';
  import { autoCircuits, boardOf, type Names } from '../../lib/project/circuits.ts';
  import {
    currents,
    lampOn,
    liveLine,
    REST,
    runs,
    settle,
    type Trial,
  } from '../../lib/project/live.ts';
  import { metresText, planBox, pointMark } from '../../lib/project/papers.ts';
  import { nameSpots, preset, roomOf } from '../../lib/project/plan.ts';
  import { isSwitch, type Room } from '../../lib/project/types.ts';

  interface Props {
    lang: 'pl' | 'en';
    names: Names;
    t: Record<
      | 'label'
      | 'light'
      | 'tip'
      | 'total'
      | 'heaters'
      | 'less'
      | 'more'
      | 'breakers'
      | 'draws'
      | 'tripped'
      | 'cut'
      | 'on'
      | 'off',
      string
    >;
  }
  let { lang, names, t }: Props = $props();

  // svelte-ignore state_referenced_locally
  const project = autoCircuits(preset('studio', lang), names);
  const box = planBox(project, 12);
  const spots = nameSpots(project, 1.3);
  const breakers = boardOf(project).filter((item) => item.line);
  const room = project.rooms[0]!;
  const sockets = project.points.filter(
    (item) => item.type === 'socket' && roomOf(project, item) === room,
  );
  const lampOf = (item: Room) =>
    project.points.find((p) => p.type === 'lamp' && roomOf(project, p) === item)!;
  const switchOf = (item: Room) =>
    project.points.find((p) => isSwitch(p.type) && roomOf(project, p) === item)!;

  let trial = $state.raw<Trial>({ ...REST, on: [switchOf(room).id] });
  let said = $state('');
  const amps = $derived(currents(project, trial));
  const total = $derived(Object.values(amps).reduce((sum, item) => sum + item, 0));
  const heaters = $derived(sockets.filter((item) => trial.on.includes(item.id)).length);
  const ampsText = (value: number) => `${metresText(value, lang, 1)}\u00a0A`;
  const burns = (item: Room) =>
    lampOn(project, trial, lampOf(item)) && liveLine(project, trial, lampOf(item).circuit);
  const lit = $derived(new Set(project.rooms.filter(burns).map((item) => item.id)));

  const markOf = (line: string) => breakers.find((item) => item.line === line)!;
  function apply(next: Trial, words: string) {
    const after = settle(project, next);
    const trip = after.trips[0];
    trial = after.trial;
    said = trip
      ? put(t.tripped, { amps: ampsText(trip.amps ?? 0), device: markOf(trip.line!).id })
      : words;
  }
  const flip = (list: string[], id: string) =>
    list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

  function light(item: Room) {
    const next = { ...trial, on: flip(trial.on, switchOf(item).id) };
    const live = liveLine(project, next, lampOf(item).circuit);
    apply(
      next,
      live
        ? `${item.name}: ${lampOn(project, next, lampOf(item)) ? t.on : t.off}`
        : put(t.cut, { device: markOf(lampOf(item).circuit!).id }),
    );
  }
  function heat(by: 1 | -1) {
    const item = by > 0 ? sockets[heaters] : sockets[heaters - 1];
    if (!item) return;
    const next = { ...trial, on: flip(trial.on, item.id) };
    const line = item.circuit!;
    apply(
      next,
      liveLine(project, next, line)
        ? put(t.draws, { device: markOf(line).id, amps: ampsText(currents(project, next)[line]!) })
        : put(t.cut, { device: markOf(line).id }),
    );
  }
  function breaker(line: string) {
    const next = { ...trial, off: flip(trial.off, line) };
    apply(
      next,
      next.off.includes(line)
        ? put(t.cut, { device: markOf(line).id })
        : put(t.draws, { device: markOf(line).id, amps: ampsText(currents(project, next)[line]!) }),
    );
  }
</script>

<div class="flat">
  <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="group" aria-label={t.label}>
    {#each project.rooms as item (item.id)}
      <rect
        x={item.x}
        y={item.y}
        width={item.w}
        height={item.h}
        class={['pp-room', 'room', { lit: lit.has(item.id) }]}
        role="button"
        tabindex="0"
        aria-label={`${t.light}: ${item.name}`}
        aria-pressed={lit.has(item.id)}
        onclick={() => light(item)}
        onkeydown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          light(item);
        }}
      />
    {/each}
    <g class="over">
      {#each project.openings as item (item.id)}
        <rect
          x={item.x - (item.upright ? 7 : item.w / 2)}
          y={item.y - (item.upright ? item.w / 2 : 7)}
          width={item.upright ? 14 : item.w}
          height={item.upright ? item.w : 14}
          class={['pp-gap', item.kind]}
        />
      {/each}
      {#each project.rooms as item (item.id)}
        <text x={spots.get(item.id)!.x} y={spots.get(item.id)!.y + 5} class="pp-name">
          {item.name}
        </text>
      {/each}
      {#each project.points as point (point.id)}
        <g transform={`translate(${point.x} ${point.y})`}>
          {#if point.type !== 'lamp' && runs(project, trial, point)}
            <circle r="27" class="works" />
          {:else if point.type === 'lamp' && runs(project, trial, point)}
            <circle r="24" class="works" />
          {/if}
          <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own markup -->
          {@html pointMark(point)}
        </g>
      {/each}
    </g>
  </svg>

  <div class="desk">
    <div class="heat">
      <span id="flat-heat">{t.heaters}</span>
      <div class="count" role="group" aria-labelledby="flat-heat">
        <button
          type="button"
          class="btn btn-icon"
          aria-label={t.less}
          disabled={heaters === 0}
          onclick={() => heat(-1)}
        >
          <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
            <path d="M4 11h14" />
          </svg>
        </button>
        <b>{heaters}</b>
        <button
          type="button"
          class="btn btn-icon"
          aria-label={t.more}
          disabled={heaters === sockets.length}
          onclick={() => heat(1)}
        >
          <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
            <path d="M4 11h14M11 4v14" />
          </svg>
        </button>
      </div>
      <strong class="total"><small>{t.total}</small> {ampsText(total)}</strong>
    </div>
    <ul aria-label={t.breakers}>
      {#each breakers as item (item.id)}
        {@const line = project.lines.find((l) => l.id === item.line)!}
        {@const closed = !trial.off.includes(line.id)}
        <li>
          <button
            type="button"
            class="breaker"
            aria-pressed={closed}
            aria-label={`${item.id} ${item.label}, ${line.name}, ${ampsText(amps[line.id]!)}`}
            onclick={() => breaker(line.id)}
          >
            <i aria-hidden="true">{closed ? 'I' : 'O'}</i>
            <span>
              <b>{item.id}</b>
              {item.label}<small>{line.name}</small>
            </span>
            <em>{ampsText(amps[line.id]!)}</em>
          </button>
        </li>
      {/each}
    </ul>
    <p class="said" aria-live="polite">{said || t.tip}</p>
  </div>
</div>

<style>
  .flat {
    overflow: hidden;
    border-radius: var(--radius);
    background: var(--board);
    color: var(--ink);
    --focus: var(--neutral);
  }
  .flat > svg {
    display: block;
    width: 100%;
    height: auto;
    padding: 0.5rem;
  }
  .room {
    cursor: pointer;
  }
  .room:hover {
    fill: var(--tint);
  }
  .room.lit:hover {
    fill: var(--live-tint);
  }
  .room:focus {
    outline: none;
  }
  .room:focus-visible {
    stroke: var(--focus);
    stroke-width: 14;
  }
  .over {
    pointer-events: none;
  }
  .over .pp-name {
    font-size: 25px;
  }
  .works {
    fill: var(--main);
  }
  .desk {
    padding: 0.8rem 0.9rem 0.9rem;
    border-top: 1px solid var(--line);
    background: var(--plate);
  }
  .heat {
    display: flex;
    align-items: center;
    gap: 0.4rem 0.9rem;
    font-size: var(--step-small);
    font-weight: 620;
  }
  .count {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .count b {
    min-width: 1.2rem;
    text-align: center;
  }
  .count .btn:not(:disabled),
  .count .btn:hover {
    --key: #aab2b0;
    --key-face: var(--plate);
    border-color: var(--edge);
    color: var(--ink);
  }
  .count path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
  }
  .heat > span {
    min-width: 5.5rem;
    line-height: 1.3;
  }
  .total small {
    display: block;
    color: var(--ink-soft);
    font-size: 0.8125rem;
    font-weight: 500;
  }
  .total {
    margin-left: auto;
    line-height: 1.2;
    text-align: right;
    white-space: nowrap;
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem;
    margin-top: 0.7rem;
    padding: 0;
    list-style: none;
  }
  .breaker {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 0 0.55rem;
    width: 100%;
    height: 100%;
    min-height: var(--control);
    padding: 0.4rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-low);
    background: var(--plate-low);
    color: var(--ink);
    font: inherit;
    font-size: 0.875rem;
    line-height: 1.25;
    text-align: left;
    cursor: pointer;
  }
  .breaker:hover {
    border-color: var(--edge);
  }
  .breaker i {
    display: flex;
    grid-row: span 2;
    align-items: flex-start;
    justify-content: center;
    width: 1.35rem;
    height: 2.3rem;
    padding-top: 0.12rem;
    border-radius: 4px;
    background: linear-gradient(#1d4f8f 50%, #15191c 50%);
    color: #ffffff;
    font-size: 0.8rem;
    font-style: normal;
    font-weight: 700;
  }
  .breaker[aria-pressed='false'] i {
    align-items: flex-end;
    padding: 0 0 0.12rem;
    background: linear-gradient(#15191c 50%, #b81d2c 50%);
  }
  .breaker[aria-pressed='false'] {
    border-color: var(--danger);
  }
  .breaker small {
    display: block;
    color: var(--ink-soft);
    font-size: 0.8125rem;
  }
  .breaker em {
    font-style: normal;
    font-variant-numeric: tabular-nums;
    font-weight: 650;
  }
  .said {
    min-height: 2.7em;
    margin-top: 0.6rem;
    font-size: var(--step-small);
    line-height: 1.35;
  }
  @media (max-width: 40rem) {
    .over .pp-name {
      font-size: 30px;
    }
  }
  @media (max-width: 23rem) {
    .heat {
      flex-wrap: wrap;
    }
    .heat > span {
      width: 100%;
    }
  }
  @media (min-width: 48rem) {
    ul {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .said {
      min-height: 1.4em;
    }
  }
</style>
