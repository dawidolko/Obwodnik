<!--
  The opening of the home page: photographs of real devices in a row, and on
  the stage above them the chosen one as a model to turn.
-->
<script lang="ts">
  import type { Device } from '../../lib/device.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import Device3D from './Device3D.svelte';

  export interface Exhibit extends Device {
    href: string;
    photo: { src: string; page: string; author: string; licence: string; licenceUrl: string };
  }
  let {
    exhibits,
    t,
    words,
    authors,
  }: {
    exhibits: Exhibit[];
    t: Texts['model'];
    words: { devices: string; devicePage: string };
    authors: string;
  } = $props();

  let index = $state(0);
  const chosen = $derived(exhibits[index]!);
  const credit = $derived(t.photo.split(/\{author\}|\{licence\}/));
</script>

<div class="stage"><Device3D device={chosen} {t} /></div>
<div class="shelf">
  <p class="now">
    <strong>{chosen.name}</strong>
    <a href={chosen.href}>{words.devicePage}</a>
  </p>
  <ul aria-label={words.devices}>
    {#each exhibits as item, i (item.type)}
      <li>
        <button type="button" aria-pressed={i === index} onclick={() => (index = i)}>
          <img src={item.photo.src} alt="" width="240" height="180" decoding="async" />
          <span>{item.name}</span>
        </button>
      </li>
    {/each}
  </ul>
  <p class="credit">
    {credit[0]}<a href={chosen.photo.page}>{chosen.photo.author}</a>{credit[1]}<a
      href={chosen.photo.licenceUrl}
    >
      {chosen.photo.licence}
    </a>{credit[2]}. <a href={authors}>{t.authors}</a>
  </p>
</div>

<style>
  .now a {
    display: inline-flex;
    align-items: center;
    min-height: var(--control);
  }
  .stage {
    height: clamp(19rem, calc(100svh - 25.5rem), 35rem);
  }
  @media (max-width: 63.99rem) {
    .stage {
      height: 22rem;
    }
  }
  .shelf {
    grid-column: 1 / -1;
    min-width: 0;
  }
  .now {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.2rem 1.1rem;
    margin-bottom: 0.8rem;
  }
  .now strong {
    font-family: var(--display);
    font-size: 1.08rem;
    font-weight: 700;
  }
  a {
    color: inherit;
  }
  ul {
    display: grid;
    grid-auto-columns: minmax(10.4rem, 1fr);
    grid-auto-flow: column;
    gap: 0.8rem;
    margin: 0;
    padding: 4px;
    margin-inline: -4px;
    overflow-x: auto;
    scrollbar-color: var(--band-edge) transparent;
    list-style: none;
  }
  button {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 2px solid var(--band-line);
    border-radius: 10px;
    background: var(--band-high);
    color: var(--on-band);
    text-align: left;
    overflow: hidden;
    cursor: pointer;
    box-shadow: 0 3px 0 rgb(0 0 0 / 0.6);
    transition:
      border-color 0.2s,
      translate 0.08s;
  }
  button:hover {
    border-color: var(--on-band-soft);
  }
  button:active,
  button[aria-pressed='true'] {
    translate: 0 2px;
    box-shadow: 0 1px 0 rgb(0 0 0 / 0.6);
  }
  button[aria-pressed='true'] {
    border-color: var(--main);
  }
  img {
    display: block;
    width: 100%;
    height: 4.6rem;
    object-fit: cover;
    transition: scale 0.4s;
  }
  button:hover img {
    scale: 1.06;
  }
  span {
    position: relative;
    display: block;
    flex: 1;
    width: 100%;
    padding: 0.5rem 0.7rem 0.6rem;
    background: var(--band-high);
    font-size: 0.875rem;
    font-weight: 640;
    line-height: 1.25;
  }
  [aria-pressed='true'] span {
    background: var(--main);
    color: var(--on-main);
  }
  .credit {
    margin-top: 0.6rem;
    color: var(--on-band-soft);
    font-size: 0.88rem;
  }
</style>
