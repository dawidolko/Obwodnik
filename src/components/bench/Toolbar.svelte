<!--
  The controls above the board: history, view, colour and size of the next
  wire, zoom, and the switch for choosing several parts, which a phone has
  under the board. When a wire is selected, colour and size change that wire.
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

<div class="bar band" role="group" aria-label={t.bench.toolbar}>
  <div class="set history">
    <button
      type="button"
      class="btn btn-icon"
      title={t.bench.undo}
      onclick={() => model.undo()}
      disabled={model.past.length === 0}
    >
      <Icon name="undo" /><span class="hidden-text">{t.bench.undo}</span>
    </button>
    <button
      type="button"
      class="btn btn-icon"
      title={t.bench.redo}
      onclick={() => model.redo()}
      disabled={model.future.length === 0}
    >
      <Icon name="redo" /><span class="hidden-text">{t.bench.redo}</span>
    </button>
    <button
      type="button"
      class="btn btn-icon several"
      title={t.bench.several}
      aria-pressed={model.gathering}
      onclick={() => model.setGathering(!model.gathering)}
    >
      <Icon name="several" /><span class="hidden-text">{t.bench.several}</span>
    </button>
  </div>
  <div class="seg" role="group" aria-label={t.bench.view}>
    <button
      type="button"
      class="btn"
      aria-pressed={model.view === 'picture'}
      onclick={() => (model.view = 'picture')}
    >
      {t.bench.picture}
    </button>
    <button
      type="button"
      class="btn"
      aria-pressed={model.view === 'schematic'}
      onclick={() => (model.view = 'schematic')}
    >
      {t.bench.schematic}
    </button>
  </div>
  <div class="set zooms">
    <button
      type="button"
      class="btn btn-icon"
      title={t.bench.zoomOut}
      onclick={() => zoom(1 / 1.25)}
    >
      <Icon name="minus" /><span class="hidden-text">{t.bench.zoomOut}</span>
    </button>
    <button type="button" class="btn btn-icon" title={t.bench.zoomIn} onclick={() => zoom(1.25)}>
      <Icon name="plus" /><span class="hidden-text">{t.bench.zoomIn}</span>
    </button>
    <button type="button" class="btn btn-icon" title={t.bench.fit} onclick={fit}>
      <Icon name="fit" /><span class="hidden-text">{t.bench.fit}</span>
    </button>
  </div>
  <fieldset class="set colours">
    <legend class="hidden-text">{t.bench.wireColour}</legend>
    <span class="word" aria-hidden="true">{t.bench.wireLabel}</span>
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
    gap: 0.5rem 1.1rem;
    padding: 0.6rem 0.7rem 0.7rem;
    border-bottom: 2px solid var(--main);
  }
  .seg {
    border-color: var(--band-edge);
    background: #050607;
  }
  .seg > .btn[aria-pressed='true'] {
    --key-face: var(--main);
    border-color: var(--main);
    box-shadow: none;
    color: var(--on-main);
  }
  select {
    --chevron: url('/icons/chevron-light.svg');
    border-color: var(--band-edge);
    background-color: var(--band-high);
    color: var(--on-band);
  }
  .several[aria-pressed='true'] {
    --key-face: var(--main);
    border-color: var(--main);
    color: var(--on-main);
  }
  .set {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .colours {
    gap: 0;
  }
  .word {
    margin-right: 0.3rem;
    font-weight: 620;
  }
  .colours label {
    position: relative;
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: var(--control);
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
    border: 1.5px solid var(--on-band-soft);
    border-radius: 50%;
    font-size: 0.8rem;
    font-weight: 700;
  }
  input:checked + .swatch {
    outline: 3px solid var(--on-band);
    outline-offset: 2px;
    width: 1.25rem;
    height: 1.25rem;
  }
  input:focus-visible + .swatch {
    outline: 3px solid var(--focus);
    outline-offset: 5px;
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
    .word,
    .history,
    .zooms {
      display: none;
    }
    .bar {
      gap: 0.6rem;
      justify-content: space-between;
    }
    .colours {
      order: 2;
      flex: 1 1 100%;
      justify-content: space-between;
    }
  }
  @media (min-width: 34rem) and (max-width: 63.99rem) {
    .colours {
      order: 0;
      flex: 0 1 auto;
      gap: 0.25rem;
    }
  }
  @media (min-width: 64rem) and (max-width: 77.99rem) {
    .bar {
      column-gap: 0.5rem;
    }
    .seg .btn {
      padding-inline: 0.8rem;
    }
  }
  @media (pointer: coarse) {
    .colours label {
      width: 2.75rem;
    }
  }
  @media (max-width: 24rem) {
    .colours label {
      width: 2.45rem;
    }
  }
</style>
