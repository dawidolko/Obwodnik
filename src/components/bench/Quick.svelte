<!--
  What one does most often to the chosen part, in the line under the board:
  work its lever, read about it, take it away. It never covers the circuit.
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

{#if part}
  <div class="quick" role="group" aria-label="{t.bench.quick}: {part.id}">
    <b aria-hidden="true">{part.id}</b>
    {#if name}
      <button type="button" onclick={() => model.perform(name, part.id)}>
        <Icon name="toggle" />{actionText(name, part, model.result, t)}
      </button>
    {/if}
    <a href="{atlasUrl}{partPath(part.type).slice('symbols/'.length)}/" title={t.bench.aboutPart}>
      <Icon name="book" /><span class="hidden-text">
        {t.bench.aboutPart}: {partName(part, t)}
      </span>
    </a>
    {#if !model.locked}
      <button
        type="button"
        title={t.bench.remove}
        onclick={() => model.remove({ kind: 'part', id: part.id })}
      >
        <Icon name="bin" /><span class="hidden-text">{t.bench.remove}</span>
      </button>
    {/if}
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
  button,
  a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-width: 2.75rem;
    min-height: 2.75rem;
    padding: 0 0.7rem;
    border: 0;
    border-radius: 7px;
    background: none;
    color: inherit;
    font-size: 0.95rem;
    font-weight: 620;
    cursor: pointer;
  }
  button:hover,
  a:hover {
    background: var(--band-high);
  }
  :is(button, a):focus-visible {
    outline-offset: -3px;
  }
  /* On a narrow screen the inspector right below has the same buttons. */
  @media (max-width: 63.99rem) {
    .quick {
      display: none;
    }
  }
</style>
