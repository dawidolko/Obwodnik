/*
 * One-page reminders to print and hang in a workshop: a small table, up to
 * three remarks and a drawing where one helps. Numbers that the calculators
 * use come from the same tables, so a sheet and a result cannot differ.
 */
import { CAPACITY_TABLE } from '../calc.ts';
import type { Both } from '../drills/types.ts';
import type { SourceId } from './sources.ts';
import type { FigureId } from './types.ts';

export interface Sheet {
  id: string;
  title: Both;
  figure?: FigureId;
  head: Both[];
  rows: Both[][];
  notes: Both[];
  sources: SourceId[];
  read: string;
}

const same = (value: string): Both => [value, value];
const number = (value: number, unit: string): Both => [
  `${String(value).replace('.', ',')} ${unit}`,
  `${value} ${unit}`,
];

export const SHEETS: Sheet[] = [
  {
    id: 'emergency',
    title: ['Pięć kroków i telefony', 'Five steps and phone numbers'],
    head: [
      ['Krok', 'Step'],
      ['Co robisz', 'What you do'],
    ],
    rows: [
      [same('1'), ['Wyłącz i zabezpiecz przed załączeniem', 'Switch off and secure']],
      [same('2'), ['Oznacz miejsce wyłączenia', 'Mark the place']],
      [same('3'), ['Sprawdź brak napięcia', 'Check that there is no voltage']],
      [same('4'), ['Uziem, jeśli wymaga tego praca', 'Earth it if the work calls for it']],
      [same('5'), ['Wyznacz miejsce pracy', 'Mark out the work area']],
      [same('112'), ['Numer alarmowy w całej Unii', 'The emergency number across the EU']],
      [same('999'), ['Pogotowie', 'Ambulance']],
      [same('998'), ['Straż pożarna', 'Fire service']],
    ],
    notes: [
      [
        'Porażonego nie dotykaj, dopóki prąd nie jest odłączony.',
        'Do not touch a person in contact with current until it is cut.',
      ],
    ],
    sources: ['work', 'aid', 'aidPatient'],
    read: 'safety',
  },
  {
    id: 'circuits',
    title: ['Typowe obwody w mieszkaniu', 'Typical circuits of a flat'],
    head: [
      ['Obwód', 'Circuit'],
      ['Wyłącznik', 'Breaker'],
      ['Przewód', 'Cable'],
    ],
    rows: [
      [['Oświetlenie', 'Lighting'], same('B10'), ['3 x 1,5 mm²', '3 x 1.5 mm²']],
      [['Gniazda w pokojach', 'Sockets in rooms'], same('B16'), ['3 x 2,5 mm²', '3 x 2.5 mm²']],
      [['Gniazda w kuchni', 'Kitchen sockets'], same('B16'), ['3 x 2,5 mm²', '3 x 2.5 mm²']],
      [['Gniazda w łazience', 'Bathroom sockets'], same('B16'), ['3 x 2,5 mm²', '3 x 2.5 mm²']],
      [
        ['Pralka, piekarnik, zmywarka', 'Washing machine, oven, dishwasher'],
        ['B16, każde osobno', 'B16, one each'],
        ['3 x 2,5 mm²', '3 x 2.5 mm²'],
      ],
      [
        ['Płyta na trzy fazy', 'Hob on three phases'],
        ['3 x B16', '3 x B16'],
        ['5 x 2,5 mm²', '5 x 2.5 mm²'],
      ],
    ],
    notes: [
      [
        'Zalecenie SEP: do 10 gniazd ogólnych i do 20 punktów światła na obwód.',
        'The SEP advice: up to 10 general sockets and up to 20 lighting points on a circuit.',
      ],
      [
        'To punkt wyjścia, nie projekt. Długość i ułożenie przewodu mogą wymagać grubszego.',
        'This is a start, not a design. The length and the way of laying may call for a thicker cable.',
      ],
    ],
    sources: ['boardGuide', 'building'],
    read: 'consumer-unit-diagram',
  },
  {
    id: 'colours',
    title: ['Kolory żył', 'Core colours'],
    figure: 'cable',
    head: [
      ['Przewód', 'Conductor'],
      ['Znak', 'Mark'],
      ['Kolor', 'Colour'],
    ],
    rows: [
      [
        ['Fazowy, jedna faza', 'Line, one phase'],
        same('L'),
        ['brązowy, czarny lub szary', 'brown, black or grey'],
      ],
      [
        ['Fazowe, trzy fazy', 'Line, three phases'],
        same('L1 L2 L3'),
        ['brązowy, czarny, szary', 'brown, black, grey'],
      ],
      [['Neutralny', 'Neutral'], same('N'), ['niebieski', 'blue']],
      [['Ochronny', 'Protective'], same('PE'), ['żółto-zielony', 'green and yellow']],
      [
        ['Ochronno-neutralny', 'Combined PEN'],
        same('PEN'),
        ['żółto-zielony z niebieską końcówką', 'green and yellow with a blue end'],
      ],
    ],
    notes: [
      [
        'W starej instalacji kolor niczego nie gwarantuje. Liczy się pomiar.',
        'In an old installation a colour guarantees nothing. Only a measurement counts.',
      ],
    ],
    sources: ['zpe'],
    read: 'conductors',
  },
  {
    id: 'capacity',
    title: ['Ile prądu zniesie przewód', 'How much current a cable carries'],
    head: [
      ['Miedź', 'Copper'],
      ['W ścianie z izolacją', 'In an insulated wall'],
      ['W rurce', 'In conduit'],
      ['Na ścianie', 'On a wall'],
    ],
    rows: CAPACITY_TABLE.insulated.map(([mm2, value], i) => [
      number(mm2, 'mm²'),
      number(value, 'A'),
      number(CAPACITY_TABLE.conduit[i]![1], 'A'),
      number(CAPACITY_TABLE.wall[i]![1], 'A'),
    ]),
    notes: [
      [
        'Izolacja PVC, dwie obciążone żyły, otoczenie 30°C. Przy 40°C pomnóż przez 0,87.',
        'PVC insulation, two loaded cores, 30°C around. At 40°C multiply by 0.87.',
      ],
      [
        'Kolejność zawsze ta sama: prąd odbiornika, wyłącznik, przewód.',
        'The order is always the same: load current, breaker, cable.',
      ],
    ],
    sources: ['elpar'],
    read: 'cable-size-calculator',
  },
  {
    id: 'limits',
    title: ['Wyniki pomiarów', 'Measurement results'],
    head: [
      ['Pomiar', 'Measurement'],
      ['Dobry wynik', 'A good result'],
    ],
    rows: [
      [
        ['Napięcie L-N', 'Voltage L-N'],
        ['207 do 253 V', '207 to 253 V'],
      ],
      [
        ['Izolacja przy próbie 500 V', 'Insulation, tested at 500 V'],
        ['co najmniej 1 MΩ', 'at least 1 MΩ'],
      ],
      [
        ['Pętla zwarcia, B10', 'Fault loop, B10'],
        ['do 3,06 Ω', 'up to 3.06 Ω'],
      ],
      [
        ['Pętla zwarcia, B16', 'Fault loop, B16'],
        ['do 1,9 Ω', 'up to 1.9 Ω'],
      ],
      [
        ['Różnicówka 30 mA', 'RCD 30 mA'],
        ['15 do 30 mA, do 300 ms', '15 to 30 mA, up to 300 ms'],
      ],
    ],
    notes: [
      [
        'Pętla: 2/3 z 230 V podzielone przez prąd, przy którym wyłącznik działa od razu.',
        'Loop: 2/3 of 230 V divided by the current at which the breaker acts at once.',
      ],
      [
        'Przycisk TEST nie zastępuje pomiaru różnicówki.',
        'The TEST button does not replace measuring an RCD.',
      ],
    ],
    sources: ['grid', 'measuring', 'rcdTimes'],
    read: 'measurements',
  },
  {
    id: 'curves',
    title: ['Litery na wyłącznikach', 'Letters on breakers'],
    figure: 'curves',
    head: [
      ['Litera', 'Letter'],
      ['Zwarcie wyłącza przy', 'A short trips it at'],
      ['Aparat 16 A', 'A 16 A device'],
      ['Do czego', 'Used for'],
    ],
    rows: [
      [
        same('B'),
        ['3 do 5 razy In', '3 to 5 times In'],
        ['48 do 80 A', '48 to 80 A'],
        ['światło i gniazda', 'lights and sockets'],
      ],
      [
        same('C'),
        ['5 do 10 razy In', '5 to 10 times In'],
        ['80 do 160 A', '80 to 160 A'],
        ['silniki', 'motors'],
      ],
      [
        same('D'),
        ['10 do 20 razy In', '10 to 20 times In'],
        ['160 do 320 A', '160 to 320 A'],
        ['transformatory', 'transformers'],
      ],
    ],
    notes: [
      [
        'Małe przeciążenie trwa długo: przy 1,45 In aparat ma na wyłączenie godzinę.',
        'A small overload lasts: at 1.45 In the device has an hour to trip.',
      ],
    ],
    sources: ['eti'],
    read: 'protection',
  },
  {
    id: 'bathroom',
    title: ['Strefy w łazience', 'Bathroom zones'],
    figure: 'bathroom',
    head: [
      ['Strefa', 'Zone'],
      ['Gdzie', 'Where'],
    ],
    rows: [
      [same('0'), ['wnętrze wanny lub brodzika', 'inside the bath or the tray']],
      [same('1'), ['nad nimi, do 225 cm od podłogi', 'above them, up to 225 cm from the floor']],
      [
        same('2'),
        ['60 cm poza strefą 1, do tej samej wysokości', '60 cm beyond zone 1, to the same height'],
      ],
    ],
    notes: [
      [
        'W strefach 1 i 2 sprzęt ma co najmniej IPX4. Gniazda 230 V stoją poza strefami.',
        'In zones 1 and 2 equipment is at least IPX4. 230 V sockets stand outside the zones.',
      ],
      [
        'Prysznic bez brodzika: strefa 1 sięga 120 cm, strefy 2 nie ma.',
        'A shower without a tray: zone 1 reaches 120 cm and there is no zone 2.',
      ],
      [
        'Każdy obwód łazienki chroni różnicówka do 30 mA.',
        'An RCD of up to 30 mA protects every circuit of the bathroom.',
      ],
    ],
    sources: ['bathroom', 'bathroomSizes', 'rcdUse'],
    read: 'rooms',
  },
  {
    id: 'socket',
    title: ['Gniazdo od przodu', 'A socket from the front'],
    figure: 'socketFront',
    head: [
      ['Zacisk', 'Terminal'],
      ['Przewód', 'Conductor'],
      ['Kolor', 'Colour'],
    ],
    rows: [
      [
        ['Bolec', 'Pin'],
        ['ochronny PE', 'protective PE'],
        ['żółto-zielony', 'green and yellow'],
      ],
      [
        ['Lewy styk', 'Left contact'],
        ['fazowy L', 'line L'],
        ['brązowy, czarny lub szary', 'brown, black or grey'],
      ],
      [
        ['Prawy styk', 'Right contact'],
        ['neutralny N', 'neutral N'],
        ['niebieski', 'blue'],
      ],
    ],
    notes: [['Bolec u góry, patrzysz od przodu.', 'The pin is up and you look from the front.']],
    sources: ['measuring', 'zpe'],
    read: 'socket-wiring',
  },
  {
    id: 'trench',
    title: ['Kabel w ziemi', 'A cable in the ground'],
    figure: 'trench',
    head: [
      ['Gdzie', 'Where'],
      ['Najmniejsza głębokość', 'Smallest depth'],
    ],
    rows: [
      [
        ['Działka, trawnik', 'Plot, lawn'],
        ['70 cm', '70 cm'],
      ],
      [
        ['Pod chodnikiem, zasilanie lamp', 'Under a pavement, supply of lamps'],
        ['50 cm', '50 cm'],
      ],
      [
        ['Pole, las (Enea Operator)', 'Field, forest (Enea Operator)'],
        ['100 cm', '100 cm'],
      ],
    ],
    notes: [
      [
        'Kable do 1 kV, mierzone od powierzchni gruntu do górnej powierzchni kabla.',
        'Cables up to 1 kV, measured from the ground to the top of the cable.',
      ],
    ],
    sources: ['cables', 'enea'],
    read: 'underground-cables',
  },
  {
    id: 'formulas',
    title: ['Wzory z przykładem', 'Formulas with an example'],
    head: [
      ['Szukasz', 'You need'],
      ['Wzór', 'Formula'],
      ['Przykład', 'Example'],
    ],
    rows: [
      [
        ['Prąd, jedna faza', 'Current, one phase'],
        same('I = P / U'),
        ['2200 W / 230 V = 9,6 A', '2200 W / 230 V = 9.6 A'],
      ],
      [
        ['Prąd, trzy fazy', 'Current, three phases'],
        same('I = P / (√3 · 400 V · cos φ)'),
        ['11 kW, cos φ = 1: 15,9 A', '11 kW, cos φ = 1: 15.9 A'],
      ],
      [['Opór', 'Resistance'], same('R = U / I'), ['230 V / 10 A = 23 Ω', '230 V / 10 A = 23 Ω']],
      [
        ['Energia', 'Energy'],
        same('E = P · t'),
        ['2 kW przez 3 h = 6 kWh', '2 kW for 3 h = 6 kWh'],
      ],
      [
        ['Spadek napięcia, jedna faza', 'Voltage drop, one phase'],
        ['200 · P · l / (56 · S · U²)', '200 · P · l / (56 · S · U²)'],
        ['2200 W, 20 m, 2,5 mm²: 1,2 %', '2200 W, 20 m, 2.5 mm²: 1.2 %'],
      ],
    ],
    notes: [
      [
        'P w watach, l w metrach, S w mm². Wynik ostatniego wzoru jest w procentach.',
        'P in watts, l in metres, S in mm². The last formula gives percent.',
      ],
    ],
    sources: ['elpar'],
    read: 'calculators',
  },
];
