<!--
  The box of parts, grouped, with a search field. A click puts a part on a free
  place of the board; with a mouse a part can be dragged straight to its place.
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
  let query = $state('');

  const plain = (text: string) =>
    text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l');
  const found = $derived.by(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    return PART_TYPES.filter((type) => {
      const text = plain(`${t.parts[type].name} ${t.parts[type].does}`);
      return words.every((word) => text.includes(word));
    });
  });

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

<label class="find">
  <span>{t.bench.find}</span>
  <input type="search" bind:value={query} autocomplete="off" />
</label>
<p class="soft small hint" role="status">
  {found.length === 0 ? t.bench.noPart : t.bench.paletteHint}
</p>
{#each GROUPS as group (group)}
  {@const types = found.filter((type) => CATALOG[type].group === group)}
  {#if types.length > 0}
    <h3>{t.groups[group]}</h3>
    <ul>
      {#each types as type (type)}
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
              width="76"
              height="64"
            >
              <!-- eslint-disable-next-line svelte/no-at-html-tags -->
              {@html image(type)}
            </svg>
            <span class="words">
              <span class="name">
                <span class="hidden-text">{put(t.bench.add, { name: '' })}</span>{t.parts[type]
                  .name}
              </span>
              <span class="does">{t.parts[type].does}</span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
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
  .find span {
    display: block;
    margin-bottom: 0.2rem;
    font-weight: 640;
  }
  .find input {
    width: 100%;
  }
  .hint {
    margin-top: 0.4rem;
  }
  h3 {
    margin: 1.3rem 0 0.5rem;
    font-size: 1.06rem;
  }
  ul {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
    gap: 0.5rem;
  }
  button {
    display: grid;
    grid-template-columns: 4.75rem 1fr;
    align-items: center;
    gap: 0.8rem;
    width: 100%;
    height: 100%;
    padding: 0.55rem 0.7rem 0.55rem 0.55rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-low);
    background: var(--plate-low);
    box-shadow: 0 3px 0 var(--key);
    color: var(--ink);
    text-align: left;
    cursor: grab;
    transition:
      border-color 0.15s,
      background-color 0.15s;
  }
  button:hover {
    border-color: var(--neutral);
    background: var(--tint);
  }
  button:active {
    translate: 0 2px;
    box-shadow: 0 1px 0 var(--key);
  }
  button svg {
    pointer-events: none;
  }
  .words {
    min-width: 0;
  }
  .name {
    display: block;
    font-size: 1rem;
    font-weight: 660;
    line-height: 1.25;
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .does {
    display: -webkit-box;
    margin-top: 0.15rem;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    font-size: 0.9rem;
    line-height: 1.4;
    color: var(--ink-soft);
  }
  /* On a phone the parts are tiles, two or three to a row: drawing over name. */
  @media (max-width: 44.99rem) {
    ul {
      grid-template-columns: repeat(auto-fill, minmax(8.75rem, 1fr));
    }
    button {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      justify-items: center;
      align-content: start;
      gap: 0.35rem;
      padding: 0.55rem 0.4rem;
      text-align: center;
    }
    .name {
      font-size: 0.9rem;
    }
    .does {
      display: none;
    }
  }
  /* Beside a narrow bench there is room for the name only. */
  @media (min-width: 64rem) and (max-width: 77.99rem) {
    button {
      grid-template-columns: 3.25rem 1fr;
      gap: 0.5rem;
    }
    button svg {
      width: 3.25rem;
    }
    .name {
      font-size: 0.9rem;
    }
    .does {
      display: none;
    }
  }
  .ghost {
    position: fixed;
    z-index: 70;
    pointer-events: none;
    opacity: 0.8;
  }
</style>
