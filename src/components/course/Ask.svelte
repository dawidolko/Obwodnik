<!--
  The question at the end of a step. It explains every answer, a wrong one
  too, and marks the step as done once the right one is found. Outside the
  course (step off) only the first answer counts, for the question bank.
-->
<script lang="ts">
  import type { Choice, Option } from '../../lib/drills/types.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import type { Lang } from '../../lib/site.ts';
  import { mixed } from '../../lib/mix.ts';
  import { writeCard, writeStep } from '../../lib/storage.ts';

  interface Props {
    ask: Choice;
    id: string;
    lang: Lang;
    t: Texts['course'];
    step?: boolean;
  }
  let { ask, id, lang, t, step = true }: Props = $props();
  const say = (pair: readonly [string, string]) => pair[lang === 'pl' ? 0 : 1];
  // svelte-ignore state_referenced_locally
  const options = mixed(ask.options, id);
  let chosen = $state.raw<Option>();
  const right = $derived(chosen === ask.options[0]);

  function answer(option: Option) {
    if (right) return;
    const first = !chosen;
    chosen = option;
    const good = option === ask.options[0];
    if (!step) {
      if (first) writeCard(id, good);
    } else if (good) writeStep(id);
  }
</script>

<fieldset>
  <legend>{say(ask.ask)}</legend>
  <div class="options">
    {#each options as option (option.text[0])}
      <button
        type="button"
        class:right={chosen === option && right}
        class:wrong={chosen === option && !right}
        aria-pressed={chosen === option}
        onclick={() => answer(option)}
      >
        {say(option.text)}
      </button>
    {/each}
  </div>
  <p class:good={right} class:bad={chosen && !right} aria-live="polite">
    {#if chosen}<b>{right ? t.right : t.wrong}.</b>
      {say(chosen.say)}{/if}
  </p>
</fieldset>

<style>
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    margin-bottom: 0.9rem;
    padding: 0;
    font-size: 1.12rem;
    font-weight: 700;
    line-height: 1.35;
    text-wrap: balance;
  }
  .options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 0.5rem;
  }
  button {
    min-height: 3.1rem;
    padding: 0.6rem 0.95rem;
    border: 1.5px solid var(--edge);
    background: var(--plate);
    line-height: 1.35;
    text-align: left;
    cursor: pointer;
  }
  button:hover {
    border-color: var(--ink);
    box-shadow: inset 0 0 0 1px var(--ink);
  }
  .right {
    border-color: var(--good);
    background: var(--good-tint);
    font-weight: 650;
  }
  .wrong {
    border-color: var(--danger);
    background: var(--danger-tint);
  }
  p:not(:empty) {
    max-width: 68ch;
    margin-top: 0.8rem;
  }
  .good b {
    color: var(--good);
  }
  .bad b {
    color: var(--danger);
  }
</style>
