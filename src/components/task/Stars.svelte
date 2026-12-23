<!--
  Up to three stars for a task, read as a sentence by a screen reader.
-->
<script lang="ts">
  let { n, label }: { n: number; label: string } = $props();
</script>

<span role="img" aria-label={label}>
  {#each [1, 2, 3] as i (i)}
    <svg viewBox="0 0 22 22" width="22" height="22" class={{ on: i <= n }} aria-hidden="true">
      <path d="M11 2.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L11 16l-5.4 2.9 1.1-6.1L2.2 8.6l6.1-.8z" />
    </svg>
  {/each}
</span>

<style>
  span {
    display: inline-flex;
    gap: 2px;
  }
  path {
    fill: none;
    stroke: var(--edge);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .on path {
    fill: var(--main);
    stroke: var(--ink);
  }
</style>
