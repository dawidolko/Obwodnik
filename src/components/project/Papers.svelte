<!--
  One paper of the project, ready to print: the plan with symbols, the
  single-line diagram, the table of circuits, the list of materials or the
  labels of the consumer unit.
-->
<script lang="ts">
  import { number } from '../../lib/describe.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import { circuitTable, materials } from '../../lib/project/papers.ts';
  import type { PointType, Project } from '../../lib/project/types.ts';
  import type { Lang } from '../../lib/site.ts';

  interface Props {
    project: Project;
    paper: keyof Texts['project']['papers'];
    svg: string;
    lang: Lang;
    t: Texts['project'];
  }
  let { project, paper, svg, lang, t }: Props = $props();
  const n = (value: number, digits = 1) => number(value, lang, digits);
  const cable = (text: string) => (lang === 'pl' ? text.replace('.', ',') : text);

  const table = $derived(circuitTable(project));
  const list = $derived(
    [...materials(project)].map(([key, count]) => {
      const [kind = '', a = '', b = ''] = key.split(':');
      const name =
        kind === 'cable'
          ? `YDYżo ${cable(a)} mm²`
          : kind === 'device'
            ? `${t.devices[a as 'mcb']}${a === 'lamps' ? '' : ` ${b}`}`
            : t.points[a as PointType];
      return { key, name, count: `${count} ${kind === 'cable' ? t.m : t.pcs}` };
    }),
  );
</script>

<div class="paper">
  <h2 class="name">{t.papers[paper]}<small>{project.name}</small></h2>
  {#if svg}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class={{ wide: paper === 'line' }} role="region" tabindex="0" aria-label={t.papers[paper]}>
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own markup -->
      {@html svg}
    </div>
  {:else if paper === 'table'}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="scroll" tabindex="0" role="region" aria-label={t.papers.table}>
      <table>
        <thead>
          <tr>
            {#each t.cols as col (col)}<th scope="col">{col}</th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each table as row (row.mark)}
            <tr>
              <th scope="row">{row.mark}</th>
              <td>{row.name}</td>
              <td>{row.points}</td>
              <td>{row.watts} W</td>
              <td>{row.device}</td>
              <td>{cable(row.cable)}</td>
              <td>{row.phase}</td>
              <td>{row.rcd || t.none}</td>
              <td>{n(row.metres)} m</td>
              <td>{n(row.drop)}%</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {:else if paper === 'materials'}
    <table class="narrow">
      <thead>
        <tr>
          {#each t.matCols as col (col)}<th scope="col">{col}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each list as row (row.key)}<tr><td>{row.name}</td><td>{row.count}</td></tr>{/each}
      </tbody>
    </table>
    <p class="soft">{t.waste}</p>
  {:else}
    <ul>
      {#each table as row (row.mark)}
        <li>
          <b>{row.mark}</b><span>{row.name}</span><small>
            {row.device}, {cable(row.cable)} mm²
          </small>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .paper {
    padding: 1.2rem;
  }
  .name {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.2rem 0.9rem;
    margin-bottom: 1rem;
  }
  .name small {
    color: var(--ink-soft);
    font-family: var(--text);
    font-size: 1rem;
    font-weight: 500;
    letter-spacing: 0;
  }
  .wide,
  .scroll {
    overflow-x: auto;
  }
  .wide > :global(svg) {
    min-width: 56rem;
  }
  div:not(.wide) > :global(svg) {
    max-height: 44rem;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
    line-height: 1.35;
  }
  .narrow {
    max-width: 38rem;
  }
  th,
  td {
    padding: 0.55rem 0.6rem;
    border-bottom: 1px solid var(--line);
    text-align: left;
    white-space: nowrap;
  }
  .narrow td {
    white-space: normal;
  }
  .soft {
    margin-top: 0.8rem;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    padding: 0.6rem;
    border: 1px dashed var(--edge);
    line-height: 1.3;
  }
  li b {
    font-size: 1.15rem;
  }
  /* The whole paper on the width of a sheet, nothing cut off at a scrollbar. */
  @media print {
    .paper {
      padding: 0;
    }
    .wide,
    .scroll {
      overflow: visible;
    }
    .wide > :global(svg) {
      min-width: 0;
    }
    th,
    td {
      padding: 0.3rem 0.35rem;
      font-size: 0.75rem;
      white-space: normal;
    }
    tr,
    li {
      break-inside: avoid;
    }
  }
</style>
