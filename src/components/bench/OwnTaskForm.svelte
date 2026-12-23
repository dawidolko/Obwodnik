<!--
  Turns the circuit on the bench into a task for someone else: a goal, up to
  three hints and a link that carries everything. A circuit that does nothing
  or that the simulation finds dangerous is refused with the reason.
-->
<script lang="ts">
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import { encodeTask, GOAL_MAX, HINT_MAX, HINTS, trouble } from '../../lib/own-task.ts';
  import type { BenchModel } from './model.svelte.ts';

  let { model, t, benchUrl }: { model: BenchModel; t: BenchTexts; benchUrl: string } = $props();

  let goal = $state('');
  let hints = $state<string[]>(Array.from({ length: HINTS }, () => ''));
  let made = $state.raw<{ url: string; circuit: unknown } | null>(null);
  let why = $state('');
  const url = $derived(made?.circuit === model.circuit ? made.url : '');

  async function make(event: SubmitEvent) {
    event.preventDefault();
    const { circuit } = model;
    const found = trouble(circuit);
    why = found ? t.ownTask[found] : '';
    made = null;
    if (found || !goal.trim()) return;
    const code = await encodeTask({ goal, hints: hints.map(String), circuit });
    made = { url: `${new URL(benchUrl, location.href).href}#z=${code}`, circuit };
    try {
      await navigator.clipboard.writeText(made.url);
      model.say(t.ownTask.copied);
    } catch {
      model.say(t.ownTask.copyFailed);
    }
  }
</script>

<h3>{t.ownTask.title}</h3>
<p class="soft">{t.ownTask.text}</p>
<form onsubmit={make}>
  <label>
    <span>{t.ownTask.goal}</span>
    <textarea bind:value={goal} maxlength={GOAL_MAX} rows="2" placeholder={t.ownTask.example}
    ></textarea>
  </label>
  {#each hints as _, i (i)}
    {#if i === 0 || hints[i - 1]?.trim()}
      <label>
        <span>{put(t.ownTask.hint, { n: i + 1 })}</span>
        <input bind:value={hints[i]} maxlength={HINT_MAX} autocomplete="off" />
      </label>
    {/if}
  {/each}
  <button type="submit" class="btn" disabled={!goal.trim()}>{t.ownTask.make}</button>
  <p class="why" role="status">{why}</p>
</form>
{#if url}
  <label>
    <span>{t.ownTask.link}</span>
    <input readonly value={url} onfocus={(event) => event.currentTarget.select()} />
  </label>
{/if}

<style>
  h3 {
    margin: 1.6rem 0 0.4rem;
    font-size: 1.05rem;
  }
  p {
    font-size: var(--step-small);
    line-height: 1.45;
  }
  label {
    display: block;
    margin-top: 0.6rem;
  }
  label span {
    display: block;
    color: var(--ink-soft);
    font-size: 0.86rem;
  }
  input,
  textarea {
    width: 100%;
  }
  textarea {
    resize: vertical;
  }
  .btn {
    margin-top: 0.8rem;
  }
  .why {
    margin-top: 0.4rem;
    color: var(--danger);
    font-weight: 600;
  }
</style>
