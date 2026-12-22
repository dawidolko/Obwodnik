<!--
  Keeping and passing on a circuit: named copies in this browser, a link that
  carries the whole circuit, files, print and ready examples.
-->
<script lang="ts">
  import { type BenchTexts, put } from '../../lib/describe.ts';
  import { download, pngBlob, svgBlob, svgFile } from '../../lib/export.ts';
  import { lessonById, solvedCircuit } from '../../lib/lessons.ts';
  import { encodeCircuit } from '../../lib/share.ts';
  import { readSaved, type Saved, writeSaved } from '../../lib/storage.ts';
  import Icon from './Icon.svelte';
  import type { BenchModel } from './model.svelte.ts';

  interface Props {
    model: BenchModel;
    t: BenchTexts;
    benchUrl: string;
    examples: { id: string; title: string }[];
  }
  let { model, t, benchUrl, examples }: Props = $props();

  let name = $state('');
  let saved = $state.raw<Saved[]>(readSaved());
  let url = $state('');

  function save(event: SubmitEvent) {
    event.preventDefault();
    const label = name.trim().slice(0, 60);
    if (!label) return;
    saved = [{ name: label, circuit: model.circuit }, ...saved.filter((x) => x.name !== label)];
    writeSaved(saved);
    model.say(put(t.bench.savedDone, { name: label }));
    name = '';
  }
  function forget(item: Saved) {
    saved = saved.filter((other) => other !== item);
    writeSaved(saved);
  }
  function open(circuit: Saved['circuit']) {
    model.load(circuit);
    model.say(t.bench.loaded);
  }
  function example(id: string) {
    const lesson = lessonById(id);
    if (lesson) open(solvedCircuit(lesson));
  }
  async function share() {
    url = `${new URL(benchUrl, location.href).href}#c=${await encodeCircuit(model.circuit)}`;
    try {
      await navigator.clipboard.writeText(url);
      model.say(t.bench.copied);
    } catch {
      model.say(t.bench.copyFailed);
    }
  }
  const file = () => svgFile(model.circuit, model.result, model.view);
  const saveSvg = () => download(svgBlob(file().text), 'obwodnik.svg');
  const savePng = async () => download(await pngBlob(file()), 'obwodnik.png');
  const empty = $derived(model.circuit.parts.length === 0);
</script>

{#if examples.length > 0}
  <label class="field">
    <span>{t.bench.examples}</span>
    <select
      onchange={(event) => {
        example(event.currentTarget.value);
        event.currentTarget.value = '';
      }}
    >
      <option value="">{t.bench.choose}</option>
      {#each examples as item (item.id)}
        <option value={item.id}>{item.title}</option>
      {/each}
    </select>
  </label>
{/if}

<h3>{t.bench.share}</h3>
<div class="row">
  <button type="button" class="btn" onclick={share} disabled={empty}>{t.bench.copyLink}</button>
  <button type="button" class="btn" onclick={saveSvg} disabled={empty}>{t.bench.exportSvg}</button>
  <button type="button" class="btn" onclick={savePng} disabled={empty}>{t.bench.exportPng}</button>
  <button type="button" class="btn" onclick={() => window.print()} disabled={empty}>
    {t.bench.print}
  </button>
</div>
{#if url}
  <label class="field">
    <span>{t.bench.linkLabel}</span>
    <input readonly value={url} onfocus={(event) => event.currentTarget.select()} />
  </label>
{/if}

<h3>{t.bench.save}</h3>
<form onsubmit={save} class="row">
  <label class="field grow">
    <span>{t.bench.saveName}</span>
    <input bind:value={name} maxlength="60" autocomplete="off" />
  </label>
  <button type="submit" class="btn" disabled={empty || !name.trim()}>{t.bench.saveNow}</button>
</form>
{#if saved.length === 0}
  <p class="soft small">{t.bench.savedNone}</p>
{:else}
  <ul>
    {#each saved as item (item.name)}
      <li>
        <span>{item.name}</span>
        <button type="button" class="btn" onclick={() => open(item.circuit)}>
          {t.bench.load}<span class="hidden-text">, {item.name}</span>
        </button>
        <button type="button" class="cut" onclick={() => forget(item)}>
          <Icon name="close" />
          <span class="hidden-text">{put(t.bench.removePart, { name: item.name })}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

{#if !model.locked}
  <p class="clear">
    <button type="button" class="btn" onclick={() => model.clear()} disabled={empty}>
      {t.bench.clear}
    </button>
  </p>
{/if}

<style>
  h3 {
    margin: 1.3rem 0 0.5rem;
    font-size: 1.05rem;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.5rem;
  }
  .grow {
    flex: 1 1 9rem;
  }
  .field {
    display: block;
    margin-top: 0.5rem;
  }
  .field span {
    display: block;
    font-size: 0.86rem;
    color: var(--ink-soft);
  }
  input,
  select {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.3rem 0.6rem;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius-low);
    background: var(--plate);
  }
  ul {
    list-style: none;
    padding: 0;
    margin-top: 0.6rem;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.3rem 0;
    border-bottom: 1px solid var(--line);
  }
  li > span {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .cut {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .clear {
    margin-top: 1.4rem;
  }
</style>
