/*
 * The house in the opening of the home page: where every lamp picture lies on
 * the dusk picture, which circuit feeds it, how its cables run behind the
 * walls and where the rooms are. Written from the camera of the 3D scene in
 * .tools/house, so the numbers are pixels of a 2400 by 1344 picture.
 */
export const HOUSE_WIDTH = 2400;
export const HOUSE_HEIGHT = 1344;
export type CircuitId = 'down' | 'up' | 'sockets' | 'kitchen' | 'bath';
export type RoomId = 'bath' | 'landing' | 'bed' | 'kitchen' | 'hall' | 'living';
export interface Lamp {
  id: string;
  box: readonly [x: number, y: number, width: number, height: number];
}
export interface HouseCircuit {
  id: CircuitId;
  amps: number;
  lamps: readonly Lamp[];
  wires: readonly string[];
}

export const HOUSE_CIRCUITS: readonly HouseCircuit[] = [
  {
    id: 'down',
    amps: 10,
    lamps: [
      { id: 'kitchen', box: [704, 536, 1552, 808] },
      { id: 'hall', box: [920, 192, 1376, 1152] },
      { id: 'living', box: [920, 368, 1480, 976] },
    ],
    wires: [
      'M1587 618L1587 555L1476 558L1475 537L1519 564L1519 593',
      'M1476 558L1072 569L1071 547L1081 578L1083 672',
      'M1587 555L1849 548L1849 527L1914 549L1913 586',
    ],
  },
  {
    id: 'up',
    amps: 10,
    lamps: [
      { id: 'bath', box: [536, 192, 1256, 1152] },
      { id: 'landing', box: [912, 192, 1368, 1152] },
      { id: 'bed', box: [1328, 192, 1072, 1152] },
    ],
    wires: [
      'M1598 618L1598 574L1639 572L1640 249L1490 249L1490 228L1539 228L1539 268',
      'M1490 249L1116 250L1115 228L1126 228L1126 235',
      'M1640 249L1889 248L1889 227L1955 228L1954 280',
    ],
  },
  {
    id: 'sockets',
    amps: 16,
    lamps: [
      { id: 'tv', box: [1344, 528, 984, 816] },
      { id: 'floorlamp', box: [1192, 192, 1080, 1152] },
      { id: 'bedside', box: [1680, 192, 600, 1152] },
    ],
    wires: [
      'M1587 693L1588 770L1832 759L1833 690',
      'M1606 617L1606 589L1632 588L1632 469L1354 475',
      'M1632 469L2007 462L2008 443',
    ],
  },
  {
    id: 'kitchen',
    amps: 16,
    lamps: [{ id: 'worktop', box: [904, 552, 608, 792] }],
    wires: ['M1575 694L1575 760L1132 780L1131 726', 'M1131 726L1129 651L1174 649'],
  },
  {
    id: 'bath',
    amps: 16,
    lamps: [{ id: 'mirror', box: [856, 192, 920, 1152] }],
    wires: [
      'M1577 618L1577 565L1623 563L1623 269L1257 270L1259 408',
      'M1257 270L1189 270L1190 306',
    ],
  },
];

export const HOUSE_ROOMS: readonly { id: RoomId; circuit: CircuitId; shape: string }[] = [
  { id: 'bath', circuit: 'up', shape: '956,565 1341,555 1337,226 947,226' },
  { id: 'landing', circuit: 'up', shape: '1356,555 1752,544 1754,226 1352,226' },
  { id: 'bed', circuit: 'up', shape: '1766,543 2234,531 2242,226 1768,226' },
  { id: 'kitchen', circuit: 'down', shape: '966,927 1344,906 1341,587 957,599' },
  { id: 'hall', circuit: 'down', shape: '1359,905 1749,884 1752,575 1356,587' },
  { id: 'living', circuit: 'down', shape: '1763,883 2225,857 2233,561 1765,575' },
];
