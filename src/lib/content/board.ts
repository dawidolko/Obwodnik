/*
 * What is what on the photograph of a real consumer unit (railBoard). The
 * areas are in the pixels of the 900 by 1200 copy; `page` is where each
 * device is described. Only what the picture itself shows is claimed.
 */
import type { Lang } from '../site.ts';

type Area = [x: number, y: number, w: number, h: number];
interface Item extends Record<Lang, [name: string, what: string]> {
  page: string;
  areas: Area[];
}

export const BOARD: Item[] = [
  {
    page: 'rcd4',
    areas: [
      [166, 194, 186, 224],
      [180, 496, 178, 206],
    ],
    pl: [
      'Wyłącznik różnicowoprądowy',
      'Niebieski przycisk to test. Wyłącza, gdy część prądu wraca inną drogą niż przewodem N.',
    ],
    en: [
      'Residual-current device',
      'The blue button is the test. It trips when some current returns by another way than N.',
    ],
  },
  {
    page: 'mcb',
    areas: [
      [354, 194, 280, 224],
      [360, 496, 218, 206],
      [661, 496, 56, 206],
      [541, 772, 43, 204],
    ],
    pl: [
      'Wyłączniki nadprądowe',
      'Jeden na obwód: gniazda, światło, pralka. Wyłączają przy zwarciu i przeciążeniu.',
    ],
    en: [
      'Circuit breakers',
      'One for each circuit: sockets, lights, washing machine. They trip on a short circuit or overload.',
    ],
  },
  {
    page: 'protection',
    areas: [[580, 496, 79, 206]],
    pl: [
      'Różnicówka z członem nadprądowym',
      'Dwa zabezpieczenia w jednym aparacie: B16 i 30 mA. Żółty przycisk to test.',
    ],
    en: [
      'Combined device (RCBO)',
      'Two kinds of protection in one: B16 and 30 mA. The yellow button is the test.',
    ],
  },
  {
    page: 'consumer-unit',
    areas: [[196, 772, 172, 206]],
    pl: [
      'Ogranicznik przepięć',
      'Zaciski L1, L2, L3 i N. Zielone okienka mówią, że wkładki są sprawne.',
    ],
    en: [
      'Surge protective device',
      'Terminals L1, L2, L3 and N. Green windows say that the modules are in order.',
    ],
  },
  {
    page: 'isolator',
    areas: [[370, 780, 126, 192]],
    pl: ['Łącznik trójbiegunowy', 'Jedna wspólna dźwignia rozłącza trzy fazy naraz.'],
    en: ['Three-pole switch', 'One common lever disconnects three lines at the same time.'],
  },
  {
    page: 'consumer-unit',
    areas: [[498, 772, 42, 184]],
    pl: [
      'Lampki obecności faz',
      'Trzy zielone lampki, po jednej na fazę. Gdy jedna gaśnie, brakuje tej fazy.',
    ],
    en: [
      'Phase indicator lights',
      'Three green lamps, one for each line. If one goes out, that line is missing.',
    ],
  },
  {
    page: 'busN',
    areas: [
      [666, 180, 42, 238],
      [728, 498, 30, 220],
    ],
    pl: [
      'Listwy neutralne N',
      'Niebieskie przewody. Dwie listwy, po jednej przy każdym rzędzie z różnicówką.',
    ],
    en: [
      'Neutral bars N',
      'Blue wires. Two bars, one beside each row with a residual-current device.',
    ],
  },
  {
    page: 'busPE',
    areas: [[612, 770, 84, 200]],
    pl: ['Listwy ochronne PE', 'Tu schodzą się żółto-zielone przewody ze wszystkich obwodów.'],
    en: ['Protective bars PE', 'The green and yellow wires of all circuits meet here.'],
  },
];
