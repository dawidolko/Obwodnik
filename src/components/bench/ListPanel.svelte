<!--
  The circuit as text: every part with its state and controls, every wire with
  its ends, and a form that adds a wire without touching the drawing. While
  several parts are being chosen, a part in the list joins them or leaves.
-->
<script lang="ts">
  import {
    actionsOf,
    actionText,
    ampsText,
    type BenchTexts,
    number,
    partName,
    put,
    refText,
    stateText,
    terminalRefs,
  } from '../../lib/describe.ts';
  import type { Lang } from '../../lib/site.ts';
  import { splitRef } from '../../lib/sim/index.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  let { model, t, lang }: { model: BenchModel; t: BenchTexts; lang: Lang } = $props();

  let from = $state('');
  let to = $state('');
  const refs = $derived(terminalRefs(model.circuit));
  const groups = $derived(
    model.circuit.parts
      .map((part) => ({ part, refs: refs.filter((ref) => splitRef(ref)[0] === part.id) }))
      .filter((group) => group.refs.length > 0),
  );

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (refs.includes(from) && refs.includes(to) && model.join(from, to)) {
      from = '';
      to = '';
    }
  }
</script>

{#snippet choices()}
  <option value="">{t.bench.choose}</option>
  {#each groups as group (group.part.id)}
    <optgroup label="{group.part.id} {partName(group.part, t)}">
      {#each group.refs as ref (ref)}
        <option value={ref}>{refText(model.circuit, ref)}</option>
      {/each}
    </optgroup>
  {/each}
{/snippet}

<form onsubmit={submit}>
  <h3>{t.bench.newConnection}</h3>
  <div class="ends">
    <label><span>{t.bench.from}</span><select bind:value={from}>{@render choices()}</select></label>
    <label><span>{t.bench.to}</span><select bind:value={to}>{@render choices()}</select></label>
    <button type="submit" class="btn btn-main" disabled={!from || !to}>{t.bench.connect}</button>
  </div>
</form>

<h3>{t.bench.connections}</h3>
<p class="soft small">{t.bench.connectionsNote}</p>
{#if model.circuit.wires.length === 0}
  <p>{t.bench.noConnections}</p>
{:else}
  <ul>
    {#each model.circuit.wires as wire (wire.id)}
      {@const flow = model.result.solution.wires[wire.id]}
      {@const a = refText(model.circuit, wire.a)}
      {@const b = refText(model.circuit, wire.b)}
      <li class={{ chosen: model.selected?.id === wire.id }}>
        <button
          type="button"
          class="line"
          onclick={() => (model.selected = { kind: 'wire', id: wire.id })}
        >
          <b>{a} – {b}</b>
          <span class="soft">
            {t.colours[wire.color]}, {number(wire.mm2, lang)} mm²{wire.m ? `, ${wire.m} m` : ''}, {flow?.live
              ? t.bench.live
              : t.bench.dead}{flow && flow.amps > 0
              ? `, ${put(t.bench.current, { amps: ampsText(flow.amps, lang) })}`
              : ''}
          </span>
        </button>
        <button
          type="button"
          class="cut"
          onclick={() => model.remove({ kind: 'wire', id: wire.id })}
        >
          <Icon name="close" />
          <span class="hidden-text">{put(t.bench.removeWire, { a, b })}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<h3>{t.bench.partsList}</h3>
<ul>
  {#each model.reading as part (part.id)}
    <li class={{ chosen: model.chosen.includes(part.id) }}>
      <button
        type="button"
        class="line"
        aria-pressed={model.gathering ? model.chosen.includes(part.id) : undefined}
        onclick={() =>
          model.gathering
            ? model.toggle(part.id)
            : (model.selected = { kind: 'part', id: part.id })}
      >
        <b>{part.id} {partName(part, t)}</b>
        <span class="soft">{stateText(part, model.result, t)}</span>
      </button>
      {#each actionsOf(part, model.result).filter((name) => name !== 'touch') as name (name)}
        <button type="button" class="btn do" onclick={() => model.perform(name, part.id)}>
          {actionText(name, part, model.result, t)}<span class="hidden-text">, {part.id}</span>
        </button>
      {/each}
    </li>
  {/each}
</ul>

<style>
  h3 {
    margin: 1.4rem 0 0.3rem;
    font-size: 1.05rem;
  }
  form h3 {
    margin-top: 0;
  }
  .ends {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
  }
  .ends .btn {
    grid-column: 1 / -1;
  }
  label span {
    display: block;
    font-size: 0.86rem;
    color: var(--ink-soft);
  }
  select {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.3rem 0.5rem;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius-low);
    background-color: var(--plate);
  }
  ul {
    list-style: none;
    padding: 0;
    margin-top: 0.4rem;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    border-bottom: 1px solid var(--line);
  }
  .line {
    flex: 1 1 11rem;
    min-height: 2.9rem;
    padding: 0.35rem 0.4rem;
    border: 0;
    background: none;
    text-align: left;
    cursor: pointer;
    line-height: 1.35;
  }
  .line .soft {
    display: block;
    font-size: 0.88rem;
  }
  .line:hover b {
    text-decoration: underline;
  }
  .chosen {
    box-shadow: inset 4px 0 0 var(--neutral);
  }
  .cut {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .cut:hover {
    color: var(--danger);
  }
  .do {
    font-size: 0.88rem;
    min-height: 2.4rem;
    padding: 0.2rem 0.7rem;
  }
</style>
