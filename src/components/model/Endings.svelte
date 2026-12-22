<!--
  The terminals of a device as a list: the mark, the name and what to connect.
  Pointing at one or choosing it shows its place on the model.
-->
<script lang="ts">
  import type { Ending } from '../../lib/device.ts';

  let { endings, active = $bindable(null) }: { endings: Ending[]; active?: string | null } =
    $props();
</script>

<ul>
  {#each endings as item (item.id)}
    <li>
      <button
        type="button"
        class:active={active === item.id}
        onpointerenter={(event) => {
          if (event.pointerType === 'mouse') active = item.id;
        }}
        onpointerleave={(event) => {
          if (event.pointerType === 'mouse') active = null;
        }}
        onfocus={() => (active = item.id)}
        onblur={() => (active = null)}
        onclick={() => (active = item.id)}
      >
        <b>{item.mark}</b>
        <span><strong>{item.name}.</strong> {item.connects}</span>
      </button>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 0.15rem 1.5rem;
    padding: 0;
    list-style: none;
  }
  button {
    display: flex;
    align-items: flex-start;
    gap: 0.8rem;
    width: 100%;
    min-height: 3.2rem;
    padding: 0.55rem 0.6rem;
    border: 0;
    border-radius: var(--radius-low);
    background: none;
    text-align: left;
    line-height: 1.45;
    cursor: pointer;
  }
  button.active {
    background: var(--tint);
  }
  b {
    flex: none;
    display: grid;
    place-items: center;
    min-width: 2.1rem;
    height: 2.1rem;
    padding: 0 0.35rem;
    border-radius: 6px;
    background: var(--main);
    color: var(--on-main);
    font-weight: 760;
    line-height: 1;
  }
  strong {
    display: block;
    font-weight: 680;
  }
</style>
