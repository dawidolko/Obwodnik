<!--
  The first thing on the home page: a real circuit with one wire missing. It
  is the same board and the same simulation as the bench, without the panels.
  PLACES: Laid out across, so the circuit fills the sheet; a phone gets it upright.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { ampsText, type BenchTexts, diagText, put } from '../../lib/describe.ts';
  import { lessonById, solvedCircuit } from '../../lib/lessons.ts';
  import type { Lang } from '../../lib/site.ts';
  import type { Circuit } from '../../lib/sim/index.ts';
  import Board from './Board.svelte';
  import { BenchModel } from './model.svelte.ts';

  let { lang, t }: { lang: Lang; t: BenchTexts } = $props();

  const MISSING = ['S1.1', 'E1.L'];
  const PLACES: Record<string, [x: number, y: number]> = {
    X1: [40, 60],
    F1: [270, 40],
    S1: [400, 130],
    E1: [560, 40],
  };
  let wide = $state(true);
  function almost(): Circuit {
    const circuit = solvedCircuit(lessonById('lamp')!);
    return {
      ...circuit,
      parts: circuit.parts.map((part) => {
        const place = wide && PLACES[part.id];
        return place ? { ...part, x: place[0], y: place[1] } : part;
      }),
      wires: circuit.wires.filter((wire) => !(wire.a === MISSING[0] && wire.b === MISSING[1])),
    };
  }
  // svelte-ignore state_referenced_locally
  const model = new BenchModel(almost(), t, { locked: true });
  model.do({ kind: 'toggle', part: 'S1' });

  const count = almost().wires.length;
  const lamp = $derived(model.result.solution.readings.E1!);
  const extra = $derived(model.circuit.wires.length > count);
  const right = $derived(
    model.circuit.wires.some((wire) => MISSING.includes(wire.a) && MISSING.includes(wire.b)),
  );
  const mood = $derived(lamp.works ? 'on' : right ? 'ready' : extra ? 'wrong' : 'waiting');
  const message = $derived.by(() => {
    if (mood === 'on') return put(t.home.solved, { amps: ampsText(lamp.current, lang) });
    if (mood === 'ready') return t.home.connectedOff;
    const finding = model.findings.find((item) => item.severity !== 'info') ?? model.findings[0];
    if (mood === 'wrong' && finding)
      return put(t.home.wrong, { title: diagText(finding, t, lang).title });
    return model.picked ? model.said : t.home.waiting;
  });
  const hint = $derived(mood === 'waiting' ? MISSING[0]! : null);

  onMount(() => {
    if (!matchMedia('(max-width: 40rem)').matches) return;
    wide = false;
    again();
  });

  function again() {
    model.load(almost());
    model.do({ kind: 'toggle', part: 'S1' });
  }
</script>

<div class="hero-board {mood}">
  <div class="stage"><Board {model} {t} margin={14} {hint} describedBy="hero-lead" /></div>
  <p class="status" aria-live="polite">
    <span class="lamp" aria-hidden="true"></span>
    <span class="words">{message}</span>
    {#if mood !== 'waiting'}
      <button type="button" class="btn" onclick={again}>{t.home.again}</button>
    {/if}
  </p>
</div>

<style>
  .hero-board {
    display: flex;
    flex: 1;
    flex-direction: column;
    border: 1px solid var(--line);
    color: var(--ink);
    --focus: var(--ink);
    border-radius: var(--radius);
    overflow: hidden;
    background: var(--plate);
  }
  .stage {
    flex: 1 0 auto;
    height: clamp(21rem, 38vw, 27rem);
  }
  .status {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 4rem;
    padding: 0.6rem 0.9rem;
    border-top: 1px solid var(--line);
    font-weight: 600;
    line-height: 1.4;
  }
  .status .btn {
    border-color: var(--edge);
    color: var(--ink);
  }
  .status .btn:hover {
    background: var(--tint);
  }
  .words {
    flex: 1;
  }
  .lamp {
    flex: none;
    width: 1.1rem;
    height: 1.1rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
  }
  .on .lamp {
    background: var(--live);
  }
  .wrong .status {
    color: var(--danger);
  }
</style>
