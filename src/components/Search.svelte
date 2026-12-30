<!--
  The search field and its results in groups. The question lives in the
  address, so a result page can be shared and the back button works. The list
  is fetched once, when the page opens.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { type Entry, type Kind, KINDS, prepare, type Ready, search } from '../lib/search';

  interface Props {
    index: string;
    t: {
      label: string;
      hint: string;
      count: string;
      none: string;
      failed: string;
      examples: string[];
      kinds: Record<Kind, string>;
      try: string;
    };
  }
  const { index, t }: Props = $props();
  let entries = $state.raw<Ready[]>([]);
  let question = $state('');
  let failed = $state(false);

  const found = $derived(search(entries, question));
  const groups = $derived(
    KINDS.map((kind) => ({ kind, items: found.filter((entry: Entry) => entry.k === kind) }))
      .filter(({ items }) => items.length)
      .sort((a, b) => found.indexOf(a.items[0]!) - found.indexOf(b.items[0]!)),
  );
  const asked = $derived(question.trim().length > 1);

  onMount(async () => {
    question = new URLSearchParams(location.search).get('q') ?? '';
    try {
      const answer = await fetch(index);
      if (!answer.ok) throw new Error(String(answer.status));
      entries = prepare((await answer.json()) as Entry[]);
    } catch {
      failed = true;
    }
  });

  function ask(value: string) {
    question = value;
    const address = new URL(location.href);
    if (value.trim()) address.searchParams.set('q', value.trim());
    else address.searchParams.delete('q');
    history.replaceState(history.state, '', address);
  }
  const short = (text: string) => (text.length > 150 ? `${text.slice(0, 147).trimEnd()}...` : text);
</script>

<form role="search" onsubmit={(event) => event.preventDefault()}>
  <label for="site-search">{t.label}</label>
  <input
    id="site-search"
    type="search"
    autocomplete="off"
    enterkeyhint="search"
    value={question}
    oninput={(event) => ask(event.currentTarget.value)}
  />
</form>

{#if failed}
  <p class="state">{t.failed}</p>
{:else if !asked}
  <div class="state">
    <p>{t.hint}</p>
    <ul class="examples" aria-label={t.try}>
      {#each t.examples as example (example)}
        <li><button type="button" class="btn" onclick={() => ask(example)}>{example}</button></li>
      {/each}
    </ul>
  </div>
{:else if entries.length}
  <p class="state" role="status">
    {found.length ? t.count.replace('{n}', String(found.length)) : t.none}
  </p>
{/if}

{#if asked}
  {#each groups as group (group.kind)}
    <section aria-labelledby={`found-${group.kind}`}>
      <h2 id={`found-${group.kind}`}>{t.kinds[group.kind]}</h2>
      <ul class="found">
        {#each group.items as item (item.u + item.n)}
          <li>
            <a href={item.u}>{item.n}</a>
            {#if item.x}<p>{short(item.x)}</p>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/each}
{/if}

<style>
  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 650;
  }
  input {
    width: 100%;
    max-width: 46rem;
    min-height: 3.6rem;
    padding: 0.6rem 1rem;
    border: 2px solid var(--ink);
    border-radius: 0;
    background: var(--plate);
    color: var(--ink);
    font: inherit;
    font-size: 1.3rem;
  }
  .state {
    margin-top: 1.2rem;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .examples {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 0.8rem;
  }
  section {
    display: grid;
    gap: 0.4rem 2.4rem;
    margin-top: 1.8rem;
    padding-top: 1rem;
    border-top: 2px solid var(--ink);
  }
  h2 {
    font-size: 1.25rem;
    font-weight: 800;
  }
  .found li {
    padding-block: 0.7rem;
    border-bottom: 1px solid var(--line);
  }
  .found li:first-child {
    padding-top: 0.1rem;
  }
  .found a {
    font-size: 1.1rem;
    font-weight: 700;
  }
  .found p {
    max-width: 74ch;
    margin-top: 0.15rem;
    color: var(--ink-soft);
  }
  @media (min-width: 60rem) {
    section {
      grid-template-columns: 13rem minmax(0, 1fr);
    }
  }
</style>
