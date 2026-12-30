<!--
  Progress in a file: everything this browser remembers can be saved, opened
  in another one, or cleared. Opening shows what is inside before it replaces
  anything.
-->
<script lang="ts">
  import { download } from '../../lib/export.ts';
  import { fill, type Texts } from '../../lib/i18n.ts';
  import { backup, type Backup, parseBackup, restore } from '../../lib/storage.ts';

  interface Props {
    t: Texts['backup'];
  }
  let { t }: Props = $props();
  let found = $state.raw<Backup>();
  let note = $state('');

  const count = (file: Backup, key: string): number => {
    try {
      const value: unknown = JSON.parse(file.data[key] ?? 'null');
      return value && typeof value === 'object' ? Object.keys(value).length : 0;
    } catch {
      return 0;
    }
  };
  const inside = $derived(
    found &&
      fill(t.inside, {
        day: found.day,
        steps: count(found, 'obwodnik:course'),
        tasks: count(found, 'obwodnik:done'),
        cards: count(found, 'obwodnik:cards'),
        saved: count(found, 'obwodnik:saved'),
      }),
  );

  function save() {
    const file = backup();
    download(
      new Blob([JSON.stringify(file)], { type: 'application/json' }),
      `obwodnik-${file.day}.json`,
    );
    note = t.saved;
  }
  async function open(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    found = parseBackup(await file.text()) ?? undefined;
    note = found ? '' : t.foreign;
    input.value = '';
  }
  function replace() {
    if (found && restore(found)) location.reload();
    else note = t.failed;
  }
</script>

<div class="row">
  <button type="button" class="btn" onclick={save}>{t.save}</button>
  <label class="btn">
    {t.open}<input type="file" accept=".json,application/json" onchange={open} />
  </label>
</div>
<div role="status">
  {#if found}
    <p>{inside} {t.replaces}</p>
    <div class="row">
      <button type="button" class="btn btn-main" onclick={replace}>{t.replace}</button>
      <button type="button" class="btn" onclick={() => (found = undefined)}>{t.keep}</button>
    </div>
  {:else if note}
    <p>{note}</p>
  {/if}
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
    margin-top: 1rem;
  }
  label {
    position: relative;
    overflow: hidden;
    cursor: pointer;
  }
  label:focus-within {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  [role='status'] p {
    margin-top: 1rem;
  }
</style>
