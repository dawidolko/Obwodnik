<!--
  What is selected: the part with its state, settings and actions, or the wire
  with its ends. Colour and size of a wire are set in the toolbar above.
-->
<script lang="ts">
  import {
    actionsOf,
    actionText,
    ampsText,
    type BenchTexts,
    LOADS,
    number,
    partName,
    put,
    refText,
    stateText,
  } from '../../lib/describe.ts';
  import type { Lang } from '../../lib/site.ts';
  import { CATALOG, param } from '../../lib/sim/index.ts';
  import type { BenchModel } from './model.svelte.ts';

  let { model, t, lang }: { model: BenchModel; t: BenchTexts; lang: Lang } = $props();

  const part = $derived(
    model.selected?.kind === 'part'
      ? model.circuit.parts.find((item) => item.id === model.selected!.id)
      : undefined,
  );
  const wire = $derived(
    model.selected?.kind === 'wire'
      ? model.circuit.wires.find((item) => item.id === model.selected!.id)
      : undefined,
  );
  const flow = $derived(wire && model.result.solution.wires[wire.id]);
  const reading = $derived(part && model.result.solution.readings[part.id]);

  /* In a task the ratings are part of the exercise; levels and faults stay free. */
  const FREE_IN_TASK = new Set(['level', 'fault', 'device', 'hold', 'time']);

  const shown = (key: string, value: string | number, unit?: string): string => {
    const words = (t.values as Record<string, Record<string, string>>)[key]?.[String(value)];
    if (words) return words;
    const text = typeof value === 'number' ? number(value, lang, 2) : value;
    return unit ? `${text} ${unit}` : text;
  };
</script>

{#if part}
  <div class="box">
    <p class="head">
      <b>{part.id}</b>
      {partName(part, t)}{#if stateText(part, model.result, t)}<span class="state">
          {stateText(part, model.result, t)}
        </span>{/if}
    </p>
    <p class="does">{t.parts[part.type].does}</p>
    {#if reading && LOADS.has(part.type) && reading.current > 0}
      <p class="reading">
        {put(t.bench.reading, {
          volts: number(reading.voltage, lang),
          amps: ampsText(reading.current, lang),
          watts: number(reading.power, lang, reading.power < 10 ? 2 : 0),
        })}
      </p>
    {/if}
    <div class="row">
      {#each Object.entries(CATALOG[part.type].params) as [key, spec] (key)}
        {#if !model.locked || FREE_IN_TASK.has(key)}
          <label class="field">
            <span>{t.params[key as keyof BenchTexts['params']]}</span>
            <select
              value={String(param(part, key))}
              onchange={(event) => {
                const chosen = event.currentTarget.value;
                model.setParam(
                  part.id,
                  key,
                  spec.options.find((option) => String(option) === chosen) ?? spec.default,
                );
              }}
            >
              {#each spec.options as option (option)}
                <option value={String(option)}>{shown(key, option, spec.unit)}</option>
              {/each}
            </select>
          </label>
        {/if}
      {/each}
      {#each actionsOf(part, model.result) as name (name)}
        <button type="button" class="btn" onclick={() => model.perform(name, part.id)}>
          {actionText(name, part, model.result, t)}
        </button>
      {/each}
      {#if !model.locked}
        <button
          type="button"
          class="btn"
          onclick={() => model.remove({ kind: 'part', id: part.id })}
        >
          {t.bench.remove}
        </button>
      {/if}
    </div>
    {#if CATALOG[part.type].terminals.length > 0}
      <details class="ends">
        <summary>{t.bench.endsOf}</summary>
        <dl>
          {#each CATALOG[part.type].terminals as terminal (terminal.id)}
            {@const [name, connects] = t.ends[part.type][terminal.id]!}
            <div>
              <dt><b>{terminal.mark}</b> {name}</dt>
              <dd>{connects}</dd>
            </div>
          {/each}
        </dl>
      </details>
    {/if}
  </div>
{:else if wire}
  <div class="box">
    <p class="head">
      <b>{t.bench.wire}</b>
      {put(t.bench.wireBetween, {
        a: refText(model.circuit, wire.a),
        b: refText(model.circuit, wire.b),
      })}
    </p>
    <p class="does">
      {t.colours[wire.color]}, {number(wire.mm2, lang)} mm², {flow?.live
        ? t.bench.live
        : t.bench.dead}, {flow && flow.amps > 0
        ? put(t.bench.current, { amps: ampsText(flow.amps, lang) })
        : t.bench.noCurrent}
    </p>
    <div class="row">
      <button type="button" class="btn" onclick={() => model.remove({ kind: 'wire', id: wire.id })}>
        {t.bench.remove}
      </button>
    </div>
  </div>
{/if}

<style>
  .box {
    padding: 0.7rem 0.9rem 0.9rem;
    background: var(--plate);
    border-bottom: 1px solid var(--line);
  }
  @media (min-width: 64rem) {
    .box {
      border-top: 1px solid var(--line);
      border-bottom: 0;
    }
  }
  .head b {
    margin-right: 0.35rem;
    font-stretch: 90%;
  }
  .state {
    margin-left: 0.6rem;
    padding: 0.05rem 0.5rem;
    border: 1.5px solid var(--edge);
    border-radius: 6px;
    font-size: 0.92rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .does {
    color: var(--ink-soft);
    font-size: 0.93rem;
    max-width: 70ch;
  }
  .reading {
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.6rem;
    margin-top: 0.6rem;
  }
  .row:empty {
    display: none;
  }
  .ends {
    margin-top: 0.7rem;
  }
  summary {
    width: fit-content;
    min-height: 1.9rem;
    font-weight: 640;
    cursor: pointer;
  }
  dl > div {
    padding: 0.4rem 0;
    border-top: 1px solid var(--line);
    line-height: 1.4;
  }
  dt {
    font-weight: 640;
  }
  dt b {
    display: inline-block;
    min-width: 1.7rem;
    margin-right: 0.35rem;
    padding: 0.05rem 0.3rem;
    border-radius: 5px;
    background: var(--main);
    color: var(--on-main);
    text-align: center;
  }
  dd {
    margin: 0.15rem 0 0;
    color: var(--ink-soft);
    font-size: 0.93rem;
  }
  .field span {
    display: block;
    font-size: 0.92rem;
    color: var(--ink-soft);
  }
  select {
    min-height: 2.75rem;
    max-width: 100%;
    padding: 0.3rem 0.5rem;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius-low);
    background: var(--plate);
  }
</style>
