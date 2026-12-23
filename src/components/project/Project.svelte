<!--
  The flat project: one window with five steps (plan, circuits, consumer unit,
  papers, trial) around the same data. It keeps history, saves on the device,
  opens links and files, and shows the rules beside the work.
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { SOURCES } from '../../lib/content/sources.ts';
  import { number, put } from '../../lib/describe.ts';
  import { download, svgBlob } from '../../lib/export.ts';
  import type { Texts } from '../../lib/i18n.ts';
  import {
    autoCircuits,
    balance,
    boardOf,
    boardWires,
    phaseLoad,
    rowsOf,
  } from '../../lib/project/circuits.ts';
  import {
    currents,
    FAULT_KINDS,
    type FaultKind,
    hide,
    probe,
    REST,
    settle,
    type Trial,
  } from '../../lib/project/live.ts';
  import { circuitTable, planPaper, singleLine } from '../../lib/project/papers.ts';
  import {
    addOpening,
    addPoint,
    addRoom,
    moveWall,
    preset,
    PRESET_IDS,
    presetName,
    snap,
    toWall,
    zoneOf,
  } from '../../lib/project/plan.ts';
  import { check, RULES } from '../../lib/project/rules.ts';
  import {
    fromLink,
    loadProject,
    readProject,
    saveProject,
    toLink,
  } from '../../lib/project/store.ts';
  import {
    type Line,
    type Phase,
    POINT_TYPES,
    type PointType,
    type Project,
    ROOM_KINDS,
    SPECS,
  } from '../../lib/project/types.ts';
  import type { Lang } from '../../lib/site.ts';
  import Board3D from './Board3D.svelte';
  import BoardView from './BoardView.svelte';
  import Papers from './Papers.svelte';
  import Plan, { type Grab } from './Plan.svelte';

  let { lang, t }: { lang: Lang; t: Texts['project'] } = $props();
  const say = (pair: readonly [string, string]) => pair[lang === 'pl' ? 0 : 1];
  const n = (value: number, digits = 1) => number(value, lang, digits);

  type Step = keyof Texts['project']['steps'];
  const STEPS = Object.keys(untrack(() => t.steps)) as Step[];
  const ICONS: Record<Step, string> = {
    plan: 'M3 3.5h16v15H3zM10.5 3.5v6.5M10.5 14v4.5M10.5 10H19',
    circuits: 'M3 6h5v5H3zM14 13h5v5h-5zM5.5 11v3a3 3 0 0 0 3 3H14M8 8.5h5a3 3 0 0 1 3 3V13',
    board: 'M4 3h14v16H4zM7 7v5M11 7v5M15 7v5M7 15.5h8',
    papers: 'M5 2.5h8l4 4v13H5zM8 10h6M8 13.5h6',
    trial: 'M12 2.5L5 12.5h5l-1 7 7-10h-5z',
  };
  type Tool = PointType | 'door' | 'window' | null;
  type Paper = keyof Texts['project']['papers'];

  const fresh = (id: string) => autoCircuits(preset(id, lang), t.names);
  let project = $state.raw<Project>(untrack(() => fresh('flat2')));
  let past = $state.raw<Project[]>([]);
  let future = $state.raw<Project[]>([]);
  let step = $state<Step>('plan');
  let tool = $state<Tool>(null);
  let picked = $state.raw<Grab | null>(null);
  let line = $state<string>('');
  let device = $state('');
  let deep = $state(false);
  let wire = $state(0);
  let paper = $state<Paper>('plan');
  let note = $state('');
  let trial = $state.raw<Trial>(REST);
  let testing = $state(false);
  let probed = $state('');
  let guess = $state<FaultKind>('short');
  let ready = $state(false);
  let plan = $state<Plan>();
  let file = $state<HTMLInputElement>();

  const findings = $derived(check(project));
  const badPoints = $derived(findings.flatMap((item) => item.points));
  const board = $derived(boardOf(project));
  const wires = $derived(boardWires(project));
  const table = $derived(circuitTable(project));
  const load = $derived(phaseLoad(project));
  const amps = $derived(currents(project, trial));
  const point = $derived(
    picked?.kind === 'point' ? project.points.find((item) => item.id === picked!.id) : undefined,
  );
  const room = $derived(
    picked?.kind === 'room' || picked?.kind === 'wall'
      ? project.rooms.find((item) => item.id === picked!.id)
      : undefined,
  );
  const opening = $derived(
    picked?.kind === 'opening'
      ? project.openings.find((item) => item.id === picked!.id)
      : undefined,
  );
  const reading = $derived.by(() => {
    const at = project.points.find((item) => item.id === probed);
    return at && probe(project, trial, at);
  });
  const paperSvg = $derived(
    paper === 'plan' ? planPaper(project, lang) : paper === 'line' ? singleLine(project, lang) : '',
  );
  /* A paper as a file carries its own colours, since the page's styles stay behind. */
  const PRINTED =
    '.pp-room,.pp-box,.pp-gap{fill:#fff;stroke:#15191c;stroke-width:2.5}.pp-room{stroke-width:9}.pp-room.outside{stroke-width:3;stroke-dasharray:12 8}.window{fill:#a9c8dc}.pp-line,.pp-thin,.pp-bus,.p-line,.p-thick{fill:none;stroke:#15191c;stroke-width:2}.pp-mark .p-line{stroke-width:5.5}.pp-bus{stroke-width:6}.p-thick{stroke-width:7}.p-dot,.pp-board{fill:#15191c}.pp-tub{fill:#f5f6f5;stroke:#15191c}text{font-family:sans-serif;font-size:14px;text-anchor:middle}.pp-name{font-size:19px;font-weight:bold}.p-text{font-size:27px}.start{text-anchor:start}';
  const saveSvg = () =>
    download(svgBlob(paperSvg.replace('>', `><style>${PRINTED}</style>`)), `obwodnik-${paper}.svg`);
  const saveFile = () =>
    download(new Blob([JSON.stringify(project)], { type: 'application/json' }), 'obwodnik.json');

  /* One entry of history for each finished change; a drag counts as one. */
  let base: Project | null = null;
  function change(next: Project, live = false) {
    if (next === project) return;
    if (live) base ??= project;
    else {
      past = [...past.slice(-60), base ?? project];
      base = null;
      future = [];
    }
    project = next;
  }
  function drop() {
    if (base) past = [...past.slice(-60), base];
    if (base) future = [];
    base = null;
  }
  function undo() {
    const last = past.at(-1);
    if (!last) return;
    future = [project, ...future];
    past = past.slice(0, -1);
    project = last;
  }
  function redo() {
    const [next, ...rest] = future;
    if (!next) return;
    past = [...past, project];
    future = rest;
    project = next;
  }
  function open(next: Project) {
    change(next);
    picked = null;
    trial = REST;
    line = next.lines[0]?.id ?? '';
    requestAnimationFrame(() => plan?.fit());
  }

  onMount(() => {
    const code = /^#p=(.+)$/.exec(location.hash)?.[1];
    const wanted = /^#(circuits|board|papers|trial)$/.exec(location.hash)?.[1];
    if (wanted) step = wanted as Step;
    void (async () => {
      const sent = code ? await fromLink(code) : null;
      if (code) {
        history.replaceState(null, '', location.pathname);
        if (!sent) note = t.bad;
      }
      const old = sent ?? loadProject();
      if (old) project = old;
      line = project.lines[0]?.id ?? '';
      ready = true;
      requestAnimationFrame(() => plan?.fit());
    })();
  });
  $effect(() => {
    const now = project;
    if (!ready) return;
    const later = setTimeout(() => saveProject(now), 300);
    return () => clearTimeout(later);
  });
  function keys(event: KeyboardEvent) {
    if ((event.target as Element).closest('input, select, textarea')) return;
    const mod = event.ctrlKey || event.metaKey;
    if (mod && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    } else if (event.key === 'Escape') tool = null;
    else if ((event.key === 'Delete' || event.key === 'Backspace') && step === 'plan') remove();
  }

  async function share() {
    const url = `${location.origin}${location.pathname}#p=${await toLink(project)}`;
    try {
      await navigator.clipboard.writeText(url);
      note = t.copied;
    } catch {
      note = url;
    }
  }
  async function read(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    try {
      const next = readProject(JSON.parse((await input.files?.[0]?.text()) ?? ''));
      if (!next) throw new Error('refused');
      open(next);
    } catch {
      note = t.bad;
    }
    input.value = '';
  }

  const patchPoint = (id: string, patch: object, live = false) =>
    change(
      {
        ...project,
        points: project.points.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      },
      live,
    );
  const patchLine = (id: string, patch: Partial<Line>) =>
    change({
      ...project,
      lines: project.lines.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });

  function drag(grab: Grab, x: number, y: number) {
    if (step !== 'plan') return;
    picked = grab;
    if (grab.kind === 'point') {
      const type = project.points.find((item) => item.id === grab.id)!.type;
      patchPoint(grab.id, toWall(project, type, x, y), true);
    } else if (grab.kind === 'wall')
      change(
        moveWall(
          project,
          grab.id,
          grab.side,
          grab.side === 'left' || grab.side === 'right' ? x : y,
        ),
        true,
      );
    else if (grab.kind === 'opening')
      change(
        {
          ...project,
          openings: project.openings.map((item) =>
            item.id === grab.id
              ? { ...item, ...(item.upright ? { y: snap(y) } : { x: snap(x) }) }
              : item,
          ),
        },
        true,
      );
  }
  function place(x: number, y: number) {
    if (!tool) return;
    const made =
      tool === 'door' || tool === 'window'
        ? addOpening(project, tool, x, y)
        : addPoint(project, tool, x, y);
    change(made.project);
    picked = { kind: tool === 'door' || tool === 'window' ? 'opening' : 'point', id: made.id };
  }
  function pick(grab: Grab | null) {
    note = '';
    if (step === 'circuits' && grab?.kind === 'point') {
      const item = project.points.find((x) => x.id === grab.id)!;
      if (SPECS[item.type].wired)
        patchPoint(item.id, { circuit: item.circuit === line ? undefined : line });
      return;
    }
    if (step === 'trial') {
      if (grab?.kind !== 'point') return;
      if (testing) probed = grab.id;
      else
        act({
          ...trial,
          on: trial.on.includes(grab.id)
            ? trial.on.filter((id) => id !== grab.id)
            : [...trial.on, grab.id],
        });
      return;
    }
    picked = grab;
  }
  function remove() {
    if (!picked) return;
    const { id } = picked;
    if (picked.kind === 'point')
      change({ ...project, points: project.points.filter((item) => item.id !== id) });
    else if (picked.kind === 'opening')
      change({ ...project, openings: project.openings.filter((item) => item.id !== id) });
    else if (project.rooms.length > 1)
      change({ ...project, rooms: project.rooms.filter((item) => item.id !== id) });
    picked = null;
  }
  function addLine() {
    const id = `c${Math.max(0, ...project.lines.map((item) => Number(item.id.slice(1)))) + 1}`;
    change({
      ...project,
      lines: [
        ...project.lines,
        {
          id,
          kind: 'sockets',
          name: t.names.sockets,
          curve: 'B',
          rating: 16,
          mm2: 2.5,
          phase: 'L1',
          rcd: 1,
        },
      ],
    });
    line = id;
  }
  function shift(id: string, by: -1 | 1) {
    const own = project.lines.find((item) => item.id === id)!;
    const group = project.lines.filter((item) => item.rcd === own.rcd);
    const other = group[group.indexOf(own) + by];
    if (!other) return;
    change({
      ...project,
      lines: project.lines.map((item) => (item === own ? other : item === other ? own : item)),
    });
  }

  const nameOf = (id?: string) => project.lines.find((item) => item.id === id)?.name ?? '';
  function act(next: Trial) {
    const out = settle(project, next);
    trial = out.trial;
    const trip = out.trips[0];
    const heavy = Object.entries(phaseNow(out.trial)).find(([, value]) => value > project.main);
    note = trip
      ? trip.cause === 'short'
        ? put(t.tripShort, { name: nameOf(trip.line) })
        : trip.cause === 'leak'
          ? put(t.tripLeak, { n: trip.rcd! })
          : put(t.tripOverload, { name: nameOf(trip.line), a: n(trip.amps!, 0) })
      : heavy
        ? put(t.main2, { p: heavy[0], a: n(heavy[1]), m: project.main })
        : '';
  }
  function phaseNow(now: Trial) {
    const flow = currents(project, now);
    const sum = { L1: 0, L2: 0, L3: 0 };
    for (const item of project.lines)
      for (const p of item.phase === 'all' ? (['L1', 'L2', 'L3'] as const) : [item.phase])
        sum[p] += flow[item.id]!;
    return sum;
  }
  function lever(id: string) {
    const own = project.lines.find((item) => item.id === id)!;
    const off = trial.off.includes(id) || trial.offRcd.includes(own.rcd);
    act({
      ...trial,
      off: off ? trial.off.filter((x) => x !== id) : [...trial.off, id],
      offRcd: off ? trial.offRcd.filter((x) => x !== own.rcd) : trial.offRcd,
    });
  }
  function hideFault() {
    testing = true;
    probed = '';
    act({ on: [], off: [], offRcd: [], hidden: hide(project, Math.random) });
  }
  function solve() {
    if (trial.hidden?.point === probed && trial.hidden.kind === guess) {
      trial = REST;
      testing = false;
      note = t.yes;
    } else note = t.no;
  }
  const ruleCount = Object.keys(RULES).length;

  /* With a mouse a symbol can also be carried from the palette onto the plan. */
  let carried = $state.raw<{ type: PointType; x: number; y: number } | null>(null);
  function take(event: PointerEvent, type: PointType) {
    if (event.pointerType !== 'mouse' || event.button > 0) return;
    carried = { type, x: event.clientX, y: event.clientY };
  }
  function carry(event: PointerEvent) {
    if (carried) carried = { ...carried, x: event.clientX, y: event.clientY };
  }
  function release(event: PointerEvent) {
    const spot = carried && plan?.placeAt(event.clientX, event.clientY);
    if (carried && spot) {
      tool = carried.type;
      place(spot.x, spot.y);
      tool = null;
    }
    carried = null;
  }

  /* Drawing the route of a circuit: every point on the way joins it. */
  function trace(id: string) {
    const item = project.points.find((x) => x.id === id)!;
    if (SPECS[item.type].wired && item.circuit !== line && line)
      patchPoint(id, { circuit: line }, true);
  }
</script>

<svelte:window onkeydown={keys} onpointermove={carry} onpointerup={release} />
{#if carried}
  <svg
    class="carried"
    viewBox="-24 -24 48 48"
    aria-hidden="true"
    style:left={`${carried.x}px`}
    style:top={`${carried.y}px`}
  >
    <use href={`#mark-${carried.type}`} x="-24" y="-24" width="48" height="48" />
  </svg>
{/if}

<div class="project">
  <div class="bar band">
    <div class="seg steps" role="group" aria-label={t.stepsLabel}>
      {#each STEPS as id (id)}
        <button
          type="button"
          class="btn"
          aria-pressed={step === id}
          onclick={() => ((step = id), (tool = null), (note = ''))}
        >
          <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
            <path d={ICONS[id]} />
          </svg>
          {t.steps[id]}
        </button>
      {/each}
    </div>
    <div class="acts">
      <button
        type="button"
        class="btn btn-icon"
        aria-label={t.undo}
        disabled={past.length === 0}
        onclick={undo}
      >
        <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
          <path d="M8 4L3.5 8.5 8 13M4 8.5h9a5 5 0 0 1 0 10H9" />
        </svg>
      </button>
      <button
        type="button"
        class="btn btn-icon"
        aria-label={t.redo}
        disabled={future.length === 0}
        onclick={redo}
      >
        <svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true">
          <path d="M14 4l4.5 4.5L14 13M18 8.5H9a5 5 0 0 0 0 10h4" />
        </svg>
      </button>
      <select
        aria-label={t.open_}
        value=""
        onchange={(event) => {
          const id = event.currentTarget.value;
          event.currentTarget.value = '';
          if (id) open(fresh(id));
        }}
      >
        <option value="">{t.start}</option>
        {#each PRESET_IDS as id (id)}<option value={id}>{presetName(id, lang)}</option>{/each}
      </select>
      <button type="button" class="btn file" onclick={share}>{t.share}</button>
      <button type="button" class="btn file" onclick={saveFile}>{t.save}</button>
      <button type="button" class="btn file" onclick={() => file?.click()}>{t.load}</button>
      <input bind:this={file} type="file" accept="application/json" hidden onchange={read} />
    </div>
  </div>

  <div class="work {step}">
    {#if step === 'plan'}
      <div class="tools" role="group" aria-label={t.add}>
        <button
          type="button"
          class="tool"
          aria-pressed={tool === null}
          onclick={() => (tool = null)}
        >
          <svg viewBox="0 0 22 22" aria-hidden="true">
            <path d="M5 3l11 8-5 1 3 6-2.5 1-3-6L5 16z" />
          </svg>
          <span>{t.move}</span>
        </button>
        {#each POINT_TYPES as type (type)}
          <button
            type="button"
            class="tool"
            aria-pressed={tool === type}
            onclick={() => (tool = type)}
            onpointerdown={(event) => take(event, type)}
          >
            <svg viewBox="-24 -24 48 48" aria-hidden="true">
              <use href={`#mark-${type}`} x="-24" y="-24" width="48" height="48" />
            </svg>
            <span>{t.points[type]}</span>
          </button>
        {/each}
        <button
          type="button"
          class="tool"
          aria-pressed={tool === 'door'}
          onclick={() => (tool = 'door')}
        >
          <svg viewBox="0 0 22 22" aria-hidden="true">
            <path d="M3 19h16M6 19V4l9 3v12" />
          </svg><span>{t.door}</span>
        </button>
        <button
          type="button"
          class="tool"
          aria-pressed={tool === 'window'}
          onclick={() => (tool = 'window')}
        >
          <svg viewBox="0 0 22 22" aria-hidden="true">
            <path d="M4 4h14v14H4zM11 4v14M4 11h14" />
          </svg><span>{t.window}</span>
        </button>
        <button
          type="button"
          class="tool"
          onclick={() => {
            const made = addRoom(project, t.kinds.bedroom);
            change(made.project);
            picked = { kind: 'room', id: made.id };
            tool = null;
            plan?.fit();
          }}
        >
          <svg viewBox="0 0 22 22" aria-hidden="true">
            <path d="M3 3h16v16H3zM11 7v8M7 11h8" />
          </svg><span>{t.room}</span>
        </button>
      </div>
    {/if}
    <div class="canvas">
      {#if step === 'board'}
        {#if deep}
          <Board3D
            {project}
            wires={wires.slice(0, wire + 1)}
            label={t.three3d}
            names={{ left: t.turnLeft, right: t.turnRight, failed: t.no3d }}
          />
        {:else}
          <BoardView
            {project}
            {device}
            wire={wires[wire]}
            label={t.steps.board}
            onpick={(id) => (device = id)}
            onshift={shift}
          />
        {/if}
      {:else if step === 'papers'}
        <Papers {project} {paper} svg={paperSvg} {lang} {t} />
      {:else}
        <Plan
          bind:this={plan}
          {project}
          {lang}
          label={t.steps[step]}
          names={{ zoomIn: t.zoomIn, zoomOut: t.zoomOut, fit: t.fit, points: t.points }}
          selected={step === 'plan' && picked
            ? [picked.id]
            : step === 'trial' && testing && probed
              ? [probed]
              : []}
          line={step === 'circuits' ? line : undefined}
          cables={step === 'circuits'}
          trial={step === 'trial' ? trial : undefined}
          walls={step === 'plan' && tool === null}
          placing={tool !== null}
          bad={step === 'trial' ? [] : badPoints}
          onplace={place}
          onpick={pick}
          ondrag={step === 'plan' ? drag : undefined}
          ondrop={drop}
          ontrace={step === 'circuits' ? trace : undefined}
        />
      {/if}
    </div>

    <div class="side">
      <p class="note" aria-live="polite">
        {note ||
          (step === 'plan'
            ? tool
              ? put(t.addTip, {
                  name: tool === 'door' ? t.door : tool === 'window' ? t.window : t.points[tool],
                })
              : t.planTip
            : step === 'circuits'
              ? t.circuitTip
              : step === 'board'
                ? t.boardTip
                : step === 'trial'
                  ? testing
                    ? t.testerTip
                    : t.trialTip
                  : t.limit)}
      </p>
      {#if step === 'plan'}
        {#if point}
          <section>
            <h2>{t.points[point.type]}</h2>
            <label>
              <span>{t.height}</span><input
                type="number"
                min="0"
                max="300"
                step="5"
                value={point.z}
                onchange={(event) =>
                  patchPoint(point.id, {
                    z: Math.min(300, Math.max(0, Number(event.currentTarget.value) || 0)),
                  })}
              />
            </label>
            {#if zoneOf(project, point)}<p class="warn">
                {put(t.zone, { n: zoneOf(project, point)! })}
              </p>{/if}
            <button type="button" class="btn" onclick={remove}>{t.remove}</button>
          </section>
        {:else if room}
          <section>
            <h2>{room.name}</h2>
            <label>
              <span>{t.name}</span><input
                type="text"
                maxlength="40"
                value={room.name}
                onchange={(event) =>
                  change({
                    ...project,
                    rooms: project.rooms.map((item) =>
                      item.id === room.id ? { ...item, name: event.currentTarget.value } : item,
                    ),
                  })}
              />
            </label>
            <label>
              <span>{t.kind}</span>
              <select
                value={room.kind}
                onchange={(event) =>
                  change({
                    ...project,
                    rooms: project.rooms.map((item) =>
                      item.id === room.id
                        ? { ...item, kind: event.currentTarget.value as 'hall' }
                        : item,
                    ),
                  })}
              >
                {#each ROOM_KINDS as kind (kind)}<option value={kind}>
                    {t.kinds[kind]}
                  </option>{/each}
              </select>
            </label>
            <div class="pair">
              <label>
                <span>{t.width}</span><input
                  type="number"
                  min="90"
                  max="1500"
                  step="5"
                  value={room.w}
                  onchange={(event) =>
                    change(
                      moveWall(
                        project,
                        room.id,
                        'right',
                        room.x + Number(event.currentTarget.value),
                      ),
                    )}
                />
              </label>
              <label>
                <span>{t.depth}</span><input
                  type="number"
                  min="90"
                  max="1500"
                  step="5"
                  value={room.h}
                  onchange={(event) =>
                    change(
                      moveWall(
                        project,
                        room.id,
                        'bottom',
                        room.y + Number(event.currentTarget.value),
                      ),
                    )}
                />
              </label>
            </div>
            <button type="button" class="btn" onclick={remove}>{t.remove}</button>
          </section>
        {:else if opening}
          <section>
            <h2>{t[opening.kind]}</h2>
            <label>
              <span>{t.width}</span><input
                type="number"
                min="30"
                max="400"
                step="5"
                value={opening.w}
                onchange={(event) =>
                  change({
                    ...project,
                    openings: project.openings.map((item) =>
                      item.id === opening.id
                        ? {
                            ...item,
                            w: Math.min(400, Math.max(30, Number(event.currentTarget.value) || 80)),
                          }
                        : item,
                    ),
                  })}
              />
            </label>
            <button type="button" class="btn" onclick={remove}>{t.remove}</button>
          </section>
        {:else}<p class="soft">{t.zones}</p>{/if}
      {:else if step === 'circuits'}
        <div class="row">
          <button
            type="button"
            class="btn btn-main"
            onclick={() => {
              change(autoCircuits(project, t.names));
              line = 'c1';
            }}
          >
            {t.auto}
          </button>
          <button type="button" class="btn" onclick={addLine}>{t.newLine}</button>
        </div>
        <div class="pair">
          <label>
            <span>{t.supply}</span>
            <select
              value={project.phases}
              onchange={(event) =>
                change(
                  autoCircuits(
                    { ...project, phases: Number(event.currentTarget.value) as 1 | 3 },
                    t.names,
                  ),
                )}
            >
              <option value={1}>{t.one}</option><option value={3}>{t.three}</option>
            </select>
          </label>
          <label>
            <span>{t.main}</span>
            <select
              value={project.main}
              onchange={(event) => change({ ...project, main: Number(event.currentTarget.value) })}
            >
              {#each [16, 20, 25, 32, 40] as a (a)}<option value={a}>{a} A</option>{/each}
            </select>
          </label>
        </div>
        <ul class="lines">
          {#each project.lines as item (item.id)}
            {@const row = table.find((x) => x.mark === board.find((d) => d.line === item.id)?.id)}
            <li class={{ now: item.id === line }}>
              <button
                type="button"
                class="head"
                aria-expanded={item.id === line}
                onclick={() => (line = item.id)}
              >
                <b>{row?.mark}</b><span>{item.name}</span><small>
                  {put(t.loadNow, { w: row?.watts ?? 0, a: n(row?.amps ?? 0) })}
                </small>
              </button>
              {#if item.id === line}
                <div class="fields">
                  <label>
                    <span>{t.name}</span><input
                      type="text"
                      maxlength="40"
                      value={item.name}
                      onchange={(event) => patchLine(item.id, { name: event.currentTarget.value })}
                    />
                  </label>
                  <label>
                    <span>{t.breaker}</span><select
                      value={item.rating}
                      onchange={(event) =>
                        patchLine(item.id, { rating: Number(event.currentTarget.value) })}
                    >
                      {#each [6, 10, 16, 20, 25, 32] as a (a)}<option value={a}>B{a}</option>{/each}
                    </select>
                  </label>
                  <label>
                    <span>{t.cable}</span><select
                      value={item.mm2}
                      onchange={(event) =>
                        patchLine(item.id, { mm2: Number(event.currentTarget.value) })}
                    >
                      {#each [1.5, 2.5, 4, 6] as a (a)}<option value={a}>{n(a)} mm²</option>{/each}
                    </select>
                  </label>
                  <label>
                    <span>{t.phase}</span><select
                      value={item.phase}
                      disabled={project.phases === 1}
                      onchange={(event) =>
                        patchLine(item.id, { phase: event.currentTarget.value as Phase })}
                    >
                      {#each ['L1', 'L2', 'L3', 'all'] as p (p)}<option value={p}>
                          {p === 'all' ? 'L1-L3' : p}
                        </option>{/each}
                    </select>
                  </label>
                  <label>
                    <span>{t.rcd}</span><select
                      value={item.rcd}
                      onchange={(event) =>
                        patchLine(item.id, { rcd: Number(event.currentTarget.value) })}
                    >
                      <option value={0}>{t.none}</option>{#each [1, 2, 3, 4] as g (g)}<option
                          value={g}
                        >
                          {put(t.group, { n: g })}
                        </option>{/each}
                    </select>
                  </label>
                  <p class="soft">{put(t.far, { m: n(row?.metres ?? 0), p: n(row?.drop ?? 0) })}</p>
                  <button
                    type="button"
                    class="btn"
                    onclick={() =>
                      change({
                        ...project,
                        lines: project.lines.filter((x) => x.id !== item.id),
                        points: project.points.map((x) =>
                          x.circuit === item.id ? { ...x, circuit: undefined } : x,
                        ),
                      })}
                  >
                    {t.remove}
                  </button>
                </div>
              {/if}
            </li>
          {/each}
        </ul>
        {#if project.phases === 3}
          <dl class="phases">
            {#each Object.entries(load) as [p, watts] (p)}
              <div>
                <dt>{p}</dt>
                <dd>
                  <meter min="0" max={project.main * 230} value={watts}></meter>
                  {n(watts / 230, 0)} A
                </dd>
              </div>
            {/each}
          </dl>
          <button type="button" class="btn" onclick={() => change(balance(project))}>
            L1 = L2 = L3
          </button>
        {/if}
      {:else if step === 'board'}
        {@const own = board.find((item) => item.id === device)}
        <div class="choices" role="group" aria-label={t.steps.board}>
          <button type="button" class="btn" aria-pressed={!deep} onclick={() => (deep = false)}>
            {t.flat}
          </button>
          <button type="button" class="btn" aria-pressed={deep} onclick={() => (deep = true)}>
            {t.three3d}
          </button>
        </div>
        <p>
          <b>
            {put(t.modules, {
              n: board.reduce((sum, item) => sum + item.modules, 0),
              r: rowsOf(board).length,
            })}
          </b>
        </p>
        {#if own}
          <section>
            <h2>{own.id}: {t.devices[own.kind]}</h2>
            <p>{own.label}{own.line ? `, ${nameOf(own.line)}` : ''}</p>
            {#if own.line}
              <div class="row">
                <button type="button" class="btn" onclick={() => shift(own.line!, -1)}>
                  {t.left}
                </button>
                <button type="button" class="btn" onclick={() => shift(own.line!, 1)}>
                  {t.right}
                </button>
              </div>
            {/if}
          </section>
        {/if}
        <section>
          <h2>{t.wires}</h2>
          <p class="soft">{put(t.wire, { n: wire + 1, all: wires.length })}</p>
          {#if wires[wire]}
            {@const w = wires[wire]!}
            <p class="big"><b>{w.from}</b> → <b>{w.to}</b><br />{w.cores}, {n(w.mm2)} mm²</p>
          {/if}
          <div class="row">
            <button type="button" class="btn" disabled={wire === 0} onclick={() => (wire -= 1)}>
              {t.prevWire}
            </button>
            <button
              type="button"
              class="btn btn-main"
              disabled={wire >= wires.length - 1}
              onclick={() => (wire += 1)}
            >
              {t.nextWire}
            </button>
          </div>
        </section>
      {:else if step === 'papers'}
        <div class="choices" role="group" aria-label={t.steps.papers}>
          {#each Object.entries(t.papers) as [id, name] (id)}
            <button
              type="button"
              class="btn"
              aria-pressed={paper === id}
              onclick={() => (paper = id as Paper)}
            >
              {name}
            </button>
          {/each}
        </div>
        <div class="row">
          <button type="button" class="btn btn-main" onclick={() => print()}>{t.print}</button>
          {#if paperSvg}
            <button type="button" class="btn" onclick={saveSvg}>{t.svg}</button>
          {/if}
        </div>
        <h2>{t.keep}</h2>
        <div class="row">
          <button type="button" class="btn" onclick={share}>{t.share}</button>
          <button type="button" class="btn" onclick={saveFile}>{t.save}</button>
          <button type="button" class="btn" onclick={() => file?.click()}>{t.load}</button>
        </div>
      {:else}
        <div class="row">
          {#if !testing}
            <button
              type="button"
              class="btn btn-main"
              onclick={() =>
                act({
                  ...REST,
                  on: project.points
                    .filter(
                      (item) =>
                        item.type === 'switch1' ||
                        item.type === 'switch2' ||
                        item.type === 'hob' ||
                        item.type === 'washer',
                    )
                    .map((item) => item.id),
                })}
            >
              {t.onAll}
            </button>
          {/if}
          <button type="button" class="btn" onclick={() => act({ ...trial, on: [] })}>
            {t.offAll}
          </button>
          <button type="button" class="btn" onclick={hideFault}>{t.hide}</button>
          <button
            type="button"
            class="btn"
            aria-pressed={testing}
            onclick={() => (testing = !testing)}
          >
            {t.tester}
          </button>
        </div>
        {#if testing && reading}
          <dl class="screen">
            <div>
              <dt>{t.ln}</dt>
              <dd>{reading.ln} V</dd>
            </div>
            <div>
              <dt>{t.lpe}</dt>
              <dd>{reading.lpe} V</dd>
            </div>
            <div>
              <dt>{t.pe}</dt>
              <dd>{reading.pe === undefined ? t.broken : `${n(reading.pe)} Ω`}</dd>
            </div>
            <div>
              <dt>{t.iso}</dt>
              <dd>{reading.iso >= 500 ? '> 500' : n(reading.iso, 2)} MΩ</dd>
            </div>
          </dl>
          {#if trial.hidden}
            <label>
              <span>{t.guess}</span><select bind:value={guess}>
                {#each FAULT_KINDS as kind (kind)}<option value={kind}>
                    {t.faults[kind]}
                  </option>{/each}
              </select>
            </label>
            <button type="button" class="btn btn-main" onclick={solve}>OK</button>
          {/if}
        {/if}
        <h2>{t.state}</h2>
        <ul class="flow">
          {#each project.lines as item (item.id)}
            {@const off = trial.off.includes(item.id) || trial.offRcd.includes(item.rcd)}
            <li class={{ off }}>
              <button
                type="button"
                class="lever"
                aria-pressed={!off}
                aria-label={`${item.name}, ${item.curve}${item.rating}`}
                onclick={() => lever(item.id)}
              >
                <i></i>
              </button>
              <span>{item.name}</span><b>{off ? '0' : n(amps[item.id] ?? 0)} / {item.rating} A</b>
              <span
                class="fill"
                style:--part={off ? 0 : Math.min(1, (amps[item.id] ?? 0) / item.rating)}
              ></span>
            </li>
          {/each}
        </ul>
      {/if}
      {#if step === 'plan' || step === 'circuits'}
        <section class="rules">
          <h2>{t.rules}{findings.length > 0 ? ` (${findings.length})` : ''}</h2>
          {#if findings.length === 0}<p class="ok">{put(t.rulesOk, { n: ruleCount })}</p>{/if}
          {#each findings as item, i (item.rule + item.line + i)}
            {@const rule = RULES[item.rule]}
            <details class={rule.level}>
              <summary>
                {say(rule.title)}{item.line
                  ? `: ${nameOf(item.line)}`
                  : item.points.length > 1
                    ? ` (${item.points.length})`
                    : ''}
              </summary>
              <p>{say(rule.why)}</p>
              <p>
                <a href={SOURCES[rule.source].url}>{t.source}: {SOURCES[rule.source].publisher}</a>
              </p>
            </details>
          {/each}
        </section>
      {/if}
      {#if step !== 'papers'}<p class="soft small">{t.limit}</p>{/if}
    </div>
  </div>
</div>

<style>
  .project {
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--plate);
    overflow: hidden;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.6rem;
  }
  .steps,
  .acts {
    display: flex;
    gap: 0.4rem;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(4rem, 1fr));
    gap: 2px;
    width: 100%;
  }
  .bar .steps .btn {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    min-width: 0;
    padding: 0.45rem 0;
    font-size: 0.68rem;
    letter-spacing: -0.01em;
  }
  .bar .file {
    display: none;
  }
  .bar .btn {
    flex: none;
    padding-inline: 0.85rem;
    white-space: nowrap;
  }
  .bar .btn-icon {
    padding: 0;
  }
  .acts {
    width: 100%;
  }
  .acts select {
    flex: 1;
    border-color: var(--band-edge);
    background-color: var(--band-high);
    color: var(--on-band);
    --chevron: url('/icons/chevron-light.svg');
  }
  .work {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .canvas {
    min-width: 0;
    height: 54svh;
    min-height: 20rem;
  }
  .papers .canvas {
    height: auto;
  }
  .tools {
    display: flex;
    gap: 0.35rem;
    padding: 0.5rem;
    overflow-x: auto;
    border-bottom: 1px solid var(--line);
  }
  .tool {
    flex: none;
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.2rem;
    width: 5.6rem;
    min-height: 4.4rem;
    padding: 0.4rem 0.2rem;
    border: 1.5px solid transparent;
    border-radius: var(--radius-low);
    background: none;
    font-size: 0.8rem;
    line-height: 1.2;
    cursor: pointer;
  }
  .tool:hover {
    background: var(--tint);
  }
  .tool[aria-pressed='true'] {
    border-color: var(--ink);
    background: var(--main);
    color: var(--on-main);
    --ink: #15191c;
    --plate: #ffffff;
  }
  .tool svg {
    width: 2rem;
    height: 2rem;
    overflow: hidden;
  }
  .carried {
    position: fixed;
    z-index: 40;
    width: 3rem;
    height: 3rem;
    translate: -50% -50%;
    overflow: visible;
    pointer-events: none;
  }
  svg > path {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    padding: 1rem;
    border-top: 1px solid var(--line);
  }
  .side > * {
    flex: none;
  }
  .note {
    min-height: 3rem;
    padding: 0.6rem 0.8rem;
    border-radius: var(--radius-low);
    background: var(--tint);
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  .side h2 {
    font-size: 1.02rem;
  }
  section {
    display: grid;
    gap: 0.6rem;
    justify-items: start;
  }
  label {
    display: block;
    width: 100%;
  }
  label span {
    font-size: 0.9rem;
    font-weight: 600;
  }
  .side :is(input, select) {
    width: 100%;
  }
  .pair,
  .fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
    width: 100%;
  }
  .fields {
    padding: 0.7rem;
  }
  .fields > label:first-child,
  .fields > p,
  .fields > .btn {
    grid-column: 1 / -1;
  }
  .row,
  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem 0.5rem;
  }
  .side .btn {
    padding-inline: 0.9rem;
  }
  .side .btn[aria-pressed='true'] {
    background: var(--main);
    color: var(--on-main);
  }
  .small {
    font-size: 0.9rem;
    line-height: 1.45;
  }
  .warn {
    color: var(--danger);
    font-weight: 650;
  }
  .ok {
    color: var(--good);
    font-weight: 600;
  }
  .lines,
  .flow {
    display: grid;
    gap: 0.35rem;
    padding: 0;
    list-style: none;
  }
  .lines li {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-low);
  }
  .lines li.now {
    border-color: var(--ink);
  }
  .head {
    display: grid;
    grid-template-columns: 2.2rem 1fr auto;
    gap: 0.4rem;
    align-items: center;
    width: 100%;
    min-height: 2.75rem;
    padding: 0.4rem 0.7rem;
    border: 0;
    background: none;
    text-align: left;
    line-height: 1.3;
    cursor: pointer;
  }
  .now .head {
    background: var(--tint);
  }
  .phases {
    display: grid;
    gap: 0.2rem;
  }
  .phases div {
    display: grid;
    grid-template-columns: 2rem 1fr;
  }
  dd {
    margin: 0;
  }
  meter {
    width: 60%;
    height: 0.9rem;
    vertical-align: middle;
  }
  details {
    width: 100%;
    border-left: 4px solid var(--accent);
    padding: 0.2rem 0.8rem;
    background: var(--plate-low);
  }
  details.error {
    border-color: var(--danger);
  }
  summary {
    min-height: 2.75rem;
    padding-block: 0.55rem;
    font-weight: 600;
    line-height: 1.4;
    cursor: pointer;
  }
  details p {
    padding-bottom: 0.5rem;
    line-height: 1.5;
  }
  .screen {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4rem 1rem;
    padding: 0.8rem 1rem;
    border-radius: var(--radius-low);
    background: #d7dfd2;
    color: #15191c;
  }
  .screen dt {
    font-size: 0.85rem;
  }
  .screen dd {
    font-size: 1.25rem;
    font-weight: 700;
  }
  .flow li {
    display: grid;
    grid-template-columns: 2.75rem 1fr auto;
    gap: 0 0.6rem;
    align-items: center;
    line-height: 1.3;
  }
  .fill {
    grid-column: 2 / -1;
    height: 5px;
    border-radius: 3px;
    background: linear-gradient(90deg, var(--main) calc(var(--part) * 100%), var(--line) 0);
  }
  .lever {
    grid-row: span 2;
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .lever i {
    width: 1.3rem;
    height: 2.2rem;
    border: 2px solid var(--ink);
    border-radius: 4px;
    background: linear-gradient(var(--main) 50%, var(--plate) 50%);
  }
  .off .lever i {
    background: linear-gradient(var(--plate) 50%, var(--ink-soft) 50%);
  }
  @media (max-width: 21.5rem) {
    .steps {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  @media (min-width: 64rem) {
    .bar {
      flex-wrap: nowrap;
    }
    .steps {
      display: flex;
      width: auto;
    }
    .bar .steps .btn {
      display: inline-flex;
      gap: 0.5rem;
      padding-inline: 0.85rem;
      font-size: 1rem;
    }
    .acts {
      width: auto;
    }
    .acts select {
      flex: none;
      width: 10.6rem;
    }
    .work {
      grid-template-columns: minmax(0, 1fr) 22rem;
      height: calc(100svh - 18rem);
      min-height: 32rem;
    }
    .work.plan {
      grid-template-columns: 12.6rem minmax(0, 1fr) 22rem;
    }
    .canvas {
      height: 100%;
      overflow: auto;
    }
    .papers .canvas {
      height: 100%;
    }
    .steps svg {
      display: none;
    }
    .tools {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-auto-rows: max-content;
      align-content: start;
      border: 0;
      border-right: 1px solid var(--line);
      overflow: hidden auto;
    }
    .tool {
      width: auto;
    }
    .side {
      border: 0;
      border-left: 1px solid var(--line);
      overflow-y: auto;
    }
  }
  @media (min-width: 88rem) {
    .bar .file {
      display: inline-flex;
    }
    .steps svg {
      display: block;
    }
  }
  @media print {
    .bar,
    .side {
      display: none;
    }
    .project {
      border: 0;
    }
    .work,
    .canvas {
      display: block;
      height: auto !important;
      overflow: visible;
    }
  }
</style>
