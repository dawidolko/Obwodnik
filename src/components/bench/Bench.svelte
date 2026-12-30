<!--
  The whole bench: toolbar, board, inspector, and a side with tabs. The same
  component serves the free bench and the guided tasks; a task brings its own
  parts, locks them and adds a panel with the checklist. An empty board offers
  finished circuits to open. On a phone the tabs sit under the board and the
  parts become one more tab.
  The lesson and the texts belong to the page and never change on it.
  wide: On a wide screen the parts have a column of their own, so their tab is not shown.
  wiring: The checks look at wiring and settings only, so moving a part or a corner costs nothing.
  kept: Work kept from last time counts only if the task still has the same parts.
  leave: Back to the visitor's own bench, which the task has not touched.
  .stage::after: Power on: once current flows, the enclosure lights up and so does the pilot lamp.
  overflow-anchor: The panel of a chosen part opens under the board; without this the browser would keep the
  tabs in place and push the board off a phone's screen.
  A tablet on its side or a small laptop: the board keeps half of the width.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import { lessonById, runChecks, solvedCircuit, startCircuit } from '../../lib/lessons.ts';
  import { decodeTask, type OwnTask, ownLesson } from '../../lib/own-task.ts';
  import { decodeCircuit } from '../../lib/share.ts';
  import type { Lang } from '../../lib/site.ts';
  import type { Circuit, PartType } from '../../lib/sim/index.ts';
  import { readBench, readWork, writeBench, writeStars, writeWork } from '../../lib/storage.ts';
  import { starsFor } from '../../lib/stars.ts';
  import Board from './Board.svelte';
  import CheckPanel from './CheckPanel.svelte';
  import FilePanel from './FilePanel.svelte';
  import Gather from './Gather.svelte';
  import Inspector from './Inspector.svelte';
  import ListPanel from './ListPanel.svelte';
  import { BenchModel } from './model.svelte.ts';
  import OwnTaskForm from './OwnTaskForm.svelte';
  import Palette from './Palette.svelte';
  import Quick from './Quick.svelte';
  import TaskPanel, { type TaskTexts } from './TaskPanel.svelte';
  import Dock from './Dock.svelte';
  import Toolbar from './Toolbar.svelte';

  interface Props {
    lang: Lang;
    t: BenchTexts;
    benchUrl: string;
    tasksUrl?: string;
    atlasUrl: string;
    lessonId?: string;
    task?: TaskTexts;
    examples?: { id: string; title: string }[];
  }
  let {
    lang,
    t,
    benchUrl,
    tasksUrl = '',
    atlasUrl,
    lessonId,
    task,
    examples = [],
  }: Props = $props();

  type Tab = 'task' | 'palette' | 'check' | 'list' | 'file';
  const STARTERS = ['lamp', 'twoWay', 'smallBoard'];
  const blank: Circuit = { parts: [], wires: [] };
  let own = $state.raw<OwnTask | null>(null);
  // svelte-ignore state_referenced_locally
  const fixed = lessonId ? lessonById(lessonId) : undefined;
  const lesson = $derived(own ? ownLesson(own) : fixed);
  const words = $derived<TaskTexts | undefined>(
    own
      ? {
          goal: own.goal,
          intro: t.ownTask.by,
          hints: own.hints,
          checks: [t.ownTask.works, t.ownTask.safe],
          next: null,
          all: tasksUrl,
        }
      : task,
  );
  // svelte-ignore state_referenced_locally
  const model = new BenchModel(fixed ? startCircuit(fixed) : blank, t, {
    locked: Boolean(fixed),
    mm2: fixed?.mm2 ?? 1.5,
  });
  const tabs = $derived<{ id: Tab; name: string }[]>([
    lesson ? { id: 'task', name: t.bench.tabTask } : { id: 'palette', name: t.bench.tabPalette },
    { id: 'check', name: t.bench.tabCheck },
    { id: 'list', name: t.bench.tabList },
    { id: 'file', name: t.bench.tabFile },
  ]);
  let tab = $state<Tab>(fixed ? 'task' : 'palette');
  let ready = $state(false);
  let helped = $state(false);
  let hints = $state(0);
  const began = Date.now();
  let wide = $state(true);
  let board = $state<Board>();

  const wiring = $derived(
    JSON.stringify([
      model.circuit.wires.map((wire) => [wire.id, wire.a, wire.b, wire.color, wire.mm2]),
      model.circuit.parts.map((part) => [part.id, part.params]),
    ]),
  );
  const passed = $derived.by(() => {
    void wiring;
    return lesson ? runChecks(lesson, model.circuit) : [];
  });
  const worst = $derived(model.findings[0]?.severity);

  const starters = $derived(examples.filter((item) => STARTERS.includes(item.id)));
  const tip = $derived(
    model.circuit.parts.length === 0
      ? t.bench.tipParts
      : model.circuit.wires.length === 0
        ? t.bench.tipWires
        : t.bench.tipUse,
  );

  $effect(() => {
    if (!ready || !lesson || own || helped || !passed.every(Boolean)) return;
    writeStars(
      lesson.id,
      starsFor(
        { minutes: lesson.minutes, lesson },
        { hints, seconds: (Date.now() - began) / 1000, wires: model.circuit.wires.length },
      ),
    );
  });

  $effect(() => {
    const circuit = model.circuit;
    if (!ready || own) return;
    const later = setTimeout(() => {
      if (lesson) writeWork(lesson.id, circuit);
      else writeBench(circuit);
    }, 300);
    return () => clearTimeout(later);
  });

  function kept(): Circuit | null {
    if (!lesson) return readBench();
    const old = readWork(lesson.id);
    const same = old && old.parts.map((x) => x.id).join() === lesson.parts.map((x) => x.id).join();
    return same ? old : null;
  }

  async function openLink() {
    const [, kind, code] = /^#([cz])=(.+)$/.exec(location.hash) ?? [];
    if (!code || fixed) return false;
    if (kind === 'z') return startTask(await decodeTask(code));
    if (own) leave();
    const circuit = await decodeCircuit(code);
    history.replaceState(null, '', location.pathname + location.search);
    model.say(circuit ? t.bench.loaded : t.bench.badLink);
    if (circuit) model.load(circuit);
    return circuit !== null;
  }

  function startTask(next: OwnTask | null) {
    history.replaceState(null, '', location.pathname + location.search);
    if (!next) {
      model.say(t.ownTask.badLink);
      return false;
    }
    own = next;
    model.locked = true;
    model.load({ parts: next.circuit.parts, wires: [] });
    model.say(t.ownTask.loaded);
    hints = 0;
    helped = false;
    tab = 'task';
    return true;
  }
  function leave() {
    own = null;
    model.locked = false;
    model.load(readBench() ?? blank);
    model.said = '';
    tab = 'palette';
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

  function example(id: string) {
    const found = lessonById(id);
    if (!found) return;
    model.load(solvedCircuit(found));
    model.say(t.bench.loaded);
  }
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
      {#if ready && !lesson && model.circuit.parts.length === 0}
        <div class="start sheet">
          <h2>{t.bench.startTitle}</h2>
          <p>{t.bench.startText}</p>
          <div class="starters">
            {#each starters as item, i (item.id)}
              <button
                type="button"
                class={['btn', i === 0 && 'btn-main']}
                onclick={() => example(item.id)}
              >
                {item.title}
              </button>
            {/each}
          </div>
        </div>
      {/if}
    </div>
    <div class="line">
      <span class="pilot" aria-hidden="true"></span>
      <p class="said" aria-live="polite">{model.said}</p>
      {#if !model.said}<p>{tip}</p>{/if}
      {#if model.circuit.parts.length > 0}<Gather {model} {t} />{/if}
      <Quick {model} {t} {atlasUrl} />
    </div>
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
      {#if tab === 'task' && lesson && words}
        <TaskPanel {model} {t} {lesson} task={words} {passed} bind:helped bind:open={hints} />
        {#if own}
          <p class="leave">
            <button type="button" class="btn" onclick={leave}>{t.ownTask.leave}</button>
          </p>
        {/if}
      {:else if tab === 'list'}
        <ListPanel {model} {t} {lang} />
      {:else if tab === 'file'}
        <FilePanel {model} {t} {benchUrl} examples={lesson ? [] : examples} />
        {#if !lesson}
          <OwnTaskForm {model} {t} {benchUrl} />
        {/if}
      {:else}
        <CheckPanel {model} {t} {lang} />
      {/if}
    </div>
  </div>
  <Dock {model} {t} zoom={(factor) => board?.zoom(factor)} fit={() => board?.fit()} />
</div>

<style>
  .bench {
    display: grid;
    overflow-anchor: none;
    border: 1px solid var(--edge);
    border-radius: var(--radius);
    overflow: clip;
    background: var(--plate);
    box-shadow: var(--shade);
  }
  .desk {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .stage {
    position: relative;
    height: clamp(20rem, 56svh, 34rem);
    overflow: hidden;
  }
  .start {
    position: absolute;
    inset: 50% auto auto 50%;
    translate: -50% -50%;
    width: min(34rem, calc(100% - 1.5rem));
    max-height: calc(100% - 1rem);
    padding: 1.2rem 1.4rem 1.4rem;
    overflow-y: auto;
  }
  .start h2 {
    margin-bottom: 0.4rem;
    font-size: 1.4rem;
  }
  .starters {
    display: grid;
    gap: 0.5rem;
    margin-top: 0.9rem;
  }
  .starters .btn {
    justify-content: start;
    text-align: left;
  }
  .stage::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 4px var(--live);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.35s;
  }
  .stage:has(:global(.w-flow))::after {
    opacity: 1;
  }
  .pilot {
    flex: none;
    width: 1.15rem;
    height: 1.15rem;
    border: 3px solid var(--edge);
    border-radius: 50%;
    background: var(--plate-low);
    box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.35);
    transition:
      background-color 0.35s,
      box-shadow 0.35s;
  }
  .desk:has(:global(.w-flow)) .pilot {
    border-color: #8a6100;
    background: var(--live);
    box-shadow: 0 0 0.9rem 0.25rem rgb(255 194 26 / 0.7);
  }
  .line {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
    min-height: 3.9rem;
    padding: 0.35rem 0.5rem 0.35rem 0.9rem;
    border-top: 1px solid var(--line);
    background: var(--tint);
    font-weight: 560;
    line-height: 1.35;
  }
  .line p {
    flex: 1 1 9rem;
  }
  .line .said:empty {
    display: none;
  }
  .side {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border-top: 1px solid var(--line);
  }
  .tabs {
    display: flex;
    gap: 4px;
    padding: 6px;
    background: var(--tint);
    border-bottom: 1px solid var(--line);
  }
  .tabs button {
    flex: 1 1 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-height: var(--control);
    padding: 0.3rem 0.35rem;
    border: 1.5px solid transparent;
    border-radius: var(--radius-low);
    background: var(--plate-low);
    color: var(--ink-soft);
    font-size: 0.94rem;
    font-weight: 640;
    cursor: pointer;
  }
  @media (min-width: 24rem) {
    .tabs button {
      padding-inline: 0.2rem;
      font-size: 0.875rem;
      white-space: nowrap;
    }
  }
  .tabs button:hover {
    border-color: var(--edge);
    color: var(--ink);
  }
  .tabs button[aria-selected='true'] {
    translate: 0 1px;
    border-color: var(--edge);
    background: var(--plate);
    color: var(--ink);
  }
  .leave {
    margin-top: 1.2rem;
  }
  .flag {
    display: grid;
    place-items: center;
    width: 1.2rem;
    height: 1.2rem;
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
  @media (max-width: 22rem) {
    .tabs .count {
      display: none;
    }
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
    .line p {
      flex-basis: 7rem;
    }
    .palette {
      order: 3;
      max-height: min(26rem, 55svh);
      overflow-y: auto;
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
      height: clamp(34rem, calc(100svh - 11.6rem), 64rem);
    }
    .bench.free {
      grid-template-columns: 20rem minmax(0, 1fr) 21rem;
      height: clamp(34rem, calc(100svh - 9.3rem), 64rem);
    }
    .palette,
    .panel {
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .palette {
      border-right: 1px solid var(--line);
    }
    .side {
      border-top: 0;
      border-left: 1px solid var(--line);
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
  @media (min-width: 64rem) and (max-width: 77.99rem) {
    .bench {
      grid-template-columns: minmax(0, 1fr) 20rem;
    }
    .bench.free {
      grid-template-columns: 12.5rem minmax(0, 1fr) 17.5rem;
    }
    .free .palette {
      padding: 0.6rem;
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
    .line,
    .chosen,
    .desk > :global(.bar) {
      display: none;
    }
    .stage {
      height: 60vh;
    }
  }
</style>
