/*
 * The state of one bench: the circuit with its undo history, the running
 * simulation, what is picked and selected, and the last thing said aloud.
 * Components only call its methods; all rules live in the pure modules.
 * load: Replaces everything and starts from rest, as when a circuit is opened.
 * take: Trips and damage are explained until the device is reset or replaced.
 * run: The clock ticks only while a timer runs or a breaker heats up.
 * selected: One part or one wire. Several chosen parts live in `several`, so whatever asks for the one selected
 * thing sees none; `chosen` gives the parts in both cases. Selecting anything lets go of the group.
 * corner: Which hand-set corner of the selected wire is being worked on.
 * gathering: Choosing several parts without the Shift key: a tap adds or takes away, a drag draws a frame.
 * emptied: Counts the changes that take their own button off the page; the board then takes the focus over.
 * push: A rail holds its device within a short way, so a step that changed nothing is tried again longer.
 * tapTerminal: First terminal, then second: a wire. The same terminal twice: never mind.
 */
import { endName, put, refText, type BenchTexts, partName } from '../../lib/describe.ts';
import { cornerIndex, type Point, roomForCorner, routeWires } from '../../lib/draw/router.ts';
import type { View } from '../../lib/draw/scene.ts';
import {
  addCorner,
  addPart,
  autoColour,
  connect,
  freeSpot,
  GRID,
  LIMITS,
  mirrorParts,
  moveCorner,
  moveParts,
  removeCorner,
  removePart,
  removeParts,
  removeWire,
  setParam,
  setWire,
  straighten,
  turnParts,
} from '../../lib/edit.ts';
import {
  act,
  type Action,
  advance,
  specOf,
  type Circuit,
  diagnose,
  initialState,
  isWaiting,
  type PartType,
  simulate,
  type SimEvent,
  type SimResult,
  type Wire,
  type WireColor,
} from '../../lib/sim/index.ts';

const TICK = 0.25;
const HISTORY = 200;
const STEP = 20;

export type Selection = { kind: 'part' | 'wire'; id: string } | null;

export class BenchModel {
  circuit = $state.raw<Circuit>({ parts: [], wires: [] });
  result = $state.raw<SimResult>(simulate({ parts: [], wires: [] }));
  past = $state.raw<Circuit[]>([]);
  future = $state.raw<Circuit[]>([]);
  remembered = $state.raw<SimEvent[]>([]);
  view = $state<View>('picture');
  colour = $state<WireColor | 'auto'>('auto');
  mm2 = $state(1.5);
  picked = $state<string | null>(null);
  private single = $state.raw<Selection>(null);
  several = $state.raw<string[]>([]);
  corner = $state<number | null>(null);
  gathering = $state(false);
  emptied = $state(0);
  said = $state('');
  fits = $state(0);
  locked = $state(false);
  t: BenchTexts;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(circuit: Circuit, t: BenchTexts, { locked = false, mm2 = 1.5 } = {}) {
    this.t = t;
    this.locked = locked;
    this.mm2 = mm2;
    this.load(circuit);
  }

  findings = $derived.by(() => diagnose(this.circuit, { ...this.result, events: this.remembered }));

  routes = $derived.by(() => routeWires(this.circuit));

  get selected(): Selection {
    return this.single;
  }
  set selected(selection: Selection) {
    this.single = selection;
    this.several = [];
    this.corner = null;
  }

  get chosen(): string[] {
    if (this.several.length > 0) return this.several;
    return this.single?.kind === 'part' ? [this.single.id] : [];
  }

  get bent() {
    const { single, corner } = this;
    return single?.kind === 'wire' && corner !== null ? { id: single.id, corner } : null;
  }

  get idle(): boolean {
    return !this.picked && !this.single && this.several.length === 0 && !this.gathering;
  }

  get removable(): boolean {
    return this.single?.kind === 'wire' || (this.chosen.length > 0 && !this.locked);
  }

  say(text: string) {
    this.said = this.said === text ? `${text}\u00a0` : text;
  }

  load(circuit: Circuit) {
    this.circuit = circuit;
    this.past = [];
    this.future = [];
    this.picked = null;
    this.selected = null;
    this.gathering = false;
    this.remembered = [];
    this.take(simulate(circuit, initialState(circuit)));
    this.fits += 1;
  }

  private take(result: SimResult) {
    const { parts } = result.state;
    const still = this.remembered.filter((event) => {
      const own = parts[event.part];
      if (!own) return false;
      if (event.kind === 'trip' || event.kind === 'mainFuse') return Boolean(own.tripped);
      return event.kind === 'damaged' && Boolean(own.damaged);
    });
    const fresh = result.events.filter(
      (event) => !still.some((old) => old.kind === event.kind && old.part === event.part),
    );
    this.remembered = [...still, ...fresh];
    this.result = result;
    this.run();
  }

  private run() {
    if (typeof window === 'undefined') return;
    const waiting = isWaiting(this.circuit, this.result);
    if (waiting && this.timer === undefined)
      this.timer = setInterval(
        () => this.take(advance(this.circuit, this.result.state, TICK)),
        TICK * 1000,
      );
    if (!waiting && this.timer !== undefined) this.stop();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  change(next: Circuit, { quiet = false } = {}) {
    if (next === this.circuit) return;
    if (!quiet) this.remember();
    this.circuit = next;
    this.take(simulate(next, this.result.state));
  }

  private remember() {
    this.past = [...this.past.slice(-HISTORY), this.circuit];
    this.future = [];
  }

  undo() {
    const previous = this.past.at(-1);
    if (!previous) return;
    this.future = [this.circuit, ...this.future];
    this.past = this.past.slice(0, -1);
    this.swap(previous);
    this.say(this.t.bench.undone);
  }

  redo() {
    const [next, ...rest] = this.future;
    if (!next) return;
    this.past = [...this.past, this.circuit];
    this.future = rest;
    this.swap(next);
    this.say(this.t.bench.redone);
  }

  private swap(circuit: Circuit) {
    this.circuit = circuit;
    this.picked = null;
    this.selected = null;
    this.take(simulate(circuit, this.result.state));
  }

  add(type: PartType, near: { x: number; y: number }, exact = false) {
    const at = exact ? near : freeSpot(this.circuit, type, near.x, near.y);
    const { circuit, id } = addPart(this.circuit, type, at);
    if (!id) {
      this.say(this.t.bench.problemFull);
      return;
    }
    this.change(circuit);
    this.selected = { kind: 'part', id };
    this.say(put(this.t.bench.added, { name: this.t.parts[type].name, id }));
  }

  beginMove() {
    this.remember();
  }

  move(ids: string[], lead: string, x: number, y: number) {
    this.circuit = moveParts(this.circuit, ids, lead, x, y);
  }

  endMove() {
    const before = this.past.at(-1);
    if (before === this.circuit) this.past = this.past.slice(0, -1);
  }

  push(ids: string[], dx: number, dy: number) {
    const part = this.circuit.parts.find((item) => item.id === ids[0]);
    if (!part) return;
    for (const far of [1, 2, 3]) {
      const next = moveParts(
        this.circuit,
        ids,
        part.id,
        part.x + dx * far * STEP,
        part.y + dy * far * STEP,
      );
      if (next === this.circuit) continue;
      this.change(next);
      this.say(put(this.t.bench.moved, { name: this.nameOf(ids) }));
      return;
    }
  }

  private nameOf(ids: string[]): string {
    return ids.length === 1 ? ids[0]! : put(this.t.bench.severalParts, { n: ids.length });
  }

  turn(ids = this.chosen) {
    const next = turnParts(this.circuit, ids);
    if (next === this.circuit) return;
    this.change(next);
    this.say(put(this.t.bench.turned, { name: this.nameOf(ids) }));
  }

  mirror(ids = this.chosen) {
    const next = mirrorParts(this.circuit, ids);
    if (next === this.circuit) return;
    this.change(next);
    this.say(put(this.t.bench.mirrored, { name: this.nameOf(ids) }));
  }

  choose(ids: string[]) {
    this.picked = null;
    this.selected = ids.length === 1 ? { kind: 'part', id: ids[0]! } : null;
    if (ids.length > 1) this.several = ids;
  }

  gather(ids: string[]) {
    this.choose([...this.chosen, ...ids.filter((id) => !this.chosen.includes(id))]);
    this.say(put(this.t.bench.severalNow, { n: this.chosen.length }));
  }

  toggle(id: string) {
    const had = this.chosen.includes(id);
    this.choose(had ? this.chosen.filter((item) => item !== id) : [...this.chosen, id]);
    const text = had ? this.t.bench.takenOut : this.t.bench.takenIn;
    this.say(put(text, { id, n: this.chosen.length }));
  }

  setGathering(on: boolean) {
    this.gathering = on;
    this.picked = null;
    if (this.single?.kind === 'wire') this.selected = null;
    if (on) this.say(this.t.bench.severalTip);
    else if (this.several.length > 0)
      this.say(put(this.t.bench.severalNow, { n: this.several.length }));
    else this.said = '';
  }

  private wireOf(id: string) {
    return this.circuit.wires.find((wire) => wire.id === id);
  }

  startCorner(id: string, grabbed: Point, at: Point): number | null {
    const via = this.wireOf(id)?.via ?? [];
    this.selected = { kind: 'wire', id };
    this.picked = null;
    if (via.length >= LIMITS.corners) {
      this.say(put(this.t.bench.cornerFull, { n: LIMITS.corners }));
      return null;
    }
    const index = cornerIndex(this.routes.get(id) ?? [], via, grabbed);
    this.remember();
    this.circuit = addCorner(this.circuit, id, index, ...at);
    this.corner = index;
    this.say(put(this.t.bench.cornerAdded, { n: index + 1 }));
    return index;
  }

  dragCorner(id: string, index: number, at: Point) {
    this.circuit = moveCorner(this.circuit, id, index, ...at);
  }

  addCorner(id: string) {
    const place = roomForCorner(this.routes.get(id) ?? [], this.wireOf(id)?.via ?? []);
    if (place) this.startCorner(id, place, place);
  }

  pushCorner(dx: number, dy: number) {
    if (!this.bent) return;
    const { id, corner } = this.bent;
    const at = this.wireOf(id)?.via?.[corner];
    if (!at) return;
    this.change(moveCorner(this.circuit, id, corner, at[0] + dx * GRID, at[1] + dy * GRID));
    this.say(put(this.t.bench.cornerMoved, { n: corner + 1 }));
  }

  removeCorner() {
    if (!this.bent) return;
    const { id, corner } = this.bent;
    this.change(removeCorner(this.circuit, id, corner));
    this.corner = null;
    this.emptied += 1;
    this.say(put(this.t.bench.cornerGone, { n: corner + 1 }));
  }

  straighten(id: string) {
    this.change(straighten(this.circuit, id));
    this.corner = null;
    this.emptied += 1;
    this.say(this.t.bench.pathAuto);
  }

  join(a: string, b: string, colour: WireColor | 'auto' = this.colour, mm2 = this.mm2): boolean {
    const chosen = colour === 'auto' ? autoColour(this.circuit, a, b) : colour;
    const done = connect(this.circuit, a, b, chosen, mm2);
    this.picked = null;
    if ('problem' in done) {
      const { problemSame, problemDouble, problemFull } = this.t.bench;
      this.say({ same: problemSame, double: problemDouble, full: problemFull }[done.problem]);
      return false;
    }
    this.change(done.circuit);
    this.selected = { kind: 'wire', id: done.id };
    this.say(
      put(this.t.bench.connected, {
        a: refText(this.circuit, a),
        b: refText(this.circuit, b),
        colour: this.t.colours[chosen],
      }),
    );
    return true;
  }

  tapTerminal(ref: string) {
    if (this.picked === null) {
      this.picked = ref;
      this.selected = null;
      this.say(
        put(this.t.bench.picked, {
          ref: refText(this.circuit, ref),
          name: endName(this.circuit, ref, this.t),
        }),
      );
    } else if (this.picked === ref) this.cancel();
    else this.join(this.picked, ref);
  }

  cancel() {
    if (this.idle) return;
    this.emptied += 1;
    if (this.picked !== null) this.say(this.t.bench.cancelled);
    this.picked = null;
    this.selected = null;
    if (this.gathering) this.setGathering(false);
  }

  removeChosen() {
    this.emptied += 1;
    if (this.bent) this.removeCorner();
    else if (this.several.length === 0) this.remove(this.single);
    else if (!this.locked) {
      const ids = this.several;
      this.change(removeParts(this.circuit, ids));
      this.selected = null;
      this.picked = null;
      this.say(put(this.t.bench.removed, { name: this.nameOf(ids) }));
    }
  }

  remove(selection: Selection) {
    if (!selection) return;
    if (selection.kind === 'wire') {
      const wire = this.circuit.wires.find((item) => item.id === selection.id);
      if (!wire) return;
      const name = `${refText(this.circuit, wire.a)} ${refText(this.circuit, wire.b)}`;
      this.change(removeWire(this.circuit, wire.id));
      this.say(put(this.t.bench.removed, { name }));
    } else {
      const part = this.circuit.parts.find((item) => item.id === selection.id);
      if (!part || this.locked) return;
      this.change(removePart(this.circuit, part.id));
      this.say(put(this.t.bench.removed, { name: `${partName(part, this.t)}, ${part.id}` }));
    }
    this.selected = null;
    this.picked = null;
  }

  clear() {
    this.change({ parts: [], wires: [] });
    this.selected = null;
    this.picked = null;
    this.say(this.t.bench.cleared);
  }

  setParam(id: string, key: string, value: string | number) {
    this.change(setParam(this.circuit, id, key, value));
  }

  setWire(id: string, patch: Partial<Wire>) {
    this.change(setWire(this.circuit, id, patch));
  }

  do(action: Action) {
    this.take(act(this.circuit, this.result.state, action));
  }

  pulse(part: string) {
    this.do({ kind: 'press', part, down: true });
    setTimeout(() => this.do({ kind: 'press', part, down: false }), 900);
  }

  perform(name: string, part: string) {
    if (name === 'toggle') this.do({ kind: 'toggle', part });
    else if (name === 'toggle2') this.do({ kind: 'toggle', part, second: true });
    else if (name === 'press') this.pulse(part);
    else if (name === 'test') this.do({ kind: 'test', part });
    else if (name === 'motion') this.do({ kind: 'motion', part });
    else if (name === 'touch') this.do({ kind: 'touch', part });
    else if (name === 'repair') this.do({ kind: 'repair', part });
  }

  get reading() {
    return this.circuit.parts
      .filter((part) => part.type !== 'rail' || !this.locked)
      .toSorted((a, b) => Math.round(a.y / 60) - Math.round(b.y / 60) || a.x - b.x);
  }

  terminals(id: string) {
    const part = this.circuit.parts.find((item) => item.id === id);
    return part ? specOf(part).terminals.map((terminal) => `${id}.${terminal.id}`) : [];
  }
}
