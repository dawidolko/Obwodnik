<!--
  The measurement page: a circuit to choose, a fault drawn at random that
  nobody can see, the meter, and a report the visitor fills in and judges. A
  reading goes into the row it was taken for. The check compares the verdicts
  with the requirements and only then says what the fault was.
  pick: The first case is the same for everybody, so the page looks the same before it wakes up.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { put } from '../../lib/describe.ts';
  import type { Both } from '../../lib/drills/types.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import { DIALS, type MeterReading, readingText } from '../../lib/meter.ts';
  import {
    LIMITS,
    PASSES,
    type ReportRow,
    rowOf,
    stationCircuit,
    STATIONS,
  } from '../../lib/report.ts';
  import { specOf, splitRef } from '../../lib/sim/index.ts';
  import type { Lang } from '../../lib/site.ts';
  import Meter from './Meter.svelte';

  interface Props {
    lang: Lang;
    t: Texts['meterPage'];
    meterTexts: Texts['meterUi'];
  }
  let { lang, t, meterTexts }: Props = $props();
  const say = (pair: Both) => pair[lang === 'pl' ? 0 : 1];

  interface Entry {
    text: string;
    pass: boolean;
    verdict: '' | 'good' | 'bad';
  }
  let at = $state(0);
  let pick = $state(1);
  let round = $state(0);
  let entries = $state<Record<string, Entry>>({});
  let last = $state.raw<{ reading: MeterReading; a: string; b: string } | null>(null);
  let message = $state('');
  let checked = $state(false);
  let place = $state('');
  let author = $state('');
  let day = $state('');

  const station = $derived(STATIONS[at]!);
  const hidden = $derived(station.cases[pick]!);
  const circuit = $derived(stationCircuit(station));
  const missing = $derived(station.rows.filter((row) => !entries[row.id]?.verdict).length);
  const right = (row: ReportRow) => {
    const entry = entries[row.id];
    return entry !== undefined && (entry.verdict === 'good') === entry.pass;
  };
  const wrong = $derived(station.rows.filter((row) => !right(row)).length);
  const fits = $derived(station.rows.every((row) => entries[row.id]?.verdict === 'good'));

  const mark = (ref: string) => {
    const [id, terminal] = splitRef(ref);
    const part = circuit.parts.find((item) => item.id === id);
    const found = part && specOf(part).terminals.find((item) => item.id === terminal);
    return `${id} ${found?.mark ?? terminal}`;
  };

  function draw(next = at) {
    const { cases } = STATIONS[next]!;
    let chosen = Math.floor(Math.random() * cases.length);
    if (next === at && chosen === pick) chosen = (chosen + 1) % cases.length;
    at = next;
    pick = chosen;
    round += 1;
    entries = {};
    checked = false;
    message = '';
  }
  onMount(() => {
    day = new Date().toLocaleDateString(lang === 'pl' ? 'pl-PL' : 'en-GB');
    draw(0);
  });

  function save() {
    if (!last) return;
    const row = rowOf(station, last.reading.dial, last.a, last.b);
    if (!row) {
      message = t.noRow;
      return;
    }
    const text = readingText(last.reading, lang);
    entries[row.id] = {
      text,
      pass: PASSES[row.limit](last.reading),
      verdict: entries[row.id]?.verdict ?? '',
    };
    checked = false;
    message = put(t.saved, { what: say(row.what), value: text });
  }
  function judge(row: ReportRow, verdict: 'good' | 'bad') {
    const entry = entries[row.id];
    if (entry) entries[row.id] = { ...entry, verdict };
    checked = false;
  }
</script>

<div class="room">
  <div class="top">
    <div class="stations" role="group" aria-label={t.station}>
      {#each STATIONS as item, i (item.id)}
        <button type="button" class="btn" aria-pressed={at === i} onclick={() => draw(i)}>
          {say(item.name)}
        </button>
      {/each}
    </div>
    <button type="button" class="btn btn-main" onclick={() => draw()}>{t.fresh}</button>
  </div>
  <p class="about">{say(station.about)} {t.freshNote}</p>

  {#key round}
    <Meter
      {circuit}
      fault={hidden.fault}
      on={station.on}
      dials={DIALS}
      {lang}
      t={meterTexts}
      onread={(reading, a, b) => (last = { reading, a, b })}
    >
      <button type="button" class="btn btn-main save" onclick={save}>{t.save}</button>
      <p class="said" aria-live="polite">{message}</p>
    </Meter>
  {/key}

  <section class="sheet report" aria-labelledby="report-title">
    <div class="head">
      <h2 id="report-title">{t.report}</h2>
      <p class="for-print">
        {t.place}: {place || say(station.name)}. {t.date}: {day}. {t.by}: {author}
      </p>
      <div class="fields">
        <label><span>{t.place}</span><input bind:value={place} maxlength="60" /></label>
        <label><span>{t.by}</span><input bind:value={author} maxlength="60" /></label>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th scope="col">{t.what}</th>
          <th scope="col">{t.points}</th>
          <th scope="col">{t.limit}</th>
          <th scope="col">{t.value}</th>
          <th scope="col">{t.verdict}</th>
        </tr>
      </thead>
      <tbody>
        {#each station.rows as row (row.id)}
          {@const entry = entries[row.id]}
          <tr class={{ ok: checked && right(row), no: checked && !right(row) }}>
            <th scope="row">{say(row.what)}</th>
            <td data-label={t.points}>
              {meterTexts.dials[row.dial]}: {mark(row.a)}, {mark(row.b)}
            </td>
            <td data-label={t.limit}>{say(LIMITS[row.limit])}</td>
            <td data-label={t.value}><b>{entry?.text ?? '–'}</b></td>
            <td data-label={t.verdict}>
              <span class="verdict" role="group" aria-label={`${t.verdict}: ${say(row.what)}`}>
                {#each ['good', 'bad'] as const as verdict (verdict)}
                  <button
                    type="button"
                    class="btn"
                    disabled={!entry}
                    aria-pressed={entry?.verdict === verdict}
                    onclick={() => judge(row, verdict)}
                  >
                    {t[verdict]}
                  </button>
                {/each}
              </span>
              <span class="for-print">{entry?.verdict ? t[entry.verdict] : ''}</span>
              {#if checked}<small>{right(row) ? t.ok : t.wrong}</small>{/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
    <div class="foot">
      {#if missing > 0}
        <p>{put(t.left, { n: missing })}</p>
      {:else if !checked}
        <button type="button" class="btn btn-main" onclick={() => (checked = true)}>
          {t.check}
        </button>
      {/if}
      <div aria-live="polite">
        {#if checked && missing === 0}
          <p class={['final', wrong === 0 ? 'good' : 'bad']}>
            {wrong === 0 ? t.allRight : put(t.someWrong, { n: wrong })}
          </p>
          {#if wrong === 0}
            <p>
              {put(t.truth, { name: say(hidden.name) })}
              {put(t.result, { state: fits ? t.fit : t.unfit })}.
            </p>
          {/if}
        {/if}
      </div>
      <button type="button" class="btn print" onclick={() => window.print()}>{t.print}</button>
      <p class="soft">{t.training}</p>
    </div>
  </section>
</div>

<style>
  .room {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.2rem;
  }
  .top,
  .stations {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .top {
    justify-content: space-between;
  }
  .stations .btn[aria-pressed='true'],
  .verdict .btn[aria-pressed='true'] {
    background: var(--band-high);
    color: var(--on-band);
  }
  .save {
    justify-self: start;
  }
  .said {
    min-height: 1.6em;
    font-size: var(--step-small);
  }
  .report {
    padding: 1.2rem;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 0.8rem 2rem;
    margin-bottom: 1rem;
  }
  .fields {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }
  .fields label span {
    display: block;
    font-size: 0.93rem;
  }
  .for-print {
    display: none;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    line-height: 1.35;
  }
  th,
  td {
    padding: 0.6rem;
    border-bottom: 1px solid var(--line);
    text-align: left;
  }
  tbody th {
    font-weight: 620;
  }
  td b {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .verdict {
    display: inline-flex;
    gap: 0.35rem;
  }
  .verdict .btn {
    padding-inline: 0.7rem;
  }
  td small {
    display: block;
    margin-top: 0.3rem;
    font-size: 0.9rem;
    font-weight: 650;
  }
  .ok small {
    color: var(--good);
  }
  .no small {
    color: var(--danger);
  }
  .no {
    background: var(--tint);
  }
  .foot {
    display: grid;
    justify-items: start;
    gap: 0.7rem;
    margin-top: 1rem;
  }
  .final {
    font-weight: 700;
  }
  .final.good {
    color: var(--good);
  }
  .final.bad {
    color: var(--danger);
  }
  @media (max-width: 47.99rem) {
    .fields,
    .fields label,
    .fields input {
      width: 100%;
    }
    thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    table,
    tbody {
      display: block;
    }
    tr {
      display: grid;
      padding: 0.6rem;
      border: 1px solid var(--line);
      border-radius: var(--radius-low);
    }
    tr + tr {
      margin-top: 0.6rem;
    }
    tbody th,
    td {
      padding: 0.2rem 0;
      border: 0;
    }
    td {
      display: grid;
      grid-template-columns: 7rem minmax(0, 1fr);
      gap: 0.5rem;
      align-items: center;
    }
    td::before {
      content: attr(data-label);
      color: var(--ink-soft);
    }
    td small {
      grid-column: 2;
    }
  }
  @media print {
    .top,
    .about,
    .room > :global(.meter),
    .fields,
    .verdict,
    .foot > :not(.soft) {
      display: none;
    }
    .for-print {
      display: inline;
    }
  }
</style>
