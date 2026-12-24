<!--
  Six calculators. Each shows its result and the formula with the visitor's
  numbers put in, so it can be repeated on paper. Commas and points both work.
-->
<script lang="ts">
  import {
    AMBIENT,
    CAPACITY_TABLE,
    COPPER,
    currentOf,
    dropOf,
    DROP_LIMIT,
    type Method,
    type Phases,
    ratingFor,
    sectionFor,
    U1,
    U3,
    yearlyCost,
  } from '../lib/calc.ts';
  import { tie } from '../lib/tie.ts';
  import { put } from '../lib/describe.ts';
  import { picture } from '../lib/draw/picture.ts';
  import type { Texts } from '../lib/i18n.ts';
  import {
    type BandColour,
    DIGIT_COLOURS,
    MULTIPLIERS,
    resistorValue,
    TOLERANCES,
  } from '../lib/resistor.ts';
  import type { Lang } from '../lib/site.ts';

  interface Props {
    lang: Lang;
    t: Texts['calculators'];
    price: number;
    /* One calculator alone, for a page about its question. */
    only?: 'section' | 'drop';
  }
  let { lang, t, price, only }: Props = $props();

  // svelte-ignore state_referenced_locally
  const locale = lang === 'pl' ? 'pl-PL' : 'en-GB';
  const show = (value: number, digits = 1) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);
  const money = (value: number) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      value,
    );
  const read = (value: string) => {
    const found = Number(value.trim().replace(/\s/g, '').replace(',', '.'));
    return Number.isFinite(found) && found > 0 ? found : NaN;
  };
  const fine = (...values: number[]) => values.every((value) => !Number.isNaN(value));
  const start = (value: number) => show(value, 4).replace(/\s/g, '');

  let power = $state({ watts: '2200', phases: 1 as Phases, cos: '1' });
  let drop = $state({ watts: '2200', metres: '20', mm2: 2.5, phases: 1 as Phases });
  let section = $state({ watts: '3000', metres: '15', method: 'conduit' as Method, ambient: 30 });
  // svelte-ignore state_referenced_locally
  let cost = $state({ watts: '60', hours: '5', days: '365', price: start(price) });
  let ohm = $state({
    find: 'amps' as 'volts' | 'amps' | 'ohms',
    volts: '9',
    amps: '0,02',
    ohms: '470',
  });
  let bands = $state<{
    first: BandColour;
    second: BandColour;
    by: BandColour;
    tolerance: BandColour;
  }>({
    first: 'yellow',
    second: 'violet',
    by: 'brown',
    tolerance: 'gold',
  });
  // svelte-ignore state_referenced_locally
  if (lang === 'en') ohm.amps = '0.02';

  const powerOut = $derived.by(() => {
    const watts = read(power.watts);
    const cos = read(power.cos);
    if (!fine(watts, cos) || cos > 1) return null;
    const amps = currentOf(watts, power.phases, cos);
    const rating = ratingFor(amps);
    return {
      answer: put(t.power.answer, { amps: show(amps, 2) }),
      extra: rating ? put(t.power.breaker, { rating }) : '',
      working:
        power.phases === 1
          ? `I = P / (U · cos φ) = ${show(watts, 2)} / (${U1} · ${show(cos, 2)}) = ${show(amps, 2)} A`
          : `I = P / (√3 · U · cos φ) = ${show(watts, 2)} / (${show(Math.sqrt(3), 2)} · ${U3} · ${show(cos, 2)}) = ${show(amps, 2)} A`,
    };
  });

  const dropOut = $derived.by(() => {
    const watts = read(drop.watts);
    const metres = read(drop.metres);
    if (!fine(watts, metres)) return null;
    const percent = dropOf(watts, metres, drop.mm2, drop.phases);
    const volts = drop.phases === 1 ? U1 : U3;
    return {
      answer: put(t.drop.answer, {
        percent: show(percent, 2),
        volts: show((percent / 100) * volts, 1),
      }),
      extra: percent <= DROP_LIMIT ? t.drop.good : t.drop.bad3,
      working: `ΔU% = ${drop.phases === 1 ? 200 : 100} · P · l / (γ · S · U²) = ${drop.phases === 1 ? 200 : 100} · ${show(watts, 2)} · ${show(metres, 2)} / (${COPPER} · ${show(drop.mm2)} · ${volts}²) = ${show(percent, 2)} %`,
    };
  });

  const sectionOut = $derived.by(() => {
    const watts = read(section.watts);
    const metres = read(section.metres);
    if (!fine(watts, metres)) return null;
    const found = sectionFor(watts, metres, section.method, section.ambient);
    if (!found) return { answer: t.section.none, extra: '', working: t.section.rule };
    return {
      answer: put(t.section.answer, { mm2: show(found.mm2), rating: found.rating }),
      extra: t.section.rule,
      working: `IB = ${show(watts, 2)} / ${U1} = ${show(found.amps, 1)} A ≤ In = ${found.rating} A ≤ Iz = ${show(found.capacity, 1)} A, ΔU = ${show(found.drop, 2)} %`,
    };
  });

  const costOut = $derived.by(() => {
    const [watts, hours, days, rate] = [cost.watts, cost.hours, cost.days, cost.price].map(
      read,
    ) as [number, number, number, number];
    if (!fine(watts, hours, days, rate) || hours > 24 || days > 366) return null;
    const year = yearlyCost(watts, hours, days, rate);
    return {
      answer: put(t.cost.answer, { year: money(year), month: money(year / 12) }),
      extra: '',
      working: `${show(watts / 1000, 3)} kW · ${show(hours, 2)} h · ${show(days)} · ${show(rate, 4)} = ${money(year)}`,
    };
  });

  const ohmOut = $derived.by(() => {
    let volts = read(ohm.volts);
    let amps = read(ohm.amps);
    let ohms = read(ohm.ohms);
    if (ohm.find === 'volts') {
      if (!fine(amps, ohms)) return null;
      volts = amps * ohms;
    } else if (ohm.find === 'amps') {
      if (!fine(volts, ohms)) return null;
      amps = volts / ohms;
    } else {
      if (!fine(volts, amps)) return null;
      ohms = volts / amps;
    }
    const [u, i, r] = [show(volts, 3), show(amps, 4), show(ohms, 3)];
    return {
      answer:
        ohm.find === 'volts'
          ? put(t.ohm.answerVolts, { value: u })
          : ohm.find === 'amps'
            ? put(t.ohm.answerAmps, { value: i })
            : put(t.ohm.answerOhms, { value: r }),
      extra: put(t.ohm.power, { watts: show(volts * amps, 3) }),
      working:
        ohm.find === 'volts'
          ? `U = I · R = ${i} · ${r} = ${u} V`
          : ohm.find === 'amps'
            ? `I = U / R = ${u} / ${r} = ${i} A`
            : `R = U / I = ${u} / ${i} = ${r} Ω`,
    };
  });

  const ohmsText = (value: number) =>
    value >= 1e6
      ? `${show(value / 1e6, 3)} MΩ`
      : value >= 1000
        ? `${show(value / 1000, 3)} kΩ`
        : `${show(value, 3)} Ω`;
  const bandsOut = $derived.by(() => {
    const value = resistorValue(bands.first, bands.second, bands.by);
    const tolerance = TOLERANCES[bands.tolerance]!;
    const digits = [bands.first, bands.second].map((band) => DIGIT_COLOURS.indexOf(band as never));
    return {
      answer: put(t.resistor.answer, { value: ohmsText(value), tolerance }),
      extra: put(t.resistor.range, {
        low: ohmsText(value * (1 - tolerance / 100)),
        high: ohmsText(value * (1 + tolerance / 100)),
      }),
      working: `${digits.join('')} · ${show(MULTIPLIERS[bands.by]!, 2)} Ω = ${ohmsText(value)}`,
    };
  });
  const resistorArt = $derived(
    picture({ id: '', type: 'resistor', x: 0, y: 0, params: { ohms: 470 } }).replace(
      /band-\w+/g,
      (() => {
        const order = [bands.first, bands.second, bands.by, bands.tolerance];
        let i = 0;
        return () => `band-${order[i++]}`;
      })(),
    ),
  );
  const word = (band: string) => t.bands[band as keyof typeof t.bands];
</script>

{#snippet output(result: { answer: string; extra: string; working: string } | null)}
  <div class="out" aria-live="polite">
    {#if result}
      <p class="answer">{tie(result.answer)}</p>
      {#if result.extra}<p>{tie(result.extra)}</p>{/if}
      <p class="working"><span>{t.working}:</span> {tie(result.working)}</p>
    {:else}
      <p>{t.bad}</p>
    {/if}
  </div>
{/snippet}

{#snippet system(value: Phases, change: (phases: Phases) => void)}
  <label>
    <span>{t.power.system}</span>
    <select {value} onchange={(event) => change(Number(event.currentTarget.value) as Phases)}>
      <option value={1}>{t.power.one}</option>
      <option value={3}>{t.power.three}</option>
    </select>
  </label>
{/snippet}

{#if !only}
  <section id="power" class="calc">
    <h2>{t.power.title}</h2>
    <p class="soft">{t.power.text}</p>
    <div class="fields">
      <label>
        <span>{t.power.watts} [W]</span><input inputmode="decimal" bind:value={power.watts} />
      </label>
      {@render system(power.phases, (phases) => (power.phases = phases))}
      <label>
        <span>{t.power.cos}</span>
        <input inputmode="decimal" bind:value={power.cos} aria-describedby="cos-hint" />
        <small id="cos-hint">{t.power.cosHint}</small>
      </label>
    </div>
    {@render output(powerOut)}
  </section>
{/if}
{#if only !== 'section'}
  <section id="drop" class="calc">
    <h2>{t.drop.title}</h2>
    <p class="soft">{t.drop.text}</p>
    <div class="fields">
      <label>
        <span>{t.power.watts} [W]</span><input inputmode="decimal" bind:value={drop.watts} />
      </label>
      <label>
        <span>{t.drop.length} [m]</span><input inputmode="decimal" bind:value={drop.metres} />
      </label>
      <label>
        <span>{t.drop.size}</span>
        <select bind:value={drop.mm2}>
          {#each CAPACITY_TABLE.wall as [mm2] (mm2)}<option value={mm2}>
              {show(mm2)} mm²
            </option>{/each}
        </select>
      </label>
      {@render system(drop.phases, (phases) => (drop.phases = phases))}
    </div>
    {@render output(dropOut)}
    <p class="note">{t.drop.note}</p>
  </section>
{/if}
{#if only !== 'drop'}
  <section id="section" class="calc">
    <h2>{t.section.title}</h2>
    <p class="soft">{t.section.text}</p>
    <div class="fields">
      <label>
        <span>{t.power.watts} [W]</span><input inputmode="decimal" bind:value={section.watts} />
      </label>
      <label>
        <span>{t.drop.length} [m]</span><input inputmode="decimal" bind:value={section.metres} />
      </label>
      <label>
        <span>{t.section.method}</span>
        <select bind:value={section.method}>
          <option value="conduit">{t.section.conduit}</option>
          <option value="wall">{t.section.wall}</option>
          <option value="insulated">{t.section.insulated}</option>
        </select>
      </label>
      <label>
        <span>{t.section.ambient}</span>
        <select bind:value={section.ambient}>
          {#each Object.keys(AMBIENT) as degrees (degrees)}
            <option value={Number(degrees)}>{degrees} °C</option>
          {/each}
        </select>
      </label>
    </div>
    {@render output(sectionOut)}
    <p class="note">{t.section.note}</p>
  </section>
{/if}
{#if !only}
  <section id="cost" class="calc">
    <h2>{t.cost.title}</h2>
    <p class="soft">{t.cost.text}</p>
    <div class="fields">
      <label>
        <span>{t.power.watts} [W]</span><input inputmode="decimal" bind:value={cost.watts} />
      </label>
      <label>
        <span>{t.cost.hours}</span><input inputmode="decimal" bind:value={cost.hours} />
      </label>
      <label><span>{t.cost.days}</span><input inputmode="numeric" bind:value={cost.days} /></label>
      <label>
        <span>{t.cost.price} [PLN]</span><input inputmode="decimal" bind:value={cost.price} />
      </label>
    </div>
    {@render output(costOut)}
    <p class="note">{t.cost.note}</p>
  </section>

  <section id="ohm" class="calc">
    <h2>{t.ohm.title}</h2>
    <p class="soft">{t.ohm.text}</p>
    <div class="fields">
      <label>
        <span>{t.ohm.find}</span>
        <select bind:value={ohm.find}>
          <option value="volts">{t.ohm.volts}</option>
          <option value="amps">{t.ohm.amps}</option>
          <option value="ohms">{t.ohm.ohms}</option>
        </select>
      </label>
      {#if ohm.find !== 'volts'}
        <label>
          <span>{t.ohm.volts} [V]</span><input inputmode="decimal" bind:value={ohm.volts} />
        </label>
      {/if}
      {#if ohm.find !== 'amps'}
        <label>
          <span>{t.ohm.amps} [A]</span><input inputmode="decimal" bind:value={ohm.amps} />
        </label>
      {/if}
      {#if ohm.find !== 'ohms'}
        <label>
          <span>{t.ohm.ohms} [Ω]</span><input inputmode="decimal" bind:value={ohm.ohms} />
        </label>
      {/if}
    </div>
    {@render output(ohmOut)}
  </section>

  <section id="resistor" class="calc">
    <h2>{t.resistor.title}</h2>
    <p class="soft">{t.resistor.text}</p>
    <svg viewBox="0 0 120 40" width="240" height="80" aria-hidden="true">
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html resistorArt}
    </svg>
    <div class="fields">
      <label>
        <span>{t.resistor.first}</span>
        <select bind:value={bands.first}>
          {#each DIGIT_COLOURS.slice(1) as band (band)}<option value={band}>
              {word(band)}
            </option>{/each}
        </select>
      </label>
      <label>
        <span>{t.resistor.second}</span>
        <select bind:value={bands.second}>
          {#each DIGIT_COLOURS as band (band)}<option value={band}>{word(band)}</option>{/each}
        </select>
      </label>
      <label>
        <span>{t.resistor.multiplier}</span>
        <select bind:value={bands.by}>
          {#each Object.keys(MULTIPLIERS) as band (band)}<option value={band}>
              {word(band)}
            </option>{/each}
        </select>
      </label>
      <label>
        <span>{t.resistor.tolerance}</span>
        <select bind:value={bands.tolerance}>
          {#each Object.keys(TOLERANCES) as band (band)}<option value={band}>
              {word(band)}
            </option>{/each}
        </select>
      </label>
    </div>
    {@render output(bandsOut)}
  </section>
{/if}

<style>
  input,
  select {
    width: 100%;
    font-variant-numeric: tabular-nums;
  }
  .calc {
    padding-block: 2rem;
    border-top: 1.5px solid var(--line);
  }
  .fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
    gap: 0.8rem 1rem;
    margin-top: 1rem;
    max-width: 60rem;
  }
  label span {
    display: block;
    margin-bottom: 0.2rem;
    font-size: 0.93rem;
    font-weight: 600;
  }
  small {
    display: block;
    margin-top: 0.25rem;
    color: var(--ink-soft);
    font-size: 0.83rem;
    line-height: 1.35;
  }
  .out {
    max-width: 60rem;
    min-height: 5.6rem;
    margin-top: 1rem;
    padding: 0.9rem 1.1rem;
    border: 1.5px solid var(--edge);
    border-radius: var(--radius);
    background: var(--plate);
  }
  .answer {
    font-size: 1.4rem;
    font-weight: 720;
    line-height: 1.3;
  }
  .working {
    margin-top: 0.35rem;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .working span {
    color: var(--ink-soft);
  }
  .note {
    max-width: 70ch;
    margin-top: 0.7rem;
    color: var(--ink-soft);
    font-size: 0.93rem;
  }
</style>
