<!--
  What one does most often to the chosen part, in the line under the board:
  work its lever, turn it, read about it, take it away. With several parts
  chosen, what can be done to all of them. It never covers the circuit.
-->
<script lang="ts">
  import { actionsOf, actionText, type BenchTexts, partName } from '../../lib/describe.ts';
  import { partPath } from '../../lib/site.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  interface Props {
    model: BenchModel;
    t: BenchTexts;
    atlasUrl: string;
  }
  let { model, t, atlasUrl }: Props = $props();

  const part = $derived(
    model.selected?.kind === 'part' && model.picked === null
      ? model.circuit.parts.find((item) => item.id === model.selected!.id)
      : undefined,
  );
  const name = $derived(part ? actionsOf(part, model.result)[0] : undefined);
</script>

{#snippet arrange()}
  <button
    type="button"
    class="btn btn-dark btn-quiet"
    title="{t.bench.turn} (R)"
    onclick={() => model.turn()}
  >
    <Icon name="turn" /><span class="hidden-text">{t.bench.turn}</span>
  </button>
  <button
    type="button"
    class="btn btn-dark btn-quiet"
    title="{t.bench.mirror} (M)"
    onclick={() => model.mirror()}
  >
    <Icon name="mirror" /><span class="hidden-text">{t.bench.mirror}</span>
  </button>
{/snippet}

{#snippet bin()}
  {#if !model.locked}
    <button
      type="button"
      class="btn btn-dark btn-quiet"
      title={t.bench.remove}
      onclick={() => model.removeChosen()}
    >
      <Icon name="bin" /><span class="hidden-text">{t.bench.remove}</span>
    </button>
  {/if}
{/snippet}

{#if model.several.length > 0}
  <div class="quick" role="group" aria-label="{t.bench.quick}: {model.several.join(', ')}">
    <b aria-hidden="true">{model.several.length}</b>
    {@render arrange()}
    {@render bin()}
  </div>
{:else if part}
  <div class="quick" role="group" aria-label="{t.bench.quick}: {part.id}">
    <b aria-hidden="true">{part.id}</b>
    {#if name}
      <button
        type="button"
        class="btn btn-dark btn-quiet"
        onclick={() => model.perform(name, part.id)}
      >
        <Icon name="toggle" />{actionText(name, part, model.result, t)}
      </button>
    {/if}
    <a
      class="btn btn-dark btn-quiet"
      href="{atlasUrl}{partPath(part.type).slice('symbols/'.length)}/"
      title={t.bench.aboutPart}
    >
      <Icon name="book" /><span class="hidden-text">
        {t.bench.aboutPart}: {partName(part, t)}
      </span>
    </a>
    {@render arrange()}
    {@render bin()}
  </div>
{/if}

<style>
  .quick {
    --focus: #ffd23f;
    display: flex;
    align-items: center;
    flex: none;
    margin-left: auto;
    padding: 0.15rem;
    border-radius: var(--radius-low);
    background: var(--band);
    color: var(--on-band);
  }
  b {
    padding-inline: 0.7rem 0.3rem;
  }
  .btn {
    padding-inline: 0.75rem;
  }
  :is(button, a):focus-visible {
    outline-offset: -3px;
  }
  @media (max-width: 63.99rem) {
    .quick {
      display: none;
    }
  }
</style>
