<!--
  The top of a part page: the device on its stage and, under it, the list of
  its terminals. Both share which terminal is pointed at.
-->
<script lang="ts">
  import type { Device } from '../../lib/device.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import Device3D from './Device3D.svelte';
  import Endings from './Endings.svelte';

  let { device, t }: { device: Device; t: Texts['model'] } = $props();
  let active = $state<string | null>(null);
</script>

<div class="part">
  <div class="ground">
    <div class="stage"><Device3D {device} {t} bind:active /></div>
  </div>
  <section class="list" aria-labelledby="terminals">
    <h2 id="terminals">{t.terminals}</h2>
    {#if device.endings.length > 0}
      <p>{t.choose}</p>
      <Endings endings={device.endings} bind:active />
    {:else}
      <p>{t.noTerminals}</p>
    {/if}
  </section>
</div>

<style>
  .ground {
    border-radius: var(--radius);
    background: radial-gradient(60% 75% at 50% 42%, #4a545c, var(--band-high) 62%, var(--band));
    overflow: hidden;
  }
  .stage {
    height: clamp(24rem, 62vh, 36rem);
    margin-inline: 1rem;
  }
  /* On a phone the model stays in sight while the list of terminals is read. */
  @media (max-width: 63.99rem) and (min-height: 40rem) {
    .ground {
      position: sticky;
      z-index: 2;
      top: 0.5rem;
    }
    .stage {
      height: 20rem;
    }
  }
  .list {
    margin-top: 1.6rem;
  }
  h2 {
    font-size: 1.35rem;
  }
  p {
    margin: 0.3rem 0 0.7rem;
    color: var(--ink-soft);
  }
</style>
