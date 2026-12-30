<!--
  The training for the practical exam: choose a sheet, read the documents,
  wire the board without hints, fill in the assessment card, hand the work in
  and see the points with a review of what was wrong. The clock can be off.
  drawing: The diagram of the documentation, drawn when the page was built.
  seen: Every new short counts once, also when the breaker is put back on later.
-->
<script lang="ts">
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import type { Both } from '../../lib/drills/types.ts';
  import { POINTS, type Result, score, sheetLesson, SHEETS } from '../../lib/exam.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import { startCircuit } from '../../lib/lessons.ts';
  import type { SimEvent } from '../../lib/sim/index.ts';
  import type { Lang } from '../../lib/site.ts';
  import { writeStars } from '../../lib/storage.ts';
  import Board from '../bench/Board.svelte';
  import Dock from '../bench/Dock.svelte';
  import Gather from '../bench/Gather.svelte';
  import Inspector from '../bench/Inspector.svelte';
  import { BenchModel } from '../bench/model.svelte.ts';
  import Quick from '../bench/Quick.svelte';
  import Toolbar from '../bench/Toolbar.svelte';

  export interface SheetWords {
    title: string;
    goal: string;
    intro: string;
    real: string;
    href: string;
    drawing: string;
    checks: Record<string, string>;
  }
  interface Props {
    lang: Lang;
    t: Texts['examPage'];
    bench: BenchTexts;
    words: SheetWords[];
    atlasUrl: string;
  }
  let { lang, t, bench, words, atlasUrl }: Props = $props();
  const say = (pair: Both) => pair[lang === 'pl' ? 0 : 1];

  let at = $state(0);
  let stage = $state<'choose' | 'work' | 'done'>('choose');
  let clock = $state(true);
  let began = $state(0);
  let now = $state(0);
  let answers = $state<Record<string, boolean>>({});
  let result = $state.raw<Result | null>(null);
  let shorts = $state(0);
  let board = $state<Board>();
  let top = $state<HTMLElement>();

  // svelte-ignore state_referenced_locally
  const model = new BenchModel({ parts: [], wires: [] }, bench, { locked: true });
  const sheet = $derived(SHEETS[at]!);
  const text = $derived(words[at]!);
  const left = $derived(sheet.minutes * 60 - Math.floor((now - began) / 1000));
  const time = $derived(
    `${Math.floor(Math.max(left, 0) / 60)}:${String(Math.max(left, 0) % 60).padStart(2, '0')}`,
  );
  const empty = $derived(sheet.card.filter((row) => answers[row.id] === undefined).length);

  const seen = new WeakSet<SimEvent>();
  $effect(() => {
    for (const event of model.remembered) {
      if (seen.has(event)) continue;
      seen.add(event);
      if (event.kind === 'mainFuse' || (event.kind === 'trip' && event.cause === 'short'))
        shorts += 1;
    }
  });
  $effect(() => {
    if (stage !== 'work' || !clock) return;
    const beat = setInterval(() => (now = Date.now()), 1000);
    return () => clearInterval(beat);
  });
  $effect(() => () => model.stop());

  function begin() {
    const lesson = sheetLesson(sheet);
    model.mm2 = lesson.mm2;
    model.load(startCircuit(lesson));
    answers = {};
    shorts = 0;
    result = null;
    began = Date.now();
    now = began;
    stage = 'work';
    show();
  }
  function hand() {
    result = score(sheet, model.circuit, answers, { late: clock && left < 0, shorts });
    if (result.failed.length === 0)
      writeStars(sheet.lesson, result.total >= 95 ? 3 : result.total >= 75 ? 2 : 1);
    stage = 'done';
    show();
  }
  function choose() {
    stage = 'choose';
    model.stop();
    show();
  }
  function show() {
    requestAnimationFrame(() => {
      top?.scrollIntoView({ block: 'start' });
      top?.focus({ preventScroll: true });
    });
  }
  const parts = $derived([
    { name: t.wires, got: result?.wires ?? 0, of: POINTS.wires },
    { name: t.safe, got: result?.safe ?? 0, of: POINTS.safe },
    { name: t.paper, got: result?.paper ?? 0, of: POINTS.paper },
    { name: t.course, got: result?.course ?? 0, of: POINTS.course },
  ]);
</script>

<div class="bench room" bind:this={top} tabindex="-1" data-stage={stage}>
  {#if stage === 'choose'}
    <h2>{t.choose}</h2>
    <div class="sheets" role="group" aria-label={t.choose}>
      {#each SHEETS as item, i (item.id)}
        <button type="button" class="pick" aria-pressed={at === i} onclick={() => (at = i)}>
          <b>{words[i]!.title}</b>
          <span>{words[i]!.goal}</span>
          <small>{put(t.minutes, { n: item.minutes })}</small>
        </button>
      {/each}
    </div>
    <div class="go">
      <button type="button" class="btn btn-main" onclick={begin}>{t.start}</button>
      <label>
        <input
          type="checkbox"
          checked={!clock}
          onchange={(event) => (clock = !event.currentTarget.checked)}
        />
        {t.noClock}
      </label>
    </div>
  {:else}
    <div class="status band">
      <h2>{text.title}</h2>
      {#if stage === 'work'}
        {#if clock}
          <p class={{ late: left < 0 }} role="timer">
            {left < 0 ? t.over : put(t.clock, { time })}
          </p>
        {/if}
        <button type="button" class="btn btn-dark" onclick={choose}>{t.quit}</button>
      {/if}
    </div>
    {#if stage === 'done' && result}
      <section class="sheet marks" role="status">
        <p class="total">{put(t.result, { n: result.total })}</p>
        <dl>
          {#each parts as item (item.name)}
            <div>
              <dt>{item.name}</dt>
              <dd>
                <b>{item.got}</b> / {item.of}
                <span class="scale" aria-hidden="true">
                  <i style:width="{(item.got / item.of) * 100}%"></i>
                </span>
              </dd>
            </div>
          {/each}
        </dl>
        <p class="soft">
          {clock ? (left < 0 ? t.late : t.inTime) : t.noClock}, {put(t.shorts, { n: shorts })}
        </p>
        <h3>{t.review}</h3>
        {#if result.failed.length + result.wrong.length === 0}
          <p>{t.clean}</p>
        {:else}
          <ul>
            {#each result.failed as item (item.id)}<li>{text.checks[item.id]}</li>{/each}
            {#each result.wrong as item (item.row.id)}
              <li>
                {put(t.cardWrong, {
                  q: say(item.row.ask),
                  given: item.truth ? t.no : t.yes,
                  truth: item.truth ? t.yes : t.no,
                })}
              </li>
            {/each}
          </ul>
        {/if}
        <h3>{t.real}</h3>
        <p>{text.real}</p>
        <div class="go">
          {#if result.failed.length > 0}
            <button type="button" class="btn btn-main" onclick={() => (stage = 'work')}>
              {t.fix}
            </button>
          {/if}
          <button type="button" class="btn" onclick={begin}>{t.again}</button>
          <button type="button" class="btn" onclick={choose}>{t.other}</button>
          <a class="btn" href={text.href}>{text.title}</a>
        </div>
      </section>
    {/if}
    {#if stage === 'work'}
      <section class="sheet documents">
        <div>
          <h3>{t.documents}</h3>
          <p>{text.goal}</p>
          <p>{text.intro}</p>
          <ul>
            {#each Object.values(text.checks) as item (item)}<li>{item}</li>{/each}
          </ul>
        </div>
        <figure>
          <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own markup -->
          {@html text.drawing}
          <figcaption>{t.documentsNote}</figcaption>
        </figure>
      </section>
      <section class="desk" aria-label={t.work}>
        <Toolbar
          {model}
          t={bench}
          {lang}
          zoom={(factor) => board?.zoom(factor)}
          fit={() => board?.fit()}
        />
        <div class="stage"><Board bind:this={board} {model} t={bench} /></div>
        <div class="line">
          <p class="said" aria-live="polite">{model.said}</p>
          <p>{put(t.wiresCount, { n: model.circuit.wires.length })}</p>
          <Gather {model} t={bench} />
          <Quick {model} t={bench} {atlasUrl} />
        </div>
        <div class="chosen"><Inspector {model} t={bench} {lang} /></div>
        <Dock {model} t={bench} zoom={(factor) => board?.zoom(factor)} fit={() => board?.fit()} />
      </section>
      <section class="sheet card">
        <h3>{t.card}</h3>
        <p>{t.cardNote}</p>
        {#each sheet.card as row, i (row.id)}
          <fieldset>
            <legend>{i + 1}. {say(row.ask)}</legend>
            {#each [true, false] as answer (answer)}
              <label class="answer">
                <input
                  type="radio"
                  name={`card-${row.id}`}
                  checked={answers[row.id] === answer}
                  onchange={() => (answers[row.id] = answer)}
                />
                {answer ? t.yes : t.no}
              </label>
            {/each}
          </fieldset>
        {/each}
        <div class="go">
          <button type="button" class="btn btn-main" disabled={empty > 0} onclick={hand}>
            {t.hand}
          </button>
          {#if empty > 0}<p>{put(t.handAsk, { n: empty })}</p>{/if}
        </div>
      </section>
    {/if}
  {/if}
</div>

<style>
  .room {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.2rem;
    overflow-anchor: none;
    scroll-margin-top: 5rem;
  }
  .room:focus {
    outline: none;
  }
  .sheets {
    display: grid;
    gap: 0.8rem;
  }
  .pick {
    display: grid;
    align-content: start;
    gap: 0.4rem;
    padding: 1.1rem;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius);
    background: var(--plate);
    color: var(--ink);
    font: inherit;
    line-height: 1.45;
    text-align: left;
    cursor: pointer;
  }
  .pick b {
    font-family: var(--display);
    font-size: 1.1rem;
    line-height: 1.3;
  }
  .pick small {
    font-size: 0.93rem;
    font-weight: 650;
  }
  .pick[aria-pressed='true'] {
    border-color: var(--main);
    box-shadow: inset 0 0 0 2px var(--main);
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.7rem 1rem;
  }
  .go label,
  .answer {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: var(--control);
    padding-right: 1.2rem;
    cursor: pointer;
  }
  .status {
    position: sticky;
    z-index: 21;
    top: 4.35rem;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0 1.2rem;
    padding: 0.6rem 1rem;
    border-radius: var(--radius-low);
  }
  .status h2 {
    font-size: 1.05rem;
  }
  .status p {
    grid-row: 2;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }
  .status :global(.btn) {
    grid-row: 1 / span 2;
    grid-column: 2;
  }
  .status .late {
    color: #ffb3b3;
  }
  .documents,
  .card,
  .marks {
    display: grid;
    gap: 1rem;
    padding: 1.2rem;
  }
  .documents > div > * + *,
  .documents ul {
    margin-top: 0.6rem;
  }
  ul {
    padding-left: 1.3rem;
  }
  figure {
    min-width: 0;
    margin: 0;
    overflow-x: auto;
  }
  figure :global(svg) {
    width: 100%;
    max-height: 30rem;
  }
  figcaption {
    color: var(--ink-soft);
    font-size: 0.93rem;
  }
  .desk {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 1px solid var(--edge);
    border-radius: var(--radius);
    background: var(--plate);
    overflow: clip;
  }
  .stage {
    height: clamp(22rem, 68svh, 44rem);
    overflow: hidden;
  }
  .line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    min-height: 3.9rem;
    padding: 0.35rem 0.9rem;
    border-top: 1px solid var(--line);
    background: var(--tint);
  }
  .said:empty {
    display: none;
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 1rem;
    margin: 0;
    padding: 0.3rem 0;
    border: 0;
    border-bottom: 1px solid var(--line);
  }
  legend {
    float: left;
    flex: 1 1 22rem;
    padding: 0.4rem 0;
    font-weight: 600;
    line-height: 1.4;
  }
  input:is([type='radio'], [type='checkbox']) {
    width: 1.3rem;
    height: 1.3rem;
    accent-color: #8a6100;
  }
  .total {
    font-family: var(--display);
    font-size: clamp(1.4rem, 1rem + 2vw, 2.1rem);
    font-weight: 700;
    line-height: 1.2;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.8rem 1.6rem;
    margin: 0;
  }
  dd {
    margin: 0;
  }
  .scale {
    display: block;
    height: 0.6rem;
    margin-top: 0.3rem;
    border: 1px solid var(--edge);
    overflow: hidden;
  }
  .scale i {
    display: block;
    height: 100%;
    background: var(--main);
  }
  @media (min-width: 48rem) {
    .sheets {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .documents {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
      gap: 2rem;
    }
  }
</style>
