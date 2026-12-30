<!--
  A house cut open at dusk with its consumer unit. The dark picture lies at the
  bottom; each lamp is a second picture of the same view that only holds its
  own light, laid over with "lighten", so any mix of lamps looks as rendered.
  On arrival the main switch goes up, the breakers follow one by one, a pulse
  runs along the cables behind the walls and the rooms light up. The first
  touch of the visitor ends that sequence. A room is a switch of its own lamp.
  WAIT: The pictures of the lamps come first, but never hold the start for long.
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import {
    type CircuitId,
    HOUSE_CIRCUITS,
    HOUSE_HEIGHT,
    HOUSE_ROOMS,
    HOUSE_WIDTH,
    type RoomId,
  } from '../lib/content/house.ts';
  import { put } from '../lib/describe.ts';
  import { houseUrl } from '../lib/site.ts';

  interface Props {
    t: {
      scene: string;
      board: string;
      main: string;
      circuits: Record<CircuitId, string>;
      rooms: Record<RoomId, string>;
      light: string;
      start: string;
      circuitOn: string;
      circuitOff: string;
      roomOn: string;
      roomOff: string;
      roomDead: string;
      dark: string;
      power: string;
      noMain: string;
      note: string;
      noteLink: string;
    };
    more: string;
    children: Snippet;
  }
  let { t, more, children }: Props = $props();

  const WAIT = 2500;
  let main = $state(false);
  let closed = $state<Record<CircuitId, boolean>>({
    down: false,
    up: false,
    sockets: false,
    kitchen: false,
    bath: false,
  });
  let dimmed = $state<Partial<Record<string, boolean>>>({});
  let said = $state('');
  let timers: ReturnType<typeof setTimeout>[] = [];

  const fed = (id: CircuitId) => main && closed[id];

  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  function flipMain() {
    stop();
    main = !main;
    said = main ? t.power : t.dark;
  }
  function flip(id: CircuitId) {
    stop();
    closed[id] = !closed[id];
    const name = t.circuits[id];
    said = !closed[id]
      ? put(t.circuitOff, { name })
      : main
        ? put(t.circuitOn, { name })
        : `${put(t.circuitOn, { name })} ${t.noMain}`;
  }
  function press(id: RoomId, circuit: CircuitId) {
    stop();
    const name = t.rooms[id];
    if (!main) said = t.noMain;
    else if (!closed[circuit]) said = put(t.roomDead, { name, circuit: t.circuits[circuit] });
    else {
      dimmed[id] = !dimmed[id];
      said = put(dimmed[id] ? t.roomOff : t.roomOn, { name });
    }
  }
  function key(event: KeyboardEvent, id: RoomId, circuit: CircuitId) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    press(id, circuit);
  }

  onMount(() => {
    const everything = () => {
      main = true;
      for (const { id } of HOUSE_CIRCUITS) closed[id] = true;
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      everything();
      return;
    }
    let left = false;
    const run = () => {
      if (left) return;
      left = true;
      timers.push(setTimeout(() => (main = true), 350));
      HOUSE_CIRCUITS.forEach(({ id }, i) =>
        timers.push(setTimeout(() => (closed[id] = true), 850 + i * 520)),
      );
    };
    const pictures = HOUSE_CIRCUITS.flatMap((item) => item.lamps).map((lamp) => {
      const image = new Image();
      image.src = houseUrl(lamp.id);
      return image.decode().catch(() => undefined);
    });
    void Promise.all(pictures).then(run);
    const late = setTimeout(run, WAIT);
    return () => {
      left = true;
      clearTimeout(late);
      stop();
    };
  });
</script>

<div class="house">
  <div class="scene">
    <img
      class="dusk"
      src={houseUrl('dusk-1600')}
      srcset="{houseUrl('dusk-1100')} 1100w, {houseUrl('dusk-1600')} 1600w, {houseUrl(
        'dusk-2400',
      )} 2400w"
      sizes="(min-width: 64rem) 100vw, 164vw"
      width={HOUSE_WIDTH}
      height={HOUSE_HEIGHT}
      alt=""
      fetchpriority="high"
      decoding="async"
    />
    <svg viewBox="0 0 {HOUSE_WIDTH} {HOUSE_HEIGHT}" role="group" aria-label={t.scene}>
      {#each HOUSE_CIRCUITS as circuit (circuit.id)}
        {#each circuit.lamps as lamp (lamp.id)}
          <image
            class="lamp"
            class:on={fed(circuit.id) && !dimmed[lamp.id]}
            href={houseUrl(lamp.id)}
            x={lamp.box[0]}
            y={lamp.box[1]}
            width={lamp.box[2]}
            height={lamp.box[3]}
            aria-hidden="true"
          />
        {/each}
      {/each}
      {#each HOUSE_CIRCUITS as circuit (circuit.id)}
        <g class="cable" class:live={fed(circuit.id)} aria-hidden="true">
          {#each circuit.wires as wire, i (wire)}
            <path class="glow" class:branch={i > 0} d={wire} pathLength="1" />
            <path class="core" class:branch={i > 0} d={wire} pathLength="1" />
          {/each}
        </g>
      {/each}
      {#each HOUSE_ROOMS as room (room.id)}
        <polygon
          class="room"
          points={room.shape}
          role="button"
          tabindex="0"
          aria-label={put(t.light, { name: t.rooms[room.id] })}
          aria-pressed={fed(room.circuit) && !dimmed[room.id]}
          onclick={() => press(room.id, room.circuit)}
          onkeydown={(event) => key(event, room.id, room.circuit)}
        />
      {/each}
    </svg>
  </div>

  <div class="shell">
    <div class="words">{@render children()}</div>
    <div class="unit">
      <div class="rail" role="group" aria-label={t.board}>
        <button type="button" class="way" role="switch" aria-checked={main} onclick={flipMain}>
          <span class="body wide" aria-hidden="true"><i class="lever"></i></span>
          <span class="name">{t.main}</span>
        </button>
        {#each HOUSE_CIRCUITS as { id, amps } (id)}
          <button
            type="button"
            class="way"
            role="switch"
            aria-checked={closed[id]}
            onclick={() => flip(id)}
          >
            <span class="body"><b>B{amps}</b><i class="lever" aria-hidden="true"></i></span>
            <span class="name">{t.circuits[id]}</span>
          </button>
        {/each}
      </div>
      <p class="said" aria-live="polite">{said || t.start}</p>
      <p class="note">{t.note} <a href={more}>{t.noteLink}</a></p>
    </div>
  </div>
</div>

<style>
  .house {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #0a1620;
  }
  .scene {
    position: relative;
    isolation: isolate;
  }
  .dusk,
  svg {
    position: absolute;
    display: block;
    width: 100%;
    height: 100%;
  }
  .lamp {
    mix-blend-mode: lighten;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .lamp.on {
    opacity: 1;
    transition: opacity 0.55s 0.42s cubic-bezier(0.3, 0, 0.2, 1);
  }
  .cable path {
    fill: none;
    stroke-linejoin: round;
    stroke-dasharray: 1 1;
    stroke-dashoffset: 1;
    opacity: 0;
  }
  .core {
    stroke: #fff6d8;
    stroke-width: 3.5;
  }
  .glow {
    stroke: #ffd24a;
    stroke-width: 12;
  }
  .live .core {
    animation:
      run 0.6s cubic-bezier(0.5, 0, 0.3, 1) both,
      rest 1.6s 0.7s both;
    --peak: 1;
    --rest: 0.34;
  }
  .live .glow {
    animation:
      run 0.6s cubic-bezier(0.5, 0, 0.3, 1) both,
      rest 1.2s 0.5s both;
    --peak: 0.42;
    --rest: 0;
  }
  .live .branch {
    animation-delay: 0.22s, 0.8s;
  }
  @keyframes run {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes rest {
    from {
      opacity: var(--peak);
    }
    to {
      opacity: var(--rest);
    }
  }
  .room {
    fill: transparent;
    stroke: transparent;
    stroke-width: 5;
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    transition: stroke 0.15s;
  }
  .room:focus-visible {
    stroke: #ffffff;
    stroke-width: 9;
  }
  @media (hover: hover) {
    .room:hover {
      stroke: rgb(255 255 255 / 0.55);
    }
  }

  .shell {
    display: contents;
  }
  .words {
    order: -1;
    padding: 2rem 1rem 1.4rem;
    background: linear-gradient(#354a59, #445c6c);
  }
  .unit {
    padding: 0 1rem 2rem;
  }
  .scene {
    aspect-ratio: 1.6;
    overflow: hidden;
  }
  .dusk,
  svg {
    top: -13%;
    left: -59.8%;
    width: 163.9%;
    height: auto;
    max-width: none;
  }
  .scene::after {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: 14%;
    background: linear-gradient(rgb(10 22 32 / 0), #0a1620);
    pointer-events: none;
  }
  .rail {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0;
    max-width: 34rem;
  }
  .way {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
    color: #ffffff;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .way:focus-visible {
    outline: 3px solid #ffffff;
    outline-offset: 3px;
  }
  .body {
    position: relative;
    display: block;
    height: 5.4rem;
    border: 1px solid #8f9a9f;
    border-width: 1px 0 1px 1px;
    background: linear-gradient(#f3f5f5, #dfe4e5 30%, #eceff0 31%, #e3e7e8);
    box-shadow: inset 0 -0.5rem 0 #cfd6d8;
  }
  .way:last-child .body {
    border-right-width: 1px;
  }
  .way:hover .body {
    background: linear-gradient(#ffffff, #eef2f2 30%, #ffffff 31%, #f3f6f6);
  }
  .body b {
    position: absolute;
    top: 0.22rem;
    left: 0;
    width: 100%;
    color: #1b2023;
    font-size: 0.8rem;
    font-weight: 700;
    line-height: 1.3;
    text-align: center;
  }
  .lever {
    position: absolute;
    top: 1.7rem;
    left: 50%;
    width: 1.7rem;
    height: 2.7rem;
    border-radius: 2px;
    background: #20282c;
    translate: -50% 0;
  }
  .wide .lever {
    width: 2.4rem;
  }
  .lever::before {
    content: '';
    position: absolute;
    inset: 50% 0.2rem 0.2rem;
    border-radius: 1px;
    background: linear-gradient(#5b676d, #434e54);
    transition: translate 0.09s ease-in;
  }
  .lever::after {
    content: '0';
    position: absolute;
    inset: 0.1rem 0 auto;
    color: #ffffff;
    font: 700 0.75rem/1.5 var(--display);
    text-align: center;
  }
  [aria-checked='true'] .lever::before {
    background: linear-gradient(#1f9a56, #007a3d);
    translate: 0 calc(-100% + 0.05rem);
  }
  .wide [aria-checked='true'] .lever::before {
    background: #00753a;
  }
  [aria-checked='true'] .lever::after {
    content: 'I';
    inset: auto 0 0.15rem;
  }
  .name {
    padding: 0.4rem 0.15rem 0;
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.25;
    text-align: center;
    hyphens: auto;
  }
  .said {
    min-height: 1.5em;
    margin-top: 0.9rem;
    font-weight: 600;
    line-height: 1.45;
  }
  .note {
    max-width: 56ch;
    margin-top: 0.35rem;
    color: #c9d4db;
    font-size: 0.9rem;
    line-height: 1.45;
  }
  .note a {
    color: #ffffff;
  }

  @media (max-width: 26rem) {
    .rail {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      row-gap: 0.8rem;
    }
    .way:nth-child(3) .body {
      border-right-width: 1px;
    }
  }
  @media (min-width: 40rem) {
    .unit {
      display: grid;
      grid-template-columns: minmax(0, 30rem) minmax(0, 1fr);
      gap: 0 1.6rem;
      align-items: center;
    }
    .rail {
      grid-row: 1 / 3;
    }
    .said {
      align-self: end;
      margin-top: 0;
    }
    .note {
      align-self: start;
    }
  }
  @media (min-width: 80rem) {
    .house {
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      height: clamp(44rem, 56vw, 62rem);
      background: #0a1620;
    }
    .scene {
      grid-area: 1 / 1;
      align-self: start;
      aspect-ratio: 2400 / 1344;
    }
    .dusk,
    svg {
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .shell {
      position: relative;
      display: block;
      grid-area: 1 / 1;
      height: 100%;
      pointer-events: none;
    }
    .shell > * {
      pointer-events: auto;
    }
    .words {
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: min(30.5vw, 27rem);
      height: 100%;
      padding: 0 0 4vw;
      background: none;
    }
    .unit {
      position: absolute;
      right: 0;
      bottom: 1.6rem;
      width: min(61vw, 53rem);
      padding: 0.9rem 1.3rem 0.8rem 0.9rem;
      background: rgb(8 18 27 / 0.88);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .lamp,
    .lamp.on,
    .lever::before {
      transition: none;
    }
    .live .core,
    .live .glow {
      animation: none;
      stroke-dashoffset: 0;
      opacity: var(--rest);
    }
  }
</style>
