<!--
  The whole bench: toolbar, board, inspector, and a side with tabs. The same
  component serves the free bench and the guided tasks; a task brings its own
  parts, locks them and adds a panel with the checklist. On a phone the tabs
  sit under the board and the parts become one more tab.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import { lessonById, runChecks, startCircuit } from '../../lib/lessons.ts';
  import { decodeCircuit } from '../../lib/share.ts';
  import type { Lang } from '../../lib/site.ts';
  import type { Circuit, PartType } from '../../lib/sim/index.ts';
  import {
    readBench,
    readDone,
    readWork,
    writeBench,
    writeDone,
    writeWork,
  } from '../../lib/storage.ts';
  import Board from './Board.svelte';
  import CheckPanel from './CheckPanel.svelte';
  import FilePanel from './FilePanel.svelte';
  import Inspector from './Inspector.svelte';
  import ListPanel from './ListPanel.svelte';
  import { BenchModel } from './model.svelte.ts';
  import Palette from './Palette.svelte';
  import TaskPanel, { type TaskTexts } from './TaskPanel.svelte';
  import Toolbar from './Toolbar.svelte';

  interface Props {
    lang: Lang;
    t: BenchTexts;
    benchUrl: string;
    lessonId?: string;
    task?: TaskTexts;
    examples?: { id: string; title: string }[];
  }
  let { lang, t, benchUrl, lessonId, task, examples = [] }: Props = $props();

  type Tab = 'task' | 'palette' | 'check' | 'list' | 'file';
  const blank: Circuit = { parts: [], wires: [] };
  /* The lesson and the texts belong to the page and never change on it. */
  // svelte-ignore state_referenced_locally
  const lesson = lessonId ? lessonById(lessonId) : undefined;
  // svelte-ignore state_referenced_locally
  const model = new BenchModel(lesson ? startCircuit(lesson) : blank, t, {
    locked: Boolean(lesson),
    mm2: lesson?.mm2 ?? 1.5,
  });
  const tabs: { id: Tab; name: string }[] = [
    // svelte-ignore state_referenced_locally
    lesson ? { id: 'task', name: t.bench.tabTask } : { id: 'palette', name: t.bench.tabPalette },
    // svelte-ignore state_referenced_locally
    { id: 'check', name: t.bench.tabCheck },
    // svelte-ignore state_referenced_locally
    { id: 'list', name: t.bench.tabList },
    // svelte-ignore state_referenced_locally
    { id: 'file', name: t.bench.tabFile },
  ];
  let tab = $state<Tab>(lesson ? 'task' : 'palette');
  let ready = $state(false);
  let helped = $state(false);
  /* On a wide screen the parts have a column of their own, so their tab is not shown. */
  let wide = $state(true);
  let board = $state<Board>();

  /* The checks look at wiring and settings only, so moving a part costs nothing. */
  const wiring = $derived(
    JSON.stringify([
      model.circuit.wires,
      model.circuit.parts.map((part) => [part.id, part.params]),
    ]),
  );
  const passed = $derived.by(() => {
    void wiring;
    return lesson ? runChecks(lesson, model.circuit) : [];
  });
  const worst = $derived(model.findings[0]?.severity);

  $effect(() => {
    if (!ready || !lesson || helped || !passed.every(Boolean)) return;
    const done = readDone();
    if (!done.includes(lesson.id)) writeDone([...done, lesson.id]);
  });

  $effect(() => {
    const circuit = model.circuit;
    if (!ready) return;
    const later = setTimeout(() => {
      if (lesson) writeWork(lesson.id, circuit);
      else writeBench(circuit);
    }, 300);
    return () => clearTimeout(later);
  });

  /* Work kept from last time counts only if the task still has the same parts. */
  function kept(): Circuit | null {
    if (!lesson) return readBench();
    const old = readWork(lesson.id);
    const same = old && old.parts.map((x) => x.id).join() === lesson.parts.map((x) => x.id).join();
    return same ? old : null;
  }

  async function openLink() {
    const code = /^#c=(.+)$/.exec(location.hash)?.[1];
    if (!code || lesson) return false;
    const circuit = await decodeCircuit(code);
    history.replaceState(null, '', location.pathname + location.search);
    model.say(circuit ? t.bench.loaded : t.bench.badLink);
    if (circuit) model.load(circuit);
    return circuit !== null;
  }

  onMount(() => {
    const query = window.matchMedia('(min-width: 64rem)');
    const measure = () => (wide = query.matches);
    measure();
    query.addEventListener('change', measure);
    void openLink().then((opened) => {
      const old = opened ? null : kept();
      if (old && (old.parts.length > 0 || lesson)) model.load(old);
      ready = true;
    });
    const onHash = () => void openLink();
    window.addEventListener('hashchange', onHash);
    return () => {
      query.removeEventListener('change', measure);
      window.removeEventListener('hashchange', onHash);
      model.stop();
    };
  });

  function add(type: PartType) {
    model.add(type, board?.centre() ?? { x: 0, y: 0 });
    if (model.circuit.parts.length === 1) board?.fit();
  }
  function drop(type: PartType, clientX: number, clientY: number) {
    const at = board?.pointAt(clientX, clientY);
    if (at) model.add(type, { x: at[0] - 40, y: at[1] - 60 }, true);
  }
  function onTabKey(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const shown = [
      ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role=tab]'),
    ].filter((item) => item.offsetParent !== null);
    const at = shown.findIndex((item) => item === document.activeElement);
    const next = shown[(at + step + shown.length) % shown.length];
    next?.focus();
    next?.click();
  }
</script>

<div class={['bench', { free: !lesson }]} data-ready={ready ? 'yes' : 'no'} data-tab={tab}>
  {#if !lesson}
    <div class="palette" role="group" aria-label={t.bench.palette}>
      <Palette {t} {add} {drop} />
    </div>
  {/if}

  <div class="desk">
    <Toolbar {model} {t} {lang} zoom={(factor) => board?.zoom(factor)} fit={() => board?.fit()} />
    <div class="stage">
      <Board bind:this={board} {model} {t} />
      {#if model.circuit.parts.length === 0}
        <p class="empty">{t.bench.empty}</p>
      {/if}
    </div>
    <p class="said" aria-live="polite">{model.said}</p>
  </div>

  <div class="side">
    <div class="chosen"><Inspector {model} {t} {lang} /></div>
    <div class="tabs" role="tablist" aria-label={t.bench.tabs} tabindex="-1" onkeydown={onTabKey}>
      {#each tabs as item (item.id)}
        {@const on = tab === item.id || (wide && tab === 'palette' && item.id === 'check')}
        <button
          type="button"
          role="tab"
          id="tab-{item.id}"
          class="tab-{item.id}"
          aria-selected={on}
          aria-controls="bench-panel"
          tabindex={on ? 0 : -1}
          onclick={() => (tab = item.id)}
        >
          {item.name}
          {#if item.id === 'check' && worst && worst !== 'info'}
            <span class="flag {worst}">!<span class="hidden-text">{t.severity[worst]}</span></span>
          {/if}
          {#if item.id === 'task' && lesson}
            <span class="count">
              {put('{a}/{b}', { a: passed.filter(Boolean).length, b: passed.length })}
            </span>
          {/if}
        </button>
      {/each}
    </div>
    <div
      class="panel"
      id="bench-panel"
      role="tabpanel"
      aria-labelledby={tab === 'palette' ? 'tab-check' : `tab-${tab}`}
      tabindex="0"
    >
      {#if tab === 'task' && lesson && task}
        <TaskPanel {model} {t} {lesson} {task} {passed} bind:helped />
      {:else if tab === 'list'}
        <ListPanel {model} {t} {lang} />
      {:else if tab === 'file'}
        <FilePanel {model} {t} {benchUrl} {examples} />
      {:else}
        <CheckPanel {model} {t} {lang} />
      {/if}
    </div>
  </div>
</div>

<style>
  .bench {
    display: grid;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius);
    overflow: hidden;
    background: var(--plate);
  }
  .desk {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .stage {
    position: relative;
    height: clamp(20rem, 58svh, 34rem);
  }
  .empty {
    position: absolute;
    inset: auto 1rem 1rem;
    max-width: 26rem;
    padding: 0.7rem 0.9rem;
    border: 1.5px solid var(--edge);
    border-radius: 4px;
    background: var(--plate);
    pointer-events: none;
  }
  .said {
    min-height: 2.2rem;
    padding: 0.35rem 0.9rem;
    border-top: 1.5px solid var(--edge);
    background: var(--plate-low);
    font-size: 0.92rem;
  }
  .side {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border-top: 1.5px solid var(--edge);
  }
  .tabs {
    display: flex;
    background: var(--plate-low);
    border-bottom: 1.5px solid var(--edge);
  }
  .tabs button {
    flex: 1 1 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-height: 2.9rem;
    padding: 0.3rem 0.4rem;
    border: 0;
    border-right: 1.5px solid var(--edge);
    background: none;
    font-size: 0.92rem;
    font-weight: 600;
    font-stretch: 86%;
    cursor: pointer;
  }
  .tabs button:last-child {
    border-right: 0;
  }
  .tabs button:hover {
    background: var(--plate);
  }
  .tabs button[aria-selected='true'] {
    background: var(--plate);
    box-shadow: inset 0 4px 0 var(--phase);
  }
  .flag {
    display: grid;
    place-items: center;
    width: 1.2rem;
    height: 1.2rem;
    border-radius: 3px;
    background: var(--live-ink);
    color: var(--plate);
    font-size: 0.85rem;
    font-weight: 800;
  }
  .flag.danger {
    background: var(--danger);
  }
  .count {
    font-variant-numeric: tabular-nums;
    color: var(--ink-soft);
  }
  .panel {
    padding: 1rem 0.9rem 1.2rem;
  }
  .panel,
  .palette {
    position: relative;
  }
  .panel:focus-visible {
    outline-offset: -3px;
  }
  .palette {
    padding: 0.9rem;
  }

  @media (max-width: 63.99rem) {
    .palette {
      order: 3;
    }
    .side {
      order: 2;
    }
    .bench:not([data-tab='palette']) .palette,
    .bench[data-tab='palette'] .panel {
      display: none;
    }
  }
  @media (max-width: 63.99rem) and (min-width: 45rem) {
    .stage {
      height: clamp(24rem, 60svh, 40rem);
    }
  }
  @media (min-width: 64rem) {
    .bench {
      grid-template-columns: minmax(0, 1fr) 23rem;
      height: clamp(35rem, calc(100svh - 17rem), 54rem);
    }
    .bench.free {
      grid-template-columns: 17rem minmax(0, 1fr) 21rem;
    }
    .palette,
    .panel {
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .palette {
      border-right: 1.5px solid var(--edge);
    }
    .side {
      border-top: 0;
      border-left: 1.5px solid var(--edge);
      min-height: 0;
    }
    .panel {
      flex: 1;
    }
    .chosen {
      order: 1;
      flex: none;
      max-height: 55%;
      overflow-y: auto;
    }
    .desk {
      min-height: 0;
    }
    .stage {
      flex: 1;
      height: auto;
      min-height: 0;
    }
    .tab-palette {
      display: none !important;
    }
  }
  @media print {
    .bench {
      display: block;
      height: auto;
      border: 0;
    }
    .palette,
    .tabs,
    .said,
    .chosen,
    .desk > :global(.bar) {
      display: none;
    }
    .stage {
      height: 60vh;
    }
  }
</style>
