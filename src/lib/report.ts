/*
 * The stations of the measurement page: a finished circuit, the rows its
 * report asks for, each with the requirement it is judged by, and the hidden
 * faults the station can come with. A row knows which terminals belong to it,
 * so a reading taken elsewhere is not written into the report by mistake.
 */
import type { Both } from './drills/types.ts';
import { lessonById, solvedCircuit } from './lessons.ts';
import { type Dial, type HiddenFault, measure, type MeterReading, stateWith } from './meter.ts';
import type { Circuit } from './sim/index.ts';

export type LimitId = 'mains' | 'earth' | 'insulation' | 'loop10' | 'loop16' | 'residual';

/* A reading passes or not. The sources of the limits are listed on the page. */
export const PASSES: Record<LimitId, (reading: MeterReading) => boolean> = {
  mains: ({ value }) => value >= 207 && value <= 253,
  earth: ({ value, over }) => !over && value <= 1,
  insulation: ({ value, over }) => over || value >= 1e6,
  loop10: ({ value, dead }) => !dead && value <= 3.06,
  loop16: ({ value, dead }) => !dead && value <= 1.9,
  residual: ({ value, over, ma = 0, dead }) =>
    !dead && !over && value <= 300 && ma >= 15 && ma <= 30,
};
export const LIMITS: Record<LimitId, Both> = {
  mains: ['207 do 253 V', '207 to 253 V'],
  earth: ['do 1 Ω', '1 Ω at most'],
  insulation: ['co najmniej 1 MΩ', 'at least 1 MΩ'],
  loop10: ['do 3,06 Ω dla B10', '3.06 Ω at most for B10'],
  loop16: ['do 1,9 Ω dla B16', '1.9 Ω at most for B16'],
  residual: ['15 do 30 mA, do 300 ms', '15 to 30 mA, within 300 ms'],
};

export interface ReportRow {
  id: string;
  dial: Dial;
  a: string;
  b: string;
  limit: LimitId;
  what: Both;
}
export interface HiddenCase {
  /* The rows that fail because of it. */
  rows: string[];
  fault: HiddenFault;
  name: Both;
}
export interface Station {
  id: string;
  lesson: string;
  on: string[];
  name: Both;
  about: Both;
  rows: ReportRow[];
  cases: HiddenCase[];
}

const row = (
  id: string,
  dial: Dial,
  a: string,
  b: string,
  limit: LimitId,
  pl: string,
  en: string,
): ReportRow => ({ id, dial, a, b, limit, what: [pl, en] });

const SOUND: HiddenCase = {
  rows: [],
  fault: {},
  name: ['Instalacja była sprawna.', 'The installation was sound.'],
};

export const STATIONS: Station[] = [
  {
    id: 'heater',
    lesson: 'residual',
    on: [],
    name: ['Grzejnik w łazience', 'A bathroom heater'],
    about: [
      'Jeden obwód B16 za wyłącznikiem różnicowoprądowym 30 mA.',
      'One B16 circuit behind a 30 mA residual-current device.',
    ],
    rows: [
      row(
        'ln',
        'volts',
        'E1.L',
        'E1.N',
        'mains',
        'Napięcie L-N na grzejniku',
        'Voltage L to N at the heater',
      ),
      row(
        'pe',
        'continuity',
        'X1.PE',
        'E1.PE',
        'earth',
        'Ciągłość PE do grzejnika',
        'Continuity of PE to the heater',
      ),
      row(
        'iso',
        'insulation',
        'E1.L',
        'E1.PE',
        'insulation',
        'Izolacja L-PE',
        'Insulation L to PE',
      ),
      row('zs', 'loop', 'E1.L', 'E1.PE', 'loop16', 'Pętla zwarcia L-PE', 'Fault loop L to PE'),
      row(
        'rcd',
        'rcd',
        'E1.L',
        'E1.PE',
        'residual',
        'Wyłącznik różnicowoprądowy F1',
        'Residual-current device F1',
      ),
    ],
    cases: [
      SOUND,
      {
        rows: ['iso'],
        fault: { leak: { a: 'E1.L', b: 'E1.PE', ohms: 120000 } },
        name: ['Grzałka miała uszkodzoną izolację.', 'The heating element had damaged insulation.'],
      },
      {
        rows: ['rcd'],
        fault: { rcd: { ms: 480, ma: 27 } },
        name: [
          'Wyłącznik różnicowoprądowy działał za wolno.',
          'The residual-current device was too slow.',
        ],
      },
      {
        rows: ['pe', 'zs', 'rcd'],
        fault: { cut: ['w6'] },
        name: [
          'PE był przerwany, choć grzejnik grzał.',
          'PE was broken although the heater worked.',
        ],
      },
      {
        rows: ['zs', 'pe'],
        fault: { ohms: { w6: 5 } },
        name: ['PE trzymał się na słabym styku.', 'PE was held by a poor contact.'],
      },
    ],
  },
  {
    id: 'board',
    lesson: 'smallBoard',
    on: ['S1'],
    name: ['Mała rozdzielnica', 'A small consumer unit'],
    about: [
      'Lampa na B10 i gniazdo na B16 za wspólnym wyłącznikiem różnicowoprądowym.',
      'A lamp on B10 and a socket on B16 behind one residual-current device.',
    ],
    rows: [
      row(
        'ln',
        'volts',
        'XS1.L',
        'XS1.N',
        'mains',
        'Napięcie L-N w gnieździe',
        'Voltage L to N at the socket',
      ),
      row(
        'peLamp',
        'continuity',
        'PE1.1',
        'E1.PE',
        'earth',
        'Ciągłość PE do lampy',
        'Continuity of PE to the lamp',
      ),
      row(
        'peSocket',
        'continuity',
        'PE1.1',
        'XS1.PE',
        'earth',
        'Ciągłość PE do gniazda',
        'Continuity of PE to the socket',
      ),
      row(
        'isoLamp',
        'insulation',
        'E1.L',
        'E1.PE',
        'insulation',
        'Izolacja L-PE obwodu lampy',
        'Insulation L to PE, lamp circuit',
      ),
      row(
        'isoSocket',
        'insulation',
        'XS1.L',
        'XS1.N',
        'insulation',
        'Izolacja L-N obwodu gniazda',
        'Insulation L to N, socket circuit',
      ),
      row(
        'zsLamp',
        'loop',
        'E1.L',
        'E1.PE',
        'loop10',
        'Pętla zwarcia przy lampie',
        'Fault loop at the lamp',
      ),
      row(
        'zsSocket',
        'loop',
        'XS1.L',
        'XS1.PE',
        'loop16',
        'Pętla zwarcia w gnieździe',
        'Fault loop at the socket',
      ),
      row(
        'rcd',
        'rcd',
        'XS1.L',
        'XS1.PE',
        'residual',
        'Wyłącznik różnicowoprądowy F1',
        'Residual-current device F1',
      ),
    ],
    cases: [
      SOUND,
      {
        rows: ['peSocket', 'zsSocket'],
        fault: { ohms: { w15: 4 } },
        name: ['PE gniazda miał słaby styk.', 'PE of the socket had a poor contact.'],
      },
      {
        rows: ['peLamp', 'zsLamp'],
        fault: { cut: ['w12'] },
        name: ['PE nie dochodził do lampy.', 'PE did not reach the lamp.'],
      },
      {
        rows: ['isoSocket'],
        fault: { leak: { a: 'XS1.L', b: 'XS1.N', ohms: 300000 } },
        name: [
          'Izolacja przewodu gniazda była uszkodzona.',
          'The insulation of the socket cable was damaged.',
        ],
      },
      {
        rows: ['rcd'],
        fault: { rcd: { ms: 60, ma: 38 } },
        name: [
          'Wyłącznik różnicowoprądowy działał dopiero przy 38 mA.',
          'The residual-current device acted only at 38 mA.',
        ],
      },
    ],
  },
  {
    id: 'stairs',
    lesson: 'twoWay',
    on: [],
    name: ['Światło na schodach', 'A stair light'],
    about: [
      'Dwa łączniki schodowe na B10, bez wyłącznika różnicowoprądowego.',
      'Two two-way switches on B10, without a residual-current device.',
    ],
    rows: [
      row(
        'ln',
        'volts',
        'E1.L',
        'E1.N',
        'mains',
        'Napięcie L-N na lampie',
        'Voltage L to N at the lamp',
      ),
      row(
        'one',
        'continuity',
        'S1.1',
        'S2.1',
        'earth',
        'Żyła między zaciskami 1 łączników',
        'The conductor between terminals 1',
      ),
      row(
        'two',
        'continuity',
        'S1.2',
        'S2.2',
        'earth',
        'Żyła między zaciskami 2 łączników',
        'The conductor between terminals 2',
      ),
      row(
        'pe',
        'continuity',
        'X1.PE',
        'E1.PE',
        'earth',
        'Ciągłość PE do lampy',
        'Continuity of PE to the lamp',
      ),
      row(
        'iso',
        'insulation',
        'E1.L',
        'E1.PE',
        'insulation',
        'Izolacja L-PE',
        'Insulation L to PE',
      ),
      row(
        'zs',
        'loop',
        'E1.L',
        'E1.PE',
        'loop10',
        'Pętla zwarcia przy lampie',
        'Fault loop at the lamp',
      ),
    ],
    cases: [
      SOUND,
      {
        rows: ['two'],
        fault: { cut: ['w4'] },
        name: [
          'Jedna żyła między łącznikami była przerwana.',
          'One conductor between the switches was broken.',
        ],
      },
      {
        rows: ['pe', 'zs'],
        fault: { cut: ['w7'] },
        name: ['PE nie dochodził do lampy.', 'PE did not reach the lamp.'],
      },
      {
        rows: ['iso'],
        fault: { leak: { a: 'E1.L', b: 'E1.PE', ohms: 40000 } },
        name: ['Do oprawy dostała się wilgoć.', 'Damp had got into the fitting.'],
      },
    ],
  },
];

export const stationCircuit = (station: Station): Circuit =>
  solvedCircuit(lessonById(station.lesson)!);

/* What a sound meter shows for one row with the given hidden fault. */
export const readRow = (station: Station, item: ReportRow, fault: HiddenFault): MeterReading => {
  const circuit = stationCircuit(station);
  return measure(circuit, stateWith(circuit, station.on), item.dial, item.a, item.b, fault);
};

/* The row a reading belongs to: the same dial and the same two points, either way round. */
export const rowOf = (station: Station, dial: Dial, a: string, b: string): ReportRow | undefined =>
  station.rows.find(
    (item) =>
      item.dial === dial && ((item.a === a && item.b === b) || (item.a === b && item.b === a)),
  );
