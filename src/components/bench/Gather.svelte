<!--
  The phone's switch for choosing several parts, in the line under the board.
  A computer has the same switch in the toolbar and the Shift key.
-->
<script lang="ts">
  import type { BenchTexts } from '../../lib/describe.ts';
  import type { BenchModel } from './model.svelte.ts';

  let { model, t }: { model: BenchModel; t: BenchTexts } = $props();
</script>

<button
  type="button"
  class="btn gather"
  aria-pressed={model.gathering}
  onclick={() => model.setGathering(!model.gathering)}
>
  {t.bench.several}
</button>

<style>
  .gather {
    flex: none;
    margin-left: auto;
    padding-inline: 0.7rem;
    font-size: 0.93rem;
  }
  .gather[aria-pressed='true'] {
    --key-face: var(--ink);
    border-color: var(--ink);
    color: var(--wall);
  }
  @media (min-width: 64rem), print {
    .gather {
      display: none;
    }
  }
</style>
