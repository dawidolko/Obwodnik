<!--
  Four arrows that move what is selected by one step, for a hand that cannot
  drag and has no keyboard.
-->
<script lang="ts">
  import type { BenchTexts } from '../../lib/describe.ts';
  import Icon from './Icon.svelte';

  let { t, move }: { t: BenchTexts; move: (dx: number, dy: number) => void } = $props();

  const ways = $derived([
    { icon: 'left', name: t.bench.moveLeft, dx: -1, dy: 0 },
    { icon: 'up', name: t.bench.moveUp, dx: 0, dy: -1 },
    { icon: 'down', name: t.bench.moveDown, dx: 0, dy: 1 },
    { icon: 'right', name: t.bench.moveRight, dx: 1, dy: 0 },
  ]);
</script>

<div class="steps" role="group" aria-label={t.bench.moveBy}>
  {#each ways as way (way.icon)}
    <button
      type="button"
      class="btn btn-icon"
      title={way.name}
      onclick={() => move(way.dx, way.dy)}
    >
      <Icon name={way.icon} /><span class="hidden-text">{way.name}</span>
    </button>
  {/each}
</div>

<style>
  .steps {
    display: flex;
    gap: 0.25rem;
  }
</style>
