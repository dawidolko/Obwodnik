/*
 * What the project page checks while the plan is drawn. Each rule has its
 * words in both languages, the reason and the source it was read in; a finding
 * names the points or the circuit it concerns.
 */
import type { SourceId } from '../content/sources.ts';
import { dropFor, PER_LIGHT, PER_SOCKETS, phaseLoad, wattsOf } from './circuits.ts';
import { roomOf, zoneOf } from './plan.ts';
import { APPLIANCES, type Line, type Point, type Project, SPECS } from './types.ts';

type Both = readonly [pl: string, en: string];
export interface Rule {
  title: Both;
  why: Both;
  source: SourceId;
  level: 'error' | 'warning';
}

const BOOK = {
  unassigned: {
    level: 'error',
    source: 'building',
    title: ['Punkt bez obwodu', 'A point without a circuit'],
    why: [
      'Każdy punkt musi należeć do obwodu z własnym zabezpieczeniem. Przypisz go albo użyj podziału automatycznego.',
      'Every point has to belong to a circuit with a protection. Assign it or use the automatic division.',
    ],
  },
  noBoard: {
    level: 'error',
    source: 'building',
    title: ['Brak rozdzielnicy na planie', 'No consumer unit on the plan'],
    why: [
      'Bez niej nie da się policzyć długości przewodów. Postaw ją przy wejściu, w miejscu stale dostępnym.',
      'Without it no cable length can be worked out. Put it near the entrance where it can always be reached.',
    ],
  },
  hobAlone: {
    level: 'error',
    source: 'building',
    title: ['Płyta nie ma własnego obwodu', 'The hob has no circuit of its own'],
    why: [
      'Odbiornik, który wymaga własnego zabezpieczenia, dostaje osobny obwód. Płyta 7,2 kW zajmuje go w całości.',
      'A load that needs its own protection gets a separate circuit. A 7.2 kW hob fills it completely.',
    ],
  },
  mixed: {
    level: 'error',
    source: 'building',
    title: ['Światło i gniazda na jednym obwodzie', 'Light and sockets on one circuit'],
    why: [
      'Przepisy wymagają osobnych obwodów oświetlenia i gniazd. Po zwarciu w czajniku ma zostać światło.',
      'The regulation asks for separate circuits of light and sockets. A short in the kettle should leave the light on.',
    ],
  },
  wetApart: {
    level: 'error',
    source: 'building',
    title: [
      'Gniazda łazienki lub kuchni razem z innymi',
      'Bathroom or kitchen sockets mixed with others',
    ],
    why: [
      'Gniazda w łazience i gniazda urządzeń kuchennych mają swoje obwody.',
      'Sockets of a bathroom and those for kitchen appliances have circuits of their own.',
    ],
  },
  rcd: {
    level: 'error',
    source: 'rcdUse',
    title: ['Brak wyłącznika różnicowoprądowego 30 mA', 'No 30 mA residual-current device'],
    why: [
      'Wymagany dla gniazd do 20 A i dla każdego obwodu łazienki, także oświetlenia.',
      'Required for sockets up to 20 A and for every circuit of a bathroom, its light included.',
    ],
  },
  zone: {
    level: 'error',
    source: 'bathroom',
    title: ['Gniazdo lub łącznik w strefie łazienki', 'A socket or a switch in a bathroom zone'],
    why: [
      'Gniazda 230 V stoją poza strefami 0, 1 i 2, czyli co najmniej 60 cm od wanny lub brodzika.',
      '230 V sockets stand outside zones 0, 1 and 2, at least 60 cm from the bath or the shower tray.',
    ],
  },
  tooMany: {
    level: 'warning',
    source: 'boardGuide',
    title: ['Za dużo punktów na obwodzie', 'Too many points on a circuit'],
    why: [
      'Według N SEP-E-002 obwód ma do 10 gniazd ogólnego użytku albo do 20 punktów świetlnych.',
      'After N SEP-E-002 a circuit has up to 10 general sockets or up to 20 lighting points.',
    ],
  },
  cable: {
    level: 'error',
    source: 'eti',
    title: ['Przewód za cienki do wyłącznika', 'The cable is too thin for the breaker'],
    why: [
      'Wyłącznik może przez godzinę znosić 1,45 swojego prądu. Przyjęto: 1,5 mm² do 10 A, 2,5 mm² do 16 A, 4 mm² do 25 A, 6 mm² do 32 A.',
      'A breaker may carry 1.45 of its rating for up to an hour. Taken here: 1.5 mm² up to 10 A, 2.5 mm² up to 16 A, 4 mm² up to 25 A, 6 mm² up to 32 A.',
    ],
  },
  overload: {
    level: 'error',
    source: 'eti',
    title: ['Obwód ma więcej mocy niż wyłącznik', 'The circuit has more power than its breaker'],
    why: [
      'Moc odbiorników przekracza prąd wyłącznika razy napięcie. Podziel obwód.',
      'The power of the loads is above the rating times the voltage. Split the circuit.',
    ],
  },
  drop: {
    level: 'warning',
    source: 'elpar',
    title: ['Spadek napięcia ponad 3%', 'Voltage drop above 3%'],
    why: [
      'Długi i cienki przewód zostawia mniej napięcia na końcu. Zwiększ przekrój albo przesuń rozdzielnicę.',
      'A long thin cable leaves less voltage at its end. Use a larger size or move the board.',
    ],
  },
  main: {
    level: 'warning',
    source: 'eti',
    title: [
      'Faza może przekroczyć zabezpieczenie przedlicznikowe',
      'A phase may exceed the main protection',
    ],
    why: [
      'Suma mocy na jednej fazie jest większa niż zabezpieczenie razy 230 V. Rozłóż obwody równiej albo nie włączaj wszystkiego naraz.',
      'The power on one phase is above the main protection times 230 V. Share the circuits better or do not run everything at once.',
    ],
  },
  bell: {
    level: 'warning',
    source: 'building',
    title: ['Brak przycisku dzwonka', 'No bell push'],
    why: [
      'Mieszkanie w budynku wielorodzinnym ma mieć dzwonek, a przycisk wisi od 0,8 do 1,2 m nad podłogą.',
      'A flat in a block has a doorbell, with its push 0.8 to 1.2 m above the floor.',
    ],
  },
  bellHeight: {
    level: 'error',
    source: 'building',
    title: ['Przycisk dzwonka na złej wysokości', 'The bell push is at a wrong height'],
    why: [
      'Przepisy podają od 0,8 do 1,2 m nad posadzką.',
      'The regulation gives 0.8 to 1.2 m above the floor.',
    ],
  },
} as const satisfies Record<string, Rule>;
export type RuleId = keyof typeof BOOK;
export const RULES: Record<RuleId, Rule> = BOOK;

export interface Finding {
  rule: RuleId;
  points: string[];
  line?: string;
}

const CABLE_FOR: [mm2: number, rating: number][] = [
  [1.5, 10],
  [2.5, 16],
  [4, 25],
  [6, 32],
];
export const largestFor = (mm2: number) => CABLE_FOR.find(([size]) => size === mm2)?.[1] ?? 0;

export function check(project: Project): Finding[] {
  const out: Finding[] = [];
  const add = (rule: RuleId, points: Point[] = [], line?: Line) =>
    out.push({ rule, points: points.map((item) => item.id), line: line?.id });
  const wired = project.points.filter((item) => SPECS[item.type].wired);
  const kind = (point: Point) => roomOf(project, point)?.kind;

  if (!project.points.some((item) => item.type === 'board')) add('noBoard');
  const loose = wired.filter((item) => !project.lines.some((line) => line.id === item.circuit));
  if (loose.length > 0) add('unassigned', loose);
  for (const line of project.lines) {
    const list = wired.filter((item) => item.circuit === line.id);
    if (list.length === 0) continue;
    const sockets = list.filter((item) => item.type === 'socket');
    const lamps = list.filter((item) => item.type === 'lamp');
    const hobs = list.filter((item) => item.type === 'hob');
    if (hobs.length > 0 && list.length > 1) add('hobAlone', hobs, line);
    if (sockets.length > 0 && lamps.length > 0) add('mixed', [], line);
    const homes = new Set(
      sockets.map((item) =>
        ['kitchen', 'bathroom'].includes(kind(item) ?? '') ? kind(item) : 'dry',
      ),
    );
    if (homes.size > 1) add('wetApart', sockets, line);
    const wet = list.some((item) => kind(item) === 'bathroom');
    const plugs = list.some(
      (item) => item.type === 'socket' || (APPLIANCES.includes(item.type) && item.type !== 'hob'),
    );
    if (line.rcd === 0 && (wet || (plugs && line.rating <= 20))) add('rcd', [], line);
    if (sockets.length > PER_SOCKETS || lamps.length > PER_LIGHT) add('tooMany', [], line);
    if (line.rating > largestFor(line.mm2)) add('cable', [], line);
    if (
      line.kind !== 'sockets' &&
      line.kind !== 'kitchen' &&
      line.kind !== 'bathroom' &&
      wattsOf(project, line.id) > line.rating * (line.phase === 'all' ? 690 : 230)
    )
      add('overload', [], line);
    if (dropFor(project, line).percent > 3) add('drop', [], line);
  }
  const inZone = wired.filter(
    (item) => (item.type === 'socket' || item.type.startsWith('switch')) && zoneOf(project, item),
  );
  if (inZone.length > 0) add('zone', inZone);
  if (Object.values(phaseLoad(project)).some((watts) => watts > project.main * 230)) add('main');
  const bells = project.points.filter((item) => item.type === 'push');
  if (bells.length === 0) add('bell');
  const wrong = bells.filter((item) => item.z < 80 || item.z > 120);
  if (wrong.length > 0) add('bellHeight', wrong);
  return out;
}
