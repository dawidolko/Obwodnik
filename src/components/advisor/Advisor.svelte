<!--
  The fault advisor: a wall of symptoms, one question at a time, the way
  already gone on top (each step of it leads back), and the likely cause with
  what a resident may do and what an electrician will do.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import type { Ask, Cause, Symptom } from '../../lib/content/advisor.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import type { Lang } from '../../lib/site.ts';

  interface Link {
    name: string;
    href: string;
  }
  interface Props {
    causes: Record<string, Cause & { ways: Link[] }>;
    lang: Lang;
    symptoms: (Symptom & { src: string })[];
    t: Texts['advisor'];
  }
  let { causes, lang, symptoms, t }: Props = $props();
  const say = (pair: readonly [string, string]) => pair[lang === 'pl' ? 0 : 1];

  let symptom = $state.raw<Symptom>();
  let path = $state.raw<{ ask: Ask; text: string }[]>([]);
  let ask = $state.raw<Ask>();
  let found = $state.raw<Cause & { ways: Link[] }>();
  let title = $state<HTMLElement>();

  async function moved() {
    await tick();
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ block: 'nearest' });
  }
  function begin(chosen: Symptom) {
    symptom = chosen;
    path = [];
    ask = chosen.start;
    found = undefined;
    moved();
  }
  function choose(answer: Ask['answers'][number]) {
    path = [...path, { ask: ask!, text: say(answer.text) }];
    if (typeof answer.to === 'string') {
      found = causes[answer.to];
      ask = undefined;
    } else ask = answer.to;
    moved();
  }
  function back(to: number) {
    ask = path[to]!.ask;
    path = path.slice(0, to);
    found = undefined;
    moved();
  }
  function restart() {
    symptom = undefined;
    path = [];
    ask = undefined;
    found = undefined;
    moved();
  }
</script>

{#if !symptom}
  <h2 bind:this={title} tabindex="-1">{t.start}</h2>
  <ul class="wall">
    {#each symptoms as item (item.id)}
      <li>
        <button type="button" onclick={() => begin(item)}>
          <img src={item.src} alt="" loading="lazy" decoding="async" />
          <span>{say(item.name)}</span>
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <ol class="path" aria-label={t.path}>
    <li><button type="button" onclick={restart}>{say(symptom.name)}</button></li>
    {#each path as step, i (i)}
      <li><button type="button" onclick={() => back(i)}>{step.text}</button></li>
    {/each}
  </ol>
  {#if ask}
    <div class="ask">
      <h2 bind:this={title} tabindex="-1">{say(ask.ask)}</h2>
      <div class="answers">
        {#each ask.answers as answer (answer.text[0])}
          <button type="button" onclick={() => choose(answer)}>{say(answer.text)}</button>
        {/each}
      </div>
    </div>
  {:else if found}
    <div class={['found', found.urgency]}>
      <p class="urgency">{t.urgency[found.urgency]}</p>
      <div class="cause">
        <p>{t.likely}</p>
        <h2 bind:this={title} tabindex="-1">{say(found.name)}</h2>
        <p class="why">{say(found.why)}</p>
      </div>
      <div class="who">
        <section>
          <h3>{t.you}</h3>
          <p>{say(found.you)}</p>
        </section>
        <section>
          <h3>{t.pro}</h3>
          <p>{say(found.pro)}</p>
        </section>
      </div>
      <div class="more">
        <p>
          {t.more}
          {#each found.ways as way (way.href)}<a href={way.href}>{way.name}</a>{/each}
        </p>
        <button type="button" class="btn" onclick={restart}>{t.again}</button>
      </div>
    </div>
  {/if}
{/if}

<style>
  h2 {
    font-size: clamp(1.5rem, 1.15rem + 1.4vw, 2.3rem);
    font-weight: 850;
    line-height: 1.08;
    text-wrap: balance;
  }
  h2:focus {
    outline: none;
  }
  .wall {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    margin: 1.2rem 0 0;
    padding: 0;
    list-style: none;
  }
  .wall li:first-child {
    grid-column: span 2;
  }
  .wall button {
    position: relative;
    display: block;
    width: 100%;
    height: clamp(10.5rem, 17vw, 15rem);
    padding: 0;
    border: 0;
    background: var(--stage);
    overflow: hidden;
    cursor: pointer;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: scale 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .wall button:hover img {
    scale: 1.045;
  }
  .wall span {
    position: absolute;
    bottom: 0;
    left: 0;
    max-width: calc(100% - 0.6rem);
    padding: 0.55rem 0.85rem;
    background: var(--wall);
    color: var(--ink);
    font-size: clamp(1rem, 0.9rem + 0.4vw, 1.2rem);
    font-weight: 750;
    line-height: 1.2;
    text-align: left;
  }
  .wall button:is(:hover, :focus-visible) span {
    background: var(--main);
    color: var(--on-main);
  }
  .path {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 0;
    margin: 0 0 1.6rem;
    padding: 0;
    list-style: none;
  }
  .path li:not(:last-child)::after {
    content: '/';
    padding-inline: 0.5rem;
    color: var(--ink-soft);
  }
  .path button {
    min-height: 2.75rem;
    padding: 0;
    border: 0;
    background: none;
    color: var(--link);
    text-align: left;
    text-decoration: underline;
    cursor: pointer;
  }
  .ask {
    display: grid;
    gap: 1.4rem;
  }
  .answers {
    display: grid;
    gap: 0.6rem;
    align-content: start;
  }
  .answers button {
    min-height: 3.6rem;
    padding: 0.8rem 1.1rem;
    border: 1.5px solid var(--edge);
    background: var(--plate);
    font-size: 1.1rem;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
    cursor: pointer;
  }
  .answers button:hover {
    border-color: var(--main);
    background: var(--main);
    color: var(--on-main);
  }
  .found {
    border: 2px solid var(--ink);
  }
  .urgency {
    max-width: none;
    padding: 0.75rem 1.2rem;
    background: var(--good-tint);
    font-weight: 700;
  }
  .soon .urgency {
    background: var(--live-tint);
  }
  .now .urgency {
    background: var(--danger-tint);
    color: var(--danger);
  }
  .cause {
    padding: 1.4rem 1.2rem;
  }
  .cause > p:first-child {
    color: var(--ink-soft);
  }
  .why {
    max-width: 62ch;
    margin-top: 0.7rem;
    font-size: 1.08rem;
  }
  .who {
    display: grid;
    border-block: 1px solid var(--line);
  }
  section {
    padding: 1.1rem 1.2rem 1.3rem;
  }
  section + section {
    border-top: 1px solid var(--line);
  }
  h3 {
    margin-bottom: 0.4rem;
    font-size: 1.12rem;
    font-weight: 750;
  }
  .more a:not(:last-child)::after {
    content: ',';
  }
  .more a {
    margin-left: 0.35rem;
  }
  .more {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.8rem 1.6rem;
    padding: 1rem 1.2rem;
  }
  @media (min-width: 48rem) {
    .wall {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .who {
      grid-template-columns: 1fr 1fr;
    }
    section + section {
      border-top: 0;
      border-left: 1px solid var(--line);
    }
    .urgency,
    .cause,
    section,
    .more {
      padding-inline: 1.8rem;
    }
  }
  @media (min-width: 60rem) {
    .ask {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
      gap: 3rem;
    }
  }
  @media print {
    .path,
    .btn {
      display: none;
    }
  }
</style>
