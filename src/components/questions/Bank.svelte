<!--
  The question bank: what waits today by subject, a round of ten questions,
  and the result. A question answered badly comes back at the end of the round
  and again today; one answered well comes back after days.
-->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { Texts } from '../../lib/i18n.ts';
  import { type Cards, counts, dayOf, session } from '../../lib/repeat.ts';
  import { mixed } from '../../lib/mix.ts';
  import { readCards, writeCard } from '../../lib/storage.ts';
  import { fill } from '../../lib/i18n.ts';

  interface Option {
    text: string;
    say: string;
  }
  export interface Item {
    id: string;
    subject: string;
    scene?: string | undefined;
    photo?: { src: string; alt: string } | undefined;
    ask: string;
    options: Option[];
    href: string;
    from: string;
  }
  interface Props {
    items: Item[];
    subjects: { id: string; name: string; src: string }[];
    t: Texts['questions'];
  }
  let { items, subjects, t }: Props = $props();
  const ROUND = 10;

  let cards = $state.raw<Cards>({});
  let today = $state(0);
  let subject = $state('');
  let queue = $state.raw<string[]>([]);
  let size = $state(0);
  let at = $state(0);
  let chosen = $state.raw<Option>();
  let bad = $state.raw<string[]>([]);
  let running = $state(false);
  let title = $state<HTMLElement>();

  const byId = $derived(new Map(items.map((item) => [item.id, item])));
  const ids = (of: string) =>
    mixed(
      items.filter((item) => !of || item.subject === of),
      `day${today}`,
    ).map(({ id }) => id);
  const all = $derived(counts(ids(''), cards, today));
  const now = $derived(byId.get(queue[at] ?? ''));
  const options = $derived(now ? mixed(now.options, now.id) : []);
  const right = $derived(chosen !== undefined && chosen === now?.options[0]);
  const waiting = $derived(all.due > 0 ? fill(t.due, { n: all.due }) : t.nothingDue);

  function look() {
    cards = readCards();
    today = dayOf(new Date());
  }
  onMount(look);

  async function moved() {
    await tick();
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ block: 'nearest' });
  }
  function start(of: string, list = session(ids(of), cards, today, ROUND)) {
    subject = of;
    queue = list.length > 0 ? list : ids(of).slice(0, ROUND);
    size = queue.length;
    at = 0;
    bad = [];
    chosen = undefined;
    running = true;
    moved();
  }
  function answer(option: Option) {
    if (chosen || !now) return;
    chosen = option;
    const good = option === now.options[0];
    const again = bad.includes(now.id);
    if (!again || !good) writeCard(now.id, good);
    if (!good) {
      queue = [...queue, now.id];
      if (!again) bad = [...bad, now.id];
    }
  }
  function next() {
    at += 1;
    chosen = undefined;
    if (at >= queue.length) look();
    moved();
  }
  function leave() {
    running = false;
    look();
    moved();
  }
</script>

{#if !running}
  <div class="today">
    <div>
      <h2 bind:this={title} tabindex="-1">{waiting}</h2>
      <p>{fill(t.state, { known: all.known, fresh: all.fresh, all: all.all })}</p>
    </div>
    <button type="button" class="btn btn-main btn-large" onclick={() => start('')}>
      {t.start}
    </button>
  </div>
  <ul class="subjects">
    {#each subjects as item (item.id)}
      {@const sum = counts(ids(item.id), cards, today)}
      <li>
        <button type="button" onclick={() => start(item.id)}>
          <img src={item.src} alt="" loading="lazy" decoding="async" />
          <span class="name">{item.name}</span>
          <span class="sum">
            {fill(t.subject, { known: sum.known, all: sum.all })}{sum.due > 0
              ? `, ${fill(t.dueShort, { n: sum.due })}`
              : ''}
          </span>
          <progress max={sum.all} value={sum.known} aria-hidden="true"></progress>
        </button>
      </li>
    {/each}
  </ul>
{:else if now}
  <div class="round">
    <div class="line">
      <span>{fill(t.of, { n: Math.min(at + 1, queue.length), all: queue.length })}</span>
      <button type="button" class="leave" onclick={leave}>{t.leave}</button>
    </div>
    <progress max={queue.length} value={at} aria-label={t.progress}></progress>
    {#if now.photo}<img class="evidence" src={now.photo.src} alt={now.photo.alt} />{/if}
    {#if now.scene}<p class="scene">{now.scene}</p>{/if}
    <h2 bind:this={title} tabindex="-1">{now.ask}</h2>
    <div class="answers">
      {#each options as option (option.text)}
        <button
          type="button"
          class:right={chosen && option === now.options[0]}
          class:wrong={chosen === option && !right}
          aria-disabled={chosen ? 'true' : undefined}
          onclick={() => answer(option)}
        >
          {option.text}
        </button>
      {/each}
    </div>
    <div class="say" aria-live="polite">
      {#if chosen}
        <p>
          <strong class:good={right} class:bad={!right}>{right ? t.right : t.wrong}.</strong>
          {chosen.say}
        </p>
        {#if !right}<p>
            {t.good} <strong>{now.options[0]!.text}</strong>. {now.options[0]!.say}
          </p>{/if}
        <p>{t.from} <a href={now.href}>{now.from}</a></p>
      {/if}
    </div>
    {#if chosen}
      <button type="button" class="btn btn-main btn-large" onclick={next}>
        {at + 1 < queue.length ? t.next : t.finish}
      </button>
    {/if}
  </div>
{:else}
  <div class="result">
    <h2 bind:this={title} tabindex="-1">
      <span class="outlined">{size - bad.length}</span>
      {fill(t.result, { all: size })}
    </h2>
    <p>{bad.length > 0 ? t.again : t.clean}</p>
    {#if bad.length > 0}
      <ul>
        {#each bad as id (id)}
          <li><a href={byId.get(id)!.href}>{byId.get(id)!.ask}</a></li>
        {/each}
      </ul>
    {/if}
    <p class="go">
      <button type="button" class="btn btn-main btn-large" onclick={() => start(subject)}>
        {t.more}
      </button>
      <button type="button" class="btn btn-large" onclick={leave}>{t.back}</button>
    </p>
  </div>
{/if}

<style>
  h2 {
    font-size: clamp(1.4rem, 1.1rem + 1.2vw, 2.1rem);
    font-weight: 850;
    line-height: 1.12;
    text-wrap: balance;
  }
  h2 {
    scroll-margin-top: 11rem;
  }
  h2:focus {
    outline: none;
  }
  .today {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 2rem;
    margin-bottom: 1.6rem;
  }
  .today p {
    margin-top: 0.4rem;
    color: var(--ink-soft);
  }
  .subjects {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.6rem 1.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .subjects button {
    display: grid;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }
  img {
    width: 100%;
    height: clamp(9rem, 14vw, 12rem);
    object-fit: cover;
    background: var(--stage);
  }
  .name {
    margin-top: 0.8rem;
    font-size: 1.2rem;
    font-weight: 750;
  }
  .subjects button:hover .name {
    color: var(--link);
    text-decoration: underline;
  }
  .sum {
    color: var(--ink-soft);
  }
  .subjects progress {
    margin-top: 0.5rem;
  }
  .round {
    display: grid;
    justify-items: start;
    gap: 1rem;
    max-width: 54rem;
    margin-inline: auto;
  }
  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    font-weight: 650;
  }
  .leave {
    min-height: 2.75rem;
    padding: 0;
    border: 0;
    background: none;
    color: var(--link);
    text-decoration: underline;
    cursor: pointer;
  }
  progress {
    appearance: none;
    width: 100%;
    height: 0.45rem;
    border: 0;
    background: var(--tint);
  }
  progress::-webkit-progress-bar {
    background: var(--tint);
  }
  progress::-webkit-progress-value {
    background: var(--main);
  }
  progress::-moz-progress-bar {
    background: var(--main);
  }
  .evidence {
    height: clamp(12rem, 40vw, 20rem);
    object-fit: contain;
  }
  .scene {
    max-width: none;
    padding: 0.9rem 1.1rem;
    background: var(--plate-low);
  }
  .answers {
    display: grid;
    gap: 0.6rem;
    width: 100%;
  }
  .answers button {
    min-height: 3.4rem;
    padding: 0.75rem 1.1rem;
    border: 1.5px solid var(--edge);
    background: var(--plate);
    font-size: 1.06rem;
    line-height: 1.4;
    text-align: left;
    cursor: pointer;
  }
  .answers button:not([aria-disabled]):hover {
    border-color: var(--ink);
    box-shadow: inset 0 0 0 1px var(--ink);
  }
  [aria-disabled] {
    cursor: default;
  }
  .answers .right {
    border-color: var(--good);
    background: var(--good-tint);
    font-weight: 650;
  }
  .answers .wrong {
    border-color: var(--danger);
    background: var(--danger-tint);
  }
  .say p + p {
    margin-top: 0.5rem;
  }
  .good {
    color: var(--good);
  }
  .bad {
    color: var(--danger);
  }
  .result {
    display: grid;
    gap: 1rem;
  }
  .result h2 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.2em 0.5em;
  }
  .outlined {
    font-size: clamp(4rem, 9vw, 7rem);
    line-height: 0.9;
  }
  .result ul {
    display: grid;
    gap: 0.4rem;
    padding-left: 1.2rem;
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }
  @media (min-width: 48rem) {
    .subjects {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
