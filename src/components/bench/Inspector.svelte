<!--
  What is selected: the part with its state, settings and actions, several
  parts to move together, or the wire with its ends and hand-set corners.
  Colour and size of a wire are set in the toolbar above.
  FREE_IN_TASK: In a task the ratings are part of the exercise; levels, faults and motor plates stay free.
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
  import { LIMITS } from '../../lib/edit.ts';
  import { CATALOG, metresOf, param, specOf, WIRE_LENGTHS } from '../../lib/sim/index.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';
  import Steps from './Steps.svelte';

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

  const corners = $derived(wire?.via ?? []);

  const FREE_IN_TASK = new Set(['level', 'fault', 'device', 'hold', 'time', 'links']);

  const shown = (key: string, value: string | number, unit?: string): string => {
    const words = (t.values as Record<string, Record<string, string>>)[key]?.[String(value)];
    if (words) return words;
    const text = typeof value === 'number' ? number(value, lang, 2) : value;
    return unit ? `${text} ${unit}` : text;
  };
</script>

{#snippet arrange()}
  <button type="button" class="btn" title="{t.bench.turn} (R)" onclick={() => model.turn()}>
    <Icon name="turn" />{t.bench.turn}
  </button>
  <button type="button" class="btn" title="{t.bench.mirror} (M)" onclick={() => model.mirror()}>
    <Icon name="mirror" />{t.bench.mirror}
  </button>
  <Steps {t} move={(dx, dy) => model.push(model.chosen, dx, dy)} />
{/snippet}

{#if model.several.length > 0}
  <div class="box">
    <p class="head"><b>{put(t.bench.severalNow, { n: model.several.length })}</b></p>
    <p class="does">{model.several.join(', ')}</p>
    <div class="row">
      {@render arrange()}
      {#if !model.locked}
        <button type="button" class="btn" onclick={() => model.removeChosen()}>
          {t.bench.remove}
        </button>
      {/if}
      <button type="button" class="btn" onclick={() => model.cancel()}>{t.bench.letGo}</button>
    </div>
  </div>
{:else if part}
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
        <button type="button" class="btn" onclick={() => model.removeChosen()}>
          {t.bench.remove}
        </button>
      {/if}
    </div>
    <div class="row">{@render arrange()}</div>
    {#if specOf(part).terminals.length > 0}
      <details class="ends">
        <summary>{t.bench.endsOf}</summary>
        <dl>
          {#each specOf(part).terminals as terminal (terminal.id)}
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
      {t.colours[wire.color]}, {number(wire.mm2, lang)} mm², {metresOf(wire)} m, {flow?.live
        ? t.bench.live
        : t.bench.dead}, {flow && flow.amps > 0
        ? put(t.bench.current, { amps: ampsText(flow.amps, lang) })
        : t.bench.noCurrent}
    </p>
    <div class="row">
      <label class="field">
        <span>{t.bench.wireLength}</span>
        <select
          value={String(metresOf(wire))}
          onchange={(event) => model.setWire(wire.id, { m: Number(event.currentTarget.value) })}
        >
          {#each WIRE_LENGTHS as item (item)}
            <option value={String(item)}>{item} m</option>
          {/each}
        </select>
      </label>
      <button
        type="button"
        class="btn"
        onclick={() => {
          model.corner = null;
          model.removeChosen();
        }}
      >
        {t.bench.remove}
      </button>
      <button
        type="button"
        class="btn"
        disabled={corners.length >= LIMITS.corners}
        onclick={() => model.addCorner(wire.id)}
      >
        {t.bench.cornerAdd}
      </button>
      {#if corners.length > 0}
        <button type="button" class="btn" onclick={() => model.straighten(wire.id)}>
          {t.bench.pathReset}
        </button>
      {/if}
    </div>
    {#if corners.length > 0}
      <div class="row" role="group" aria-label={t.bench.corners}>
        {#each corners as _, i (i)}
          <button
            type="button"
            class="btn pick"
            aria-pressed={model.corner === i}
            onclick={() => (model.corner = i)}
          >
            {put(t.bench.corner, { n: i + 1 })}
          </button>
        {/each}
      </div>
    {/if}
    {#if model.bent}
      <div class="row">
        <Steps {t} move={(dx, dy) => model.pushCorner(dx, dy)} />
        <button type="button" class="btn" onclick={() => model.removeCorner()}>
          {t.bench.cornerRemove}
        </button>
      </div>
    {/if}
    {#if corners.length === 0}<p class="does tip">{t.bench.cornerTip}</p>{/if}
  </div>
{/if}

<style>
  select {
    max-width: 100%;
  }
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
  }
  .state {
    margin-left: 0.6rem;
    padding: 0.05rem 0.5rem;
    border: 1.5px solid var(--edge);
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
  .pick[aria-pressed='true'] {
    --key-face: var(--ink);
    border-color: var(--ink);
    color: var(--wall);
  }
  .tip {
    margin-top: 0.6rem;
  }
  .ends {
    margin-top: 0.7rem;
  }
  summary {
    width: fit-content;
    min-height: var(--control);
    padding-block: 0.6rem;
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
</style>
