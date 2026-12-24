<!--
  A multifunction meter on a drawn circuit. A touch on a terminal moves the
  lead that is active and hands over to the other one; two lists do the same
  for the keyboard and for a screen reader. Used by the fault cases and by the
  page of the meter.
-->
<script lang="ts">
  import { sceneMarkup } from '../../lib/draw/scene.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import type { Snippet } from 'svelte';
  import {
    type Dial,
    type HiddenFault,
    measure,
    type MeterReading,
    readingText,
    stateWith,
  } from '../../lib/meter.ts';
  import type { Lang } from '../../lib/site.ts';
  import { type Circuit, simulate, specOf } from '../../lib/sim/index.ts';

  interface Props {
    circuit: Circuit;
    fault: HiddenFault;
    on: string[];
    dials: Dial[];
    lang: Lang;
    t: Texts['meterUi'];
    onread?: (reading: MeterReading, a: string, b: string) => void;
    /* What the page puts under the controls of the meter. */
    children?: Snippet;
  }
  let { circuit, fault, on, dials, lang, t, onread, children }: Props = $props();

  // svelte-ignore state_referenced_locally
  let closed = $state<string[]>([...on]);
  // svelte-ignore state_referenced_locally
  let dial = $state<Dial>(dials[0]!);
  const refs = $derived(
    circuit.parts.flatMap((part) =>
      specOf(part).terminals.map((item) => ({
        ref: `${part.id}.${item.id}`,
        name: `${part.id} ${item.mark}`,
        x: part.x + item.x,
        y: part.y + item.y,
      })),
    ),
  );
  let red = $state('');
  let black = $state('');
  let turn = $state<'red' | 'black'>('red');
  $effect.pre(() => {
    if (!refs.some((item) => item.ref === red)) {
      red = refs[0]!.ref;
      black = refs[1]!.ref;
    }
  });

  const state_ = $derived(stateWith(circuit, closed));
  const scene = $derived(sceneMarkup(circuit, simulate(circuit, state_), { margin: 26 }));
  const reading = $derived(measure(circuit, state_, dial, red, black, fault));
  const text = $derived(readingText(reading, lang));
  const levers = $derived(
    circuit.parts.filter((part) => /^(switch1|switchTwoWay|mcb|rcd2|isolator)$/.test(part.type)),
  );
  const point = (ref: string) => refs.find((item) => item.ref === ref) ?? refs[0]!;
  $effect(() => onread?.(reading, red, black));

  function place(ref: string) {
    if (turn === 'red') red = ref;
    else black = ref;
    turn = turn === 'red' ? 'black' : 'red';
  }
  function flip(id: string) {
    closed = closed.includes(id) ? closed.filter((item) => item !== id) : [...closed, id];
  }
  const isOn = (id: string, type: string) =>
    /^(mcb|rcd2|isolator)$/.test(type) !== closed.includes(id);
</script>

<div class="meter sheet">
  <div class="drawing">
    <!-- The lists below do the same for the keyboard. -->
    <svg
      viewBox={`${scene.box.x} ${scene.box.y} ${scene.box.w} ${scene.box.h}`}
      role="img"
      aria-label={t.leads}
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own markup -->
      {@html scene.inner}
      {#each [{ ref: black, tone: 'black' }, { ref: red, tone: 'red' }] as lead (lead.tone)}
        {@const at = point(lead.ref)}
        <g class={`lead ${lead.tone}`} transform={`translate(${at.x} ${at.y})`}>
          <circle r="15" class="halo" />
          <path d="M0 0L16 -22" class="pin" />
          <path d="M16 -22L34 -46" class="grip" />
        </g>
      {/each}
      {#each refs as item (item.ref)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <circle cx={item.x} cy={item.y} r="20" class="hit" onclick={() => place(item.ref)} />
      {/each}
    </svg>
  </div>
  <div class="unit band">
    <div class="screen" aria-live="polite">
      <span>{t.dials[dial]}</span>
      <output>{text}</output>
      <small>{t.need[dial]}</small>
    </div>
    <div class="dials" role="group" aria-label={t.name}>
      {#each dials as item (item)}
        <button
          type="button"
          class="btn"
          aria-pressed={dial === item}
          onclick={() => (dial = item)}
        >
          {t.dials[item]}
        </button>
      {/each}
    </div>
    <p class="soft">{t.place}</p>
    <div class="leads">
      <label class:now={turn === 'red'}>
        <span><i class="red"></i>{t.red}</span>
        <select bind:value={red} onfocus={() => (turn = 'red')}>
          {#each refs as item (item.ref)}<option value={item.ref}>{item.name}</option>{/each}
        </select>
      </label>
      <label class:now={turn === 'black'}>
        <span><i class="black"></i>{t.black}</span>
        <select bind:value={black} onfocus={() => (turn = 'black')}>
          {#each refs as item (item.ref)}<option value={item.ref}>{item.name}</option>{/each}
        </select>
      </label>
    </div>
    {#if levers.length > 0}
      <div class="levers" role="group" aria-label={t.controls}>
        {#each levers as part (part.id)}
          <button
            type="button"
            class="btn"
            aria-pressed={isOn(part.id, part.type)}
            onclick={() => flip(part.id)}
          >
            {part.id}
            {isOn(part.id, part.type) ? t.on : t.off}
          </button>
        {/each}
      </div>
    {/if}
    {@render children?.()}
  </div>
</div>

<style>
  .meter {
    display: grid;
    overflow: hidden;
  }
  .drawing {
    display: grid;
    place-items: center;
    padding: 0.6rem;
    background: var(--board);
  }
  .drawing svg {
    display: block;
    width: 100%;
    height: auto;
    max-height: 32rem;
  }
  .hit {
    fill: transparent;
    cursor: crosshair;
  }
  .hit:hover {
    fill: var(--main);
    fill-opacity: 0.35;
  }
  .lead {
    --tone: #15191c;
  }
  .lead.red {
    --tone: #c8202f;
  }
  .halo {
    fill: var(--tone);
    fill-opacity: 0.18;
    stroke: var(--tone);
    stroke-width: 2.5;
  }
  .pin,
  .grip {
    stroke: var(--tone);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .grip {
    stroke-width: 10;
  }
  :global([data-theme='dark']) .lead.black {
    --tone: #dfe4e6;
  }
  .unit {
    display: grid;
    align-content: start;
    gap: 0.9rem;
    padding: 1.1rem;
  }
  .screen {
    display: grid;
    padding: 0.8rem 1rem;
    border-radius: var(--radius-low);
    background: #d7dfd2;
    color: #15191c;
  }
  .screen span {
    font-weight: 650;
  }
  output {
    font-family: var(--display);
    font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.2rem);
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.02em;
  }
  small {
    font-size: 0.9rem;
    line-height: 1.4;
  }
  .dials,
  .levers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .btn {
    padding-inline: 0.8rem;
  }
  .btn[aria-pressed='true'] {
    border-color: var(--main);
    background: var(--main);
    color: var(--on-main);
  }
  .levers .btn[aria-pressed='true'] {
    background: var(--band-high);
    color: var(--on-band);
  }
  p {
    font-size: var(--step-small);
  }
  .leads {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: end;
    gap: 0.7rem;
  }
  label span {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.93rem;
  }
  label.now span {
    font-weight: 700;
  }
  i {
    width: 0.8rem;
    height: 0.8rem;
    border: 2px solid var(--on-band);
    border-radius: 50%;
    background: #15191c;
  }
  i.red {
    background: #e0303f;
  }
  select {
    width: 100%;
    color: var(--ink);
  }
  @media (min-width: 60rem) {
    .meter {
      grid-template-columns: minmax(0, 1.5fr) minmax(20rem, 1fr);
    }
  }
</style>
