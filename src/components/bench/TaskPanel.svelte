<!--
  The panel of a guided task: the goal, a checklist that follows the visitor's
  own wiring, hints one at a time, and the example solution.
-->
<script lang="ts">
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import { type Lesson, solvedCircuit, startCircuit } from '../../lib/lessons.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  export interface TaskTexts {
    goal: string;
    intro: string;
    hints: string[];
    checks: string[];
    next: { href: string; title: string } | null;
    all: string;
  }
  interface Props {
    model: BenchModel;
    t: BenchTexts;
    lesson: Lesson;
    task: TaskTexts;
    passed: boolean[];
    /* Set once the solution was shown, so that it does not count as solved. */
    helped: boolean;
    /* How many hints are open. */
    open: number;
  }
  let {
    model,
    t,
    lesson,
    task,
    passed,
    helped = $bindable(),
    open = $bindable(),
  }: Props = $props();

  const solved = $derived(passed.every(Boolean));

  function show() {
    helped = true;
    model.change(solvedCircuit(lesson));
    model.say(t.lessonUi.shown);
  }
  function restart() {
    model.load(startCircuit(lesson));
    open = 0;
    helped = false;
  }
</script>

<p class="goal">{task.goal}</p>
<p>{task.intro}</p>

<h3>{t.lessonUi.checks}</h3>
<ul>
  {#each lesson.checks as check, i (check.id)}
    <li class={{ passed: passed[i] }}>
      <Icon name={passed[i] ? 'ok' : 'empty'} />
      <span>
        {task.checks[i]}<span class="hidden-text">
          , {passed[i] ? t.lessonUi.passed : t.lessonUi.notYet}
        </span>
      </span>
    </li>
  {/each}
</ul>

{#if solved}
  <div class="solved" role="status">
    <p>
      {#if helped}{t.lessonUi.shown}{:else}<b>{t.lessonUi.solved}.</b> {t.lessonUi.solvedText}{/if}
    </p>
    <a class="btn btn-main" href={task.next?.href ?? task.all}>
      {task.next ? put('{a}: {b}', { a: t.lessonUi.next, b: task.next.title }) : t.lessonUi.all}
    </a>
  </div>
{/if}

{#if open > 0}
  <ol>
    {#each task.hints.slice(0, open) as hint (hint)}
      <li>{hint}</li>
    {/each}
  </ol>
{/if}
<div class="row">
  {#if open < task.hints.length && !solved}
    <button type="button" class="btn" onclick={() => (open += 1)}>
      {open === 0 ? t.lessonUi.hint : t.lessonUi.nextHint}
    </button>
  {/if}
  {#if !solved}
    <button type="button" class="btn" onclick={show}>{t.lessonUi.show}</button>
  {/if}
  <button type="button" class="btn" onclick={restart}>{t.lessonUi.restart}</button>
</div>

<style>
  .goal {
    margin-bottom: 0.6rem;
    font-size: 1.1rem;
    font-weight: 650;
    line-height: 1.4;
  }
  h3 {
    margin: 1.2rem 0 0.4rem;
    font-size: 1.05rem;
  }
  ul {
    list-style: none;
    padding: 0;
  }
  ul li {
    display: flex;
    gap: 0.6rem;
    padding: 0.55rem 0.6rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-low);
    line-height: 1.4;
  }
  ul li + li {
    margin-top: 0.4rem;
  }
  ul li.passed {
    border-color: var(--good);
    background: var(--good-tint);
    color: var(--good);
    font-weight: 600;
  }
  ol {
    margin: 1rem 0 0;
    padding-left: 1.3rem;
  }
  ol li {
    padding: 0.2rem 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1rem;
  }
  .solved {
    margin-top: 1rem;
    padding: 0.9rem 1rem;
    border: 2px solid var(--good);
    border-radius: var(--radius-low);
  }
  .solved .btn {
    margin-top: 0.7rem;
  }
</style>
