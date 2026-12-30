<!--
  The phone's bar at the thumb: history, delete and the view of the board,
  stuck to the bottom of the screen while the bench is on it.
  show: The dock can be used from far down the parts list, so it brings the board back first.
  scroll-padding: Whatever takes the focus is scrolled clear of the bar, never half under it.
-->
<script lang="ts">
  import type { BenchTexts } from '../../lib/describe.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  interface Props {
    model: BenchModel;
    t: BenchTexts;
    zoom: (factor: number) => void;
    fit: () => void;
  }
  let { model, t, zoom, fit }: Props = $props();

  let bar: HTMLDivElement;
  function show() {
    const stage = bar.parentElement?.querySelector('.stage');
    if (!stage) return;
    const { top, bottom, height } = stage.getBoundingClientRect();
    if (Math.min(bottom, bar.getBoundingClientRect().top) - Math.max(top, 0) < height / 2)
      stage.scrollIntoView({ block: 'start' });
  }
</script>

<div bind:this={bar} class="dock band" role="group" aria-label={t.bench.dock} onclickcapture={show}>
  <button
    type="button"
    class="btn btn-icon"
    aria-label={t.bench.undo}
    onclick={() => model.undo()}
    disabled={model.past.length === 0}
  >
    <Icon name="undo" />
  </button>
  <button
    type="button"
    class="btn btn-icon"
    aria-label={t.bench.redo}
    onclick={() => model.redo()}
    disabled={model.future.length === 0}
  >
    <Icon name="redo" />
  </button>
  <button
    type="button"
    class="btn btn-icon delete"
    aria-label={t.bench.remove}
    onclick={() => model.removeChosen()}
    disabled={!model.removable}
  >
    <Icon name="bin" />
  </button>
  <span class="gap" aria-hidden="true"></span>
  <button
    type="button"
    class="btn btn-icon"
    aria-label={t.bench.zoomOut}
    onclick={() => zoom(1 / 1.25)}
  >
    <Icon name="minus" />
  </button>
  <button type="button" class="btn btn-icon" aria-label={t.bench.fit} onclick={fit}>
    <Icon name="fit" />
  </button>
  <button type="button" class="btn btn-icon" aria-label={t.bench.zoomIn} onclick={() => zoom(1.25)}>
    <Icon name="plus" />
  </button>
</div>

<style>
  @media (max-width: 63.99rem) {
    :global(html:has(.dock)) {
      scroll-padding-bottom: 5.5rem;
    }
  }
  .dock {
    position: sticky;
    z-index: 20;
    bottom: 0;
    order: 9;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.55rem 0.5rem calc(0.7rem + env(safe-area-inset-bottom));
    border-top: 2px solid var(--main);
  }
  .gap {
    flex: 1;
  }
  .btn {
    padding: 0;
  }
  .delete:not(:disabled) {
    border-color: var(--on-band);
    color: var(--on-band);
  }
  @media (max-width: 22rem) {
    .dock {
      gap: 0.15rem;
      padding-inline: 0.35rem;
    }
  }
  @media (min-width: 64rem), print {
    .dock {
      display: none;
    }
  }
</style>
