/*
 * Words for what is on the board: terminal names, wires, states and readings,
 * shared by the text list, the inspector and the spoken announcements, so
 * all of them say the same as the drawing.
 */
import { terminalTexts, type TerminalWords } from './content/terminals.ts';
import type { Texts } from './i18n.ts';
import type { Lang } from './site.ts';
import { specOf, splitRef, terminalOf } from './sim/catalog.ts';
import { isProtective } from './sim/engine.ts';
import type { Circuit, Diagnosis, Part, PartType, SimResult, Wire } from './sim/types.ts';

export type BenchTexts = Pick<
  Texts,
  | 'bench'
  | 'parts'
  | 'params'
  | 'values'
  | 'colours'
  | 'groups'
  | 'severity'
  | 'diag'
  | 'lessonUi'
  | 'home'
  | 'ownTask'
> & { ends: Record<PartType, Record<string, TerminalWords>> };

export const benchTexts = (texts: Texts, lang: Lang): BenchTexts => ({
  bench: texts.bench,
  parts: texts.parts,
  params: texts.params,
  values: texts.values,
  colours: texts.colours,
  groups: texts.groups,
  severity: texts.severity,
  diag: texts.diag,
  lessonUi: texts.lessonUi,
  home: texts.home,
  ownTask: texts.ownTask,
  ends: terminalTexts(lang),
});

export const put = (text: string, values: Record<string, string | number> = {}): string =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));

export const number = (value: number, lang: Lang, digits = 1): string =>
  new Intl.NumberFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    maximumFractionDigits: digits,
  }).format(value);

/* Small currents need more digits than large ones to say anything. */
export const ampsText = (amps: number, lang: Lang): string =>
  number(amps, lang, amps < 0.1 ? 3 : amps < 10 ? 2 : 0);

/* The designation and the terminal mark, written as on drawings: S1:L. */
export function refText(circuit: Circuit, ref: string): string {
  const [id, terminal] = splitRef(ref);
  const part = circuit.parts.find((item) => item.id === id);
  const mark = part ? terminalOf(part, terminal)?.mark : undefined;
  const joined = part && ['busN', 'busPE', 'joint'].includes(part.type);
  return `${id}:${joined ? terminal : (mark ?? terminal)}`;
}

/* What the terminal is called, for the line that says what is picked. */
export function endName(circuit: Circuit, ref: string, t: BenchTexts): string {
  const [id, terminal] = splitRef(ref);
  const part = circuit.parts.find((item) => item.id === id);
  return (part && t.ends[part.type][terminal]?.[0].toLowerCase()) ?? '';
}

export const wiresAt = (circuit: Circuit, ref: string): Wire[] =>
  circuit.wires.filter((wire) => wire.a === ref || wire.b === ref);

export function terminalText(
  circuit: Circuit,
  result: SimResult,
  ref: string,
  t: BenchTexts,
): string {
  const [id, terminal] = splitRef(ref);
  const others = wiresAt(circuit, ref).map((wire) =>
    refText(circuit, wire.a === ref ? wire.b : wire.a),
  );
  const volts = result.solution.volts[ref];
  const live = volts ? Math.hypot(volts[0], volts[1]) > 25 : false;
  return put(t.bench.atTerminal, {
    id,
    mark: refText(circuit, ref).slice(id.length + 1) || terminal,
    joined: others.length > 0 ? put(t.bench.joinedWith, { list: others.join(', ') }) : t.bench.free,
    live: live ? t.bench.live : t.bench.dead,
  });
}

/* Loads report whether they work, coils whether they are pulled in, the rest their lever. */
export const LOADS = new Set([
  'lamp',
  'chandelier',
  'socket',
  'heater',
  'motor',
  'bell',
  'led',
  'buzzer',
  'meter',
  'phaseLamps',
]);
const COILS = new Set(['relay', 'contactor', 'motion', 'stairTimer']);
const HANDLED = new Set([
  'stepRelay',
  'switch1',
  'switch2',
  'switchTwoWay',
  'switchInter',
  'dimmer',
  'isolator',
]);

export function stateText(part: Part, result: SimResult, t: BenchTexts): string {
  const state = result.state.parts[part.id] ?? {};
  if (state.damaged) return t.bench.stateDamaged;
  if (state.tripped) return t.bench.stateTripped;
  if (LOADS.has(part.type))
    return result.solution.readings[part.id]?.works ? t.bench.works : t.bench.off;
  if (COILS.has(part.type)) return state.energised ? t.bench.statePulled : t.bench.stateIdle;
  if (HANDLED.has(part.type) || isProtective(part.type)) {
    if (part.type === 'switch2')
      return `1 ${state.on ? t.bench.stateOn : t.bench.stateOff}, 2 ${state.on2 ? t.bench.stateOn : t.bench.stateOff}`;
    return state.on ? t.bench.stateOn : t.bench.stateOff;
  }
  return '';
}

export type ActionName = 'toggle' | 'toggle2' | 'press' | 'motion' | 'test' | 'touch' | 'repair';

/* What a visitor may do to a part, the main thing first. */
export function actionsOf(part: Part, result: SimResult): ActionName[] {
  const state = result.state.parts[part.id] ?? {};
  const list: ActionName[] = [];
  if (state.damaged) list.push('repair');
  if (HANDLED.has(part.type) || isProtective(part.type)) list.push('toggle');
  if (part.type === 'switch2') list.push('toggle2');
  if (part.type === 'push' || part.type === 'button') list.push('press');
  if (part.type === 'motion') list.push('motion');
  if (part.type === 'rcd2' || part.type === 'rcd4') list.push('test');
  if ((part.type === 'supply1' || part.type === 'supply3') && state.tripped) list.push('toggle');
  if (part.type === 'socket' || part.type === 'heater') list.push('touch');
  return [...new Set(list)];
}

export function actionText(name: ActionName, part: Part, result: SimResult, t: BenchTexts): string {
  const state = result.state.parts[part.id] ?? {};
  if (name === 'toggle')
    return state.tripped
      ? t.bench.doReset
      : part.type === 'switch2'
        ? t.bench.doToggle1
        : t.bench.doToggle;
  if (name === 'toggle2') return t.bench.doToggle2;
  if (name === 'press') return t.bench.doPress;
  if (name === 'motion') return t.bench.doMotion;
  if (name === 'test') return t.bench.doTest;
  if (name === 'touch') return state.touched ? t.bench.doUntouch : t.bench.doTouch;
  return t.bench.doRepair;
}

export function diagText(item: Diagnosis, t: BenchTexts, lang: Lang) {
  const entry = t.diag[item.code as keyof BenchTexts['diag']];
  const values: Record<string, string | number> = { parts: item.parts.join(', ') };
  for (const [key, value] of Object.entries(item.values ?? {}))
    values[key] = typeof value === 'number' ? number(value, lang, 1) : value;
  return {
    title: put(entry.title, values),
    why: put(entry.why, values),
    fix: put(entry.fix, values),
  };
}

export const partName = (part: Part, t: BenchTexts): string => t.parts[part.type].name;

export const terminalRefs = (circuit: Circuit): string[] =>
  circuit.parts.flatMap((part) =>
    specOf(part).terminals.map((terminal) => `${part.id}.${terminal.id}`),
  );
