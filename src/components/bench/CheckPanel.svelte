<!--
  What the simulation has to say: findings with the reason and the way out,
  and a short table of the loads.
-->
<script lang="ts">
  import {
    ampsText,
    type BenchTexts,
    diagText,
    LOADS,
    number,
    partName,
    put,
  } from '../../lib/describe.ts';
  import type { Lang } from '../../lib/site.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  let { model, t, lang }: { model: BenchModel; t: BenchTexts; lang: Lang } = $props();

  const loads = $derived(model.circuit.parts.filter((part) => LOADS.has(part.type)));
</script>

{#if model.circuit.wires.length === 0}
  <p class="soft">{t.bench.waitingForWires}</p>
{:else}
  {#if model.findings.length === 0}
    <p class="fine"><Icon name="ok" /> {t.bench.nothing}</p>
  {/if}
  <ul class="findings">
    {#each model.findings as item (item.code + item.parts.join())}
      {@const words = diagText(item, t, lang)}
      <li class={item.severity}>
        <p class="grade"><Icon name={item.severity} /> {t.severity[item.severity]}</p>
        <h3>{words.title}</h3>
        <p>{words.why}</p>
        <p class="fix">{words.fix}</p>
      </li>
    {/each}
  </ul>
  {#if loads.length > 0}
    <h3 class="loads">{t.bench.worksList}</h3>
    <ul class="table">
      {#each loads as part (part.id)}
        {@const reading = model.result.solution.readings[part.id]!}
        <li>
          <span><b>{part.id}</b> {partName(part, t)}</span>
          <span class="soft">
            {reading.works
              ? put(t.bench.reading, {
                  volts: number(reading.voltage, lang),
                  amps: ampsText(reading.current, lang),
                  watts: number(reading.power, lang, reading.power < 10 ? 2 : 0),
                })
              : t.bench.off}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
{/if}

<style>
  .fine {
    display: flex;
    gap: 0.5rem;
    padding: 0.8rem 0.95rem;
    border-radius: var(--radius-low);
    background: var(--good-tint);
    color: var(--good);
    font-weight: 600;
  }
  .findings,
  .table {
    list-style: none;
    padding: 0;
  }
  .findings {
    display: grid;
    gap: 0.7rem;
  }
  .findings li {
    padding: 0.8rem 0.95rem 0.95rem;
    border-radius: var(--radius-low);
    background: var(--tint);
  }
  .findings .danger {
    background: var(--danger-tint);
  }
  .findings .warning {
    background: var(--live-tint);
  }
  .grade {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.94rem;
    font-weight: 650;
  }
  .danger .grade {
    color: var(--danger);
  }
  .warning .grade {
    color: var(--live-ink);
  }
  .info .grade {
    color: var(--neutral);
  }
  h3 {
    margin: 0.15rem 0 0.3rem;
    font-size: 1.05rem;
  }
  .findings p {
    font-size: 0.95rem;
    line-height: 1.5;
  }
  .fix {
    margin-top: 0.4rem;
    font-weight: 620;
  }
  .loads {
    margin-top: 1.1rem;
  }
  .table li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.1rem 1rem;
    padding: 0.45rem 0;
    border-bottom: 1px solid var(--line);
    font-size: 0.93rem;
  }
</style>
