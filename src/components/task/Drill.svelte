<!--
  A task without a board of its own: questions one after another, steps to put
  in order, or a circuit with a hidden fault and a meter. It explains every
  answer, counts mistakes and hints for the stars and ends with the reason and
  the way it looks on site.
  mixed: Mixed the same way on the server and in the browser, so nothing jumps.
-->
<script lang="ts">
  import type { Drill, Option } from '../../lib/drills/types.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import type { Circuit } from '../../lib/sim/index.ts';
  import type { Lang } from '../../lib/site.ts';
  import { put } from '../../lib/describe.ts';
  import { writeStars } from '../../lib/storage.ts';
  import Meter from './Meter.svelte';
  import Stars from './Stars.svelte';

  interface Props {
    drill: Drill;
    circuit?: Circuit;
    lang: Lang;
    t: Texts['tasks'];
    meterTexts: Texts['meterUi'];
    links: { href: string; name: string }[];
    next: { href: string; title: string } | null;
    all: { href: string; name: string };
  }
  let { drill, circuit, lang, t, meterTexts, links, next, all }: Props = $props();
  const say = (pair: readonly [string, string]) => pair[lang === 'pl' ? 0 : 1];

  function mixed<T>(list: readonly T[], seed: string): T[] {
    let n = [...seed].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
    const out = [...list];
    for (let i = out.length - 1; i > 0; i -= 1) {
      n = (n * 1103515245 + 12345) >>> 0;
      const j = (n >>> 8) % (i + 1);
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  }
  // svelte-ignore state_referenced_locally
  const questions = (drill.choices ?? []).map((item, i) => ({
    ...item,
    right: item.options[0],
    options: mixed(item.options, drill.id + i),
  }));
  // svelte-ignore state_referenced_locally
  const right = drill.order?.steps ?? [];
  const start = () => {
    const list = mixed(right, drill.id);
    return list.every((step, i) => step === right[i]) ? list.reverse() : list;
  };
  let steps = $state.raw<Option[]>(start());
  let chosen = $state.raw<(Option | undefined)[]>([]);
  let message = $state('');
  let ordered = $state(false);
  let hints = $state(0);
  let mistakes = $state(0);

  const answered = $derived(questions.filter((item, i) => chosen[i] === item.right).length);
  const solved = $derived(answered === questions.length && (right.length === 0 || ordered));
  const stars = $derived(1 + (hints === 0 ? 1 : 0) + (mistakes === 0 ? 1 : 0));

  function answer(i: number, option: Option) {
    if (chosen[i] === questions[i]!.right) return;
    chosen = Object.assign([...chosen], { [i]: option });
    if (option !== questions[i]!.right) mistakes += 1;
    if (solved) writeStars(drill.id, stars);
  }
  function move(i: number, by: number) {
    const list = [...steps];
    [list[i], list[i + by]] = [list[i + by]!, list[i]!];
    steps = list;
    message = '';
  }
  function check() {
    const wrong = steps.findIndex((step, i) => step !== right[i]);
    if (wrong < 0) {
      ordered = true;
      message = t.orderDone;
      writeStars(drill.id, stars);
      return;
    }
    mistakes += 1;
    message = put(t.firstWrong, { n: wrong + 1, why: say(steps[wrong]!.say) });
  }
  function again() {
    chosen = [];
    steps = start();
    ordered = false;
    message = '';
    hints = 0;
    mistakes = 0;
  }
</script>

<div class="drill">
  {#if drill.bench && circuit}
    <Meter
      {circuit}
      fault={drill.bench.fault}
      on={drill.bench.on}
      dials={drill.bench.dials}
      {lang}
      t={meterTexts}
    />
  {/if}
  {#each questions as question, i (i)}
    {#if i <= answered}
      <fieldset class="sheet">
        <legend>{say(question.ask)}</legend>
        {#each question.options as option (option.text[0])}
          {@const on = chosen[i] === option}
          <button
            type="button"
            class:right={on && option === question.right}
            class:wrong={on && option !== question.right}
            aria-pressed={on}
            onclick={() => answer(i, option)}
          >
            {say(option.text)}
          </button>
        {/each}
        <p class="say" class:bad={chosen[i] && chosen[i] !== question.right} aria-live="polite">
          {chosen[i] ? say(chosen[i].say) : ''}
        </p>
      </fieldset>
    {/if}
  {/each}
  {#if drill.order}
    <section class="sheet order">
      <h2>{say(drill.order.ask)}</h2>
      <ol>
        {#each steps as step, i (step.text[0])}
          <li class:right={ordered}>
            <span>
              {say(step.text)}
              {#if ordered}<small>{say(step.say)}</small>{/if}
            </span>
            {#if !ordered}
              <button
                type="button"
                class="btn btn-icon"
                disabled={i === 0}
                aria-label={`${t.up}: ${say(step.text)}`}
                onclick={() => move(i, -1)}
              >
                <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
                  <path d="M11 18V4M5 10l6-6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                class="btn btn-icon"
                disabled={i === steps.length - 1}
                aria-label={`${t.down}: ${say(step.text)}`}
                onclick={() => move(i, 1)}
              >
                <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
                  <path d="M11 4v14M5 12l6 6 6-6" />
                </svg>
              </button>
            {/if}
          </li>
        {/each}
      </ol>
      <p class="say" class:bad={message && !ordered} aria-live="polite">{message}</p>
      {#if !ordered}
        <button type="button" class="btn btn-main" onclick={check}>{t.check}</button>
      {/if}
    </section>
  {/if}
  {#if !solved}
    <div class="hints">
      {#if hints > 0}
        <ol>
          {#each drill.hints.slice(0, hints) as hint (hint[0])}<li>{say(hint)}</li>{/each}
        </ol>
      {/if}
      {#if hints < 3}
        <button type="button" class="btn" onclick={() => (hints += 1)}>
          {put(t.hint, { n: hints + 1 })}
        </button>
      {/if}
    </div>
  {:else}
    <section class="done sheet" role="status">
      <h2>{t.solved} <Stars n={stars} label={put(t.stars, { n: stars })} /></h2>
      <div class="reasons">
        <div>
          <h3>{t.why}</h3>
          <p>{say(drill.why)}</p>
        </div>
        <div>
          <h3>{t.site}</h3>
          <p>{say(drill.site)}</p>
        </div>
      </div>
      <p>
        {t.more}:
        {#each links as item, i (item.href)}{i > 0 ? ', ' : ''}<a href={item.href}>
            {item.name}
          </a>{/each}.
      </p>
      <p class="go">
        <a class="btn btn-main" href={next?.href ?? all.href}>
          {next ? put(t.next, { name: next.title }) : all.name}
        </a>
        <button type="button" class="btn" onclick={again}>{t.again}</button>
      </p>
    </section>
  {/if}
</div>

<style>
  .drill {
    display: grid;
    gap: 1.1rem;
  }
  fieldset,
  .order,
  .done {
    min-width: 0;
    margin: 0;
    padding: 1.3rem 1.4rem 1.4rem;
  }
  legend {
    float: left;
    width: 100%;
    margin-bottom: 0.8rem;
    padding: 0;
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1.35;
  }
  fieldset > button {
    clear: both;
    display: block;
    width: 100%;
    min-height: 3.25rem;
    margin-top: 0.5rem;
    padding: 0.7rem 1rem;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius-low);
    background: var(--plate);
    text-align: left;
    line-height: 1.4;
    cursor: pointer;
  }
  fieldset > button:hover {
    background: var(--plate-low);
    border-color: var(--ink);
  }
  fieldset > .right,
  li.right {
    border-color: var(--good);
    background: var(--good-tint);
    font-weight: 650;
  }
  fieldset > .wrong {
    border-color: var(--danger);
    background: var(--danger-tint);
  }
  .say {
    max-width: 68ch;
  }
  .say:not(:empty) {
    margin-top: 0.8rem;
  }
  .bad {
    color: var(--danger);
  }
  h2 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 1rem;
    font-size: 1.3rem;
  }
  .order ol {
    display: grid;
    gap: 0.5rem;
    margin-top: 1rem;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }
  .order li {
    counter-increment: step;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.45rem 0.5rem 0.45rem 0.9rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-low);
  }
  .order li::before {
    content: counter(step);
    width: 1.4rem;
    font-weight: 700;
  }
  .order li > span {
    flex: 1;
    line-height: 1.4;
  }
  small {
    display: block;
    font-weight: 400;
    font-size: 0.95rem;
  }
  .order svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
  }
  .order > .btn {
    margin-top: 0.6rem;
  }
  .hints ol {
    margin-bottom: 0.9rem;
    padding-left: 1.3rem;
    max-width: 68ch;
  }
  .hints li + li {
    margin-top: 0.3rem;
  }
  .done {
    border: 2px solid var(--good);
  }
  .done > p {
    margin-top: 1rem;
  }
  .reasons {
    display: grid;
    gap: 1rem 2rem;
    margin-top: 1rem;
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  @media (min-width: 48rem) {
    .reasons {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
