<!--
  The box of parts, grouped. A click puts a part on a free place of the
  board; with a mouse a part can be dragged straight to its place.
-->
<script lang="ts">
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import { picture } from '../../lib/draw/picture.ts';
  import {
    CATALOG,
    defaultParams,
    GROUPS,
    PART_TYPES,
    type PartType,
  } from '../../lib/sim/index.ts';

  interface Props {
    t: BenchTexts;
    add: (type: PartType) => void;
    drop: (type: PartType, clientX: number, clientY: number) => void;
  }
  let { t, add, drop }: Props = $props();

  let ghost = $state.raw<{ type: PartType; x: number; y: number } | null>(null);
  let press: { type: PartType; x: number; y: number } | null = null;
  let dropped = false;

  const image = (type: PartType) =>
    picture({ id: '', type, x: 0, y: 0, params: defaultParams(type) }, { state: { on: true } });

  function down(event: PointerEvent, type: PartType) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    press = { type, x: event.clientX, y: event.clientY };
    dropped = false;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    if (!press) return;
    if (!ghost && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 8) return;
    ghost = { type: press.type, x: event.clientX, y: event.clientY };
  }
  function up(event: PointerEvent) {
    if (ghost) {
      dropped = true;
      drop(ghost.type, event.clientX, event.clientY);
    }
    ghost = null;
    press = null;
  }
  function click(type: PartType) {
    if (!dropped) add(type);
    dropped = false;
  }
</script>

<p class="soft small">{t.bench.paletteHint}</p>
{#each GROUPS as group (group)}
  <h3>{t.groups[group]}</h3>
  <ul>
    {#each PART_TYPES.filter((type) => CATALOG[type].group === group) as type (type)}
      <li>
        <button
          type="button"
          onpointerdown={(event) => down(event, type)}
          onpointermove={move}
          onpointerup={up}
          onpointercancel={() => {
            ghost = null;
            press = null;
          }}
          onclick={() => click(type)}
        >
          <svg
            viewBox="-4 -4 {CATALOG[type].w + 8} {CATALOG[type].h + 8}"
            aria-hidden="true"
            width="62"
            height="44"
          >
            <!-- eslint-disable-next-line svelte/no-at-html-tags -->
            {@html image(type)}
          </svg>
          <span>
            <span class="hidden-text">{put(t.bench.add, { name: '' })}</span>{t.parts[type].name}
          </span>
        </button>
      </li>
    {/each}
  </ul>
{/each}

{#if ghost}
  <svg
    class="ghost"
    width={CATALOG[ghost.type].w}
    height={CATALOG[ghost.type].h}
    style:left="{ghost.x - CATALOG[ghost.type].w / 2}px"
    style:top="{ghost.y - CATALOG[ghost.type].h / 2}px"
    aria-hidden="true"
  >
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html image(ghost.type)}
  </svg>
{/if}

<style>
  h3 {
    margin: 1rem 0 0.3rem;
    font-size: 0.98rem;
  }
  ul {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(6.4rem, 1fr));
    gap: 0.4rem;
  }
  button {
    display: grid;
    align-content: start;
    justify-items: center;
    gap: 0.3rem;
    width: 100%;
    height: 100%;
    min-height: 5.4rem;
    padding: 0.5rem 0.3rem;
    border: 1.5px solid var(--line);
    border-radius: 4px;
    background: var(--board);
    font-size: 0.82rem;
    font-stretch: 80%;
    line-height: 1.2;
    text-align: center;
    cursor: pointer;
  }
  button:hover {
    border-color: var(--ink);
  }
  button svg {
    pointer-events: none;
  }
  .ghost {
    position: fixed;
    z-index: 70;
    pointer-events: none;
    opacity: 0.8;
  }
</style>
