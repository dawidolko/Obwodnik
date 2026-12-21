<!--
  The controls above the board: history, view, colour and size of the next
  wire, zoom. When a wire is selected, colour and size change that wire.
-->
<script lang="ts">
  import type { BenchTexts } from '../../lib/describe.ts';
  import { number } from '../../lib/describe.ts';
  import type { Lang } from '../../lib/site.ts';
  import { WIRE_SIZES, type WireColor } from '../../lib/sim/index.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  interface Props {
    model: BenchModel;
    t: BenchTexts;
    lang: Lang;
    zoom: (factor: number) => void;
    fit: () => void;
  }
  let { model, t, lang, zoom, fit }: Props = $props();

  const COLOURS: (WireColor | 'auto')[] = ['auto', 'brown', 'black', 'grey', 'blue', 'gy', 'red'];
  const wire = $derived(
    model.selected?.kind === 'wire'
      ? model.circuit.wires.find((item) => item.id === model.selected!.id)
      : undefined,
  );
  const colour = $derived(wire ? wire.color : model.colour);
  const mm2 = $derived(wire ? wire.mm2 : model.mm2);

  function pickColour(value: WireColor | 'auto') {
    if (wire && value !== 'auto') model.setWire(wire.id, { color: value });
    else model.colour = value;
  }
  function pickSize(value: number) {
    if (wire) model.setWire(wire.id, { mm2: value });
    else model.mm2 = value;
  }
</script>

<div class="bar" role="group" aria-label={t.bench.toolbar}>
  <div class="set">
    <button type="button" onclick={() => model.undo()} disabled={model.past.length === 0}>
      <Icon name="undo" /><span class="hidden-text">{t.bench.undo}</span>
    </button>
    <button type="button" onclick={() => model.redo()} disabled={model.future.length === 0}>
      <Icon name="redo" /><span class="hidden-text">{t.bench.redo}</span>
    </button>
  </div>
  <div class="set pair" role="group" aria-label={t.bench.view}>
    <button
      type="button"
      aria-pressed={model.view === 'picture'}
      onclick={() => (model.view = 'picture')}
    >
      {t.bench.picture}
    </button>
    <button
      type="button"
      aria-pressed={model.view === 'schematic'}
      onclick={() => (model.view = 'schematic')}
    >
      {t.bench.schematic}
    </button>
  </div>
  <div class="set">
    <button type="button" onclick={() => zoom(1 / 1.25)}>
      <Icon name="minus" /><span class="hidden-text">{t.bench.zoomOut}</span>
    </button>
    <button type="button" onclick={() => zoom(1.25)}>
      <Icon name="plus" /><span class="hidden-text">{t.bench.zoomIn}</span>
    </button>
    <button type="button" onclick={fit}>
      <Icon name="fit" /><span class="hidden-text">{t.bench.fit}</span>
    </button>
  </div>
  <fieldset class="set colours">
    <legend class="hidden-text">{t.bench.wireColour}</legend>
    {#each COLOURS as item (item)}
      <label title={t.colours[item]}>
        <input
          type="radio"
          name="wire-colour"
          value={item}
          checked={colour === item}
          disabled={wire !== undefined && item === 'auto'}
          onchange={() => pickColour(item)}
        />
        <span class="swatch {item}" aria-hidden="true">{item === 'auto' ? 'A' : ''}</span>
        <span class="hidden-text">{t.colours[item]}</span>
      </label>
    {/each}
  </fieldset>
  <label class="set size">
    <span class="hidden-text">{t.bench.wireSize}</span>
    <select value={mm2} onchange={(event) => pickSize(Number(event.currentTarget.value))}>
      {#each WIRE_SIZES as item (item)}
        <option value={item}>{number(item, lang)} mm²</option>
      {/each}
    </select>
  </label>
</div>

<style>
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.9rem;
    padding: 0.5rem 0.6rem;
    background: var(--plate);
    border-bottom: 1.5px solid var(--edge);
  }
  .set {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    border: 0;
  }
  button,
  select {
    min-height: 2.5rem;
    min-width: 2.5rem;
    padding: 0.25rem 0.5rem;
    border: 1.5px solid var(--edge);
    border-radius: 4px;
    background: var(--plate);
    color: var(--ink);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  button:hover:not(:disabled) {
    background: var(--plate-low);
    border-color: var(--ink);
  }
  button:disabled {
    border-color: var(--line);
    color: var(--line);
    cursor: default;
  }
  .pair {
    gap: 0;
  }
  .pair button {
    padding-inline: 0.8rem;
    font-weight: 600;
    font-stretch: 92%;
  }
  .pair button:first-child {
    border-radius: 4px 0 0 4px;
  }
  .pair button:last-child {
    border-radius: 0 4px 4px 0;
    margin-left: -1.5px;
  }
  .pair button[aria-pressed='true'] {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--wall);
  }
  .colours {
    gap: 0;
  }
  .colours label {
    position: relative;
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.5rem;
    cursor: pointer;
  }
  .colours input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .swatch {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    border: 1.5px solid var(--wire-edge);
    border-radius: 50%;
    font-size: 0.8rem;
    font-weight: 700;
  }
  input:checked + .swatch {
    outline: 3px solid var(--ink);
    outline-offset: 2px;
    width: 1.25rem;
    height: 1.25rem;
  }
  input:focus-visible + .swatch {
    outline: 3px solid var(--neutral);
    outline-offset: 3px;
  }
  input:disabled + .swatch {
    opacity: 0.35;
  }
  .brown {
    background: #7a4524;
  }
  .black {
    background: #1d2326;
  }
  .grey {
    background: #8d979b;
  }
  .blue {
    background: #1766b8;
  }
  .red {
    background: #c4291c;
  }
  .gy {
    background: repeating-linear-gradient(135deg, #2f8a3a 0 5px, #ffd92e 5px 10px);
  }
  @media (max-width: 63.99rem) {
    .bar {
      gap: 0.35rem 0.5rem;
    }
    .size select {
      padding-inline: 0.25rem;
    }
    .pair button {
      padding-inline: 0.5rem;
      font-stretch: 84%;
    }
  }
  @media (max-width: 44.99rem) {
    .bar {
      gap: 0.35rem 0.45rem;
      padding: 0.45rem;
    }
    button,
    select {
      min-width: 2.3rem;
      padding-inline: 0.3rem;
    }
    .pair button {
      padding-inline: 0.45rem;
      font-size: 0.92rem;
      font-stretch: 78%;
    }
    .set {
      gap: 0.2rem;
    }
    .pair,
    .colours {
      gap: 0;
    }
  }
</style>
