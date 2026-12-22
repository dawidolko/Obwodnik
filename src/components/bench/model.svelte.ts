/*
 * The state of one bench: the circuit with its undo history, the running
 * simulation, what is picked and selected, and the last thing said aloud.
 * Components only call its methods; all rules live in the pure modules.
 */
import { endName, put, refText, type BenchTexts, partName } from '../../lib/describe.ts';
import type { View } from '../../lib/draw/scene.ts';
import {
  addPart,
  autoColour,
  connect,
  freeSpot,
  movePart,
  removePart,
  removeWire,
  setParam,
  setWire,
} from '../../lib/edit.ts';
import {
  act,
  type Action,
  advance,
  CATALOG,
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
  selected = $state.raw<Selection>(null);
  said = $state('');
  fits = $state(0);
  locked: boolean;
  t: BenchTexts;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(circuit: Circuit, t: BenchTexts, { locked = false, mm2 = 1.5 } = {}) {
    this.t = t;
    this.locked = locked;
    this.mm2 = mm2;
    this.load(circuit);
  }

  findings = $derived.by(() => diagnose(this.circuit, { ...this.result, events: this.remembered }));

  say(text: string) {
    this.said = this.said === text ? `${text}\u00a0` : text;
  }

  /* Replaces everything and starts from rest, as when a circuit is opened. */
  load(circuit: Circuit) {
    this.circuit = circuit;
    this.past = [];
    this.future = [];
    this.picked = null;
    this.selected = null;
    this.remembered = [];
    this.take(simulate(circuit, initialState(circuit)));
    this.fits += 1;
  }

  /* Trips and damage are explained until the device is reset or replaced. */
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

  /* The clock ticks only while a timer runs or a breaker heats up. */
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

  /* A drag is one step in the history, however many times the part moved. */
  beginMove() {
    this.remember();
  }

  move(id: string, x: number, y: number) {
    this.circuit = movePart(this.circuit, id, x, y);
  }

  endMove() {
    const before = this.past.at(-1);
    if (before === this.circuit) this.past = this.past.slice(0, -1);
  }

  nudge(id: string, dx: number, dy: number) {
    const part = this.circuit.parts.find((item) => item.id === id);
    if (part) this.change(movePart(this.circuit, id, part.x + dx, part.y + dy));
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

  /* First terminal, then second: a wire. The same terminal twice: never mind. */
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
    if (this.picked === null && this.selected === null) return;
    if (this.picked !== null) this.say(this.t.bench.cancelled);
    this.picked = null;
    this.selected = null;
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

  /* Holds a push button for a moment, for the keyboard and the list. */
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

  /* Parts from top to bottom, left to right: the order the keyboard follows. */
  get reading() {
    return this.circuit.parts
      .filter((part) => part.type !== 'rail' || !this.locked)
      .toSorted((a, b) => Math.round(a.y / 60) - Math.round(b.y / 60) || a.x - b.x);
  }

  terminals(id: string) {
    const part = this.circuit.parts.find((item) => item.id === id);
    return part ? CATALOG[part.type].terminals.map((terminal) => `${id}.${terminal.id}`) : [];
  }
}
