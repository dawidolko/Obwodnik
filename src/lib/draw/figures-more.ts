/*
 * Drawings for the modules beyond sockets: the terminal board of a motor, the
 * kinds of residual current, a solar installation and a car charger.
 * board: Upper row W2, U2, V2 and lower row U1, V1, W1, as on a real motor.
 * nameplate: One made-up example; its power, voltages, currents and power factor
 * agree with each other. bars: Lengths are shares of the current in delta.
 * chain: Boxes from left to right joined by wires; `rows` are the words in a box.
 */
import type { Figure, Panel } from './figures.ts';
import { circle, path, rect, text } from './svg.ts';

const t = (
  x: number,
  y: number,
  value: string,
  cls = 'f-text',
  anchor: 'start' | 'middle' | 'end' = 'middle',
) => text(x, y, value, cls, anchor);
const wire = (d: string, kind: string) => path(d, `f-wire f-${kind}-line`);
const panel = (w: number, h: number, name: string, inner: string): Panel => ({
  viewBox: `0 0 ${w} ${h}`,
  inner: rect(1, 1, w - 2, h - 2, 'f-frame', 6) + t(16, 30, name, 'f-big', 'start') + inner,
});
const words = (x: number, y: number, rows: string[]) =>
  rows.map((row, i) => t(x, y + i * 20, row, 'f-text', 'start')).join('');

const COLUMNS = [80, 170, 260];
const UP = 92;
const LOW = 162;
function board(links: string): string {
  const row = (y: number, names: string[], above: boolean) =>
    COLUMNS.map(
      (x, i) =>
        circle(x, y, 13, 'f-clamp') +
        circle(x, y, 5, 'f-dot') +
        t(x + (above ? 0 : 24), above ? y - 22 : y + 28, names[i]!, 'f-strong'),
    ).join('');
  return (
    rect(36, 50, 268, 150, 'f-plate', 10) +
    COLUMNS.map((x, i) => wire(`M${x} ${LOW}V232`, ['brown', 'black', 'grey'][i]!)).join('') +
    links +
    row(UP, ['W2', 'U2', 'V2'], true) +
    row(LOW, ['U1', 'V1', 'W1'], false) +
    COLUMNS.map((x, i) => t(x, 250, `L${i + 1}`, 'f-strong')).join('')
  );
}

export function starDelta(pl: boolean): Figure {
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Tabliczka zaciskowa silnika. Górny rząd: W2, U2, V2. Dolny rząd: U1, V1, W1, tu wchodzi zasilanie. Gwiazda: jedna pozioma zwora łączy górny rząd. Trójkąt: trzy pionowe zwory W2 z U1, U2 z V1, V2 z W1.'
      : 'The terminal board of a motor. Upper row: W2, U2, V2. Lower row: U1, V1, W1, where the supply enters. Star: one horizontal link joins the upper row. Delta: three vertical links W2 to U1, U2 to V1, V2 to W1.',
    panels: [
      panel(
        340,
        304,
        pl ? 'Gwiazda, jedna zwora' : 'Star, one link',
        board(rect(66, UP - 9, 208, 18, 'f-copper', 9)) +
          words(16, 284, [pl ? 'Mniejszy prąd rozruchu.' : 'A smaller starting current.']),
      ),
      panel(
        340,
        304,
        pl ? 'Trójkąt, trzy zwory' : 'Delta, three links',
        board(COLUMNS.map((x) => rect(x - 9, UP - 14, 18, 98, 'f-copper', 9)).join('')) +
          words(16, 284, [pl ? 'Pełna moc przy pracy.' : 'Full power while running.']),
      ),
    ],
  };
}

const RATING = { power: 1.5, delta: 5.9, star: 3.4, factor: 0.79, speed: 1420 };

export function nameplate(pl: boolean): Figure {
  const n = (value: number) => String(value).replace('.', pl ? ',' : '.');
  const row = (y: number, sign: string, volts: string, amps: number, note: string) =>
    path(sign, 'f-line') +
    t(104, y + 5, volts, 'f-big', 'start') +
    t(196, y + 5, `${n(amps)} A`, 'f-big', 'start') +
    t(280, y + 5, note, 'f-text', 'start');
  return {
    viewBox: '0 0 420 292',
    label: pl
      ? 'Przykładowa tabliczka znamionowa silnika 1,5 kW. Trójkąt: 230 V i 5,9 A. Gwiazda: 400 V i 3,4 A. W polskiej sieci trójfazowej 400 V obowiązuje wiersz z gwiazdą.'
      : 'An example nameplate of a 1.5 kW motor. Delta: 230 V and 5.9 A. Star: 400 V and 3.4 A. On a 400 V three-phase network the row with the star applies.',
    inner:
      rect(8, 8, 404, 226, 'f-plate', 8) +
      [
        [22, 22],
        [398, 22],
        [22, 220],
        [398, 220],
      ]
        .map(([x, y]) => circle(x!, y!, 5, 'f-clamp'))
        .join('') +
      t(44, 46, pl ? 'Silnik 3-fazowy' : '3-phase motor', 'f-big', 'start') +
      t(376, 46, `${n(RATING.power)} kW`, 'f-big', 'end') +
      path('M28 64H392', 'f-axis') +
      row(94, 'M44 104h32l-16 -26z', '230 V', RATING.delta, pl ? 'trójkąt' : 'delta') +
      rect(28, 118, 364, 46, 'f-frame', 4) +
      row(
        142,
        'M60 142v15M60 142l-15 -13M60 142l15 -13',
        '400 V',
        RATING.star,
        pl ? 'gwiazda' : 'star',
      ) +
      path('M28 178H392', 'f-axis') +
      t(44, 206, `${RATING.speed}/min`, 'f-text', 'start') +
      t(150, 206, `cos φ ${n(RATING.factor)}`, 'f-text', 'start') +
      t(258, 206, '50 Hz', 'f-text', 'start') +
      t(330, 206, 'IP55', 'f-text', 'start') +
      words(
        12,
        262,
        pl
          ? [
              'Sieć 400 V: liczy się wiersz 400 V, czyli gwiazda.',
              'Przykład. Czytaj tabliczkę swojego silnika.',
            ]
          : [
              'A 400 V network: the 400 V row counts, so star.',
              'An example. Read the plate of your own motor.',
            ],
      ),
  };
}

export function starStart(pl: boolean): Figure {
  const bar = (y: number, name: string, delta: string, star: string) =>
    t(8, y, name, 'f-big', 'start') +
    rect(100, y + 14, 306, 30, 'f-trip') +
    rect(100, y + 52, 102, 30, 'f-band') +
    t(92, y + 34, delta, 'f-text', 'end') +
    t(92, y + 72, star, 'f-text', 'end') +
    t(214, y + 72, '1/3', 'f-strong', 'start');
  const names = pl ? ['w trójkącie', 'w gwieździe'] : ['in delta', 'in star'];
  return {
    viewBox: '0 0 420 252',
    label: pl
      ? 'Rozruch w gwieździe: prąd pobierany z sieci i moment na wale mają jedną trzecią wartości, które byłyby przy rozruchu w trójkącie.'
      : 'Starting in star: the current from the network and the torque on the shaft are one third of what they would be in delta.',
    inner:
      bar(22, pl ? 'Prąd z sieci' : 'Current from the network', names[0]!, names[1]!) +
      path('M8 124H412', 'f-axis') +
      bar(154, pl ? 'Moment na wale' : 'Torque on the shaft', names[0]!, names[1]!),
  };
}

export function relayPlace(pl: boolean): Figure {
  const line = (y: number, box: number, amps: string, note: string) =>
    wire(`M20 ${y}H400`, 'brown') +
    rect(box, y - 24, 104, 48, 'f-plate', 4) +
    t(box + 52, y + 6, amps, 'f-big') +
    t(20, y + 50, note, 'f-text', 'start');
  return {
    viewBox: '0 0 420 256',
    label: pl
      ? 'Dwa miejsca przekaźnika przy silniku 20 A. W przewodzie zasilającym nastawa to 20 A. W szereg z uzwojeniem nastawa to 11,6 A, czyli 0,58 razy 20 A.'
      : 'Two places of the relay for a 20 A motor. In the supply wire it is set to 20 A. In series with a winding it is set to 11.6 A, that is 0.58 times 20 A.',
    inner:
      t(20, 24, pl ? 'W przewodzie zasilającym' : 'In the supply wire', 'f-strong', 'start') +
      line(64, 158, '20 A', pl ? 'cały prąd z tabliczki' : 'the whole nameplate current') +
      t(20, 150, pl ? 'W szereg z uzwojeniem' : 'In series with a winding', 'f-strong', 'start') +
      line(188, 158, pl ? '11,6 A' : '11.6 A', '20 A × 0,58'.replace(',', pl ? ',' : '.')),
  };
}

export function inverterPlace(pl: boolean): Figure {
  const yes = (x: number, y: number) =>
    circle(x, y, 15, 'f-green') + path(`M${x - 7} ${y}l5 6l9 -11`, 'f-tick');
  const no = (x: number, y: number) =>
    path(`M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18`, 'f-stop');
  const inverter = (x: number, y: number) =>
    rect(x, y, 40, 52, 'f-clamp', 4) + path(`M${x + 8} ${y + 16}q6 -10 12 0t12 0`, 'f-seal-mark');
  return {
    viewBox: '0 0 420 330',
    label: pl
      ? 'Przekrój domu. Falownik wolno powiesić na ścianie zewnętrznej albo w kotłowni z czujką dymu. Nie w sypialni.'
      : 'A section of a house. An inverter may hang on an outside wall or in a boiler room with a smoke detector. Not in a bedroom.',
    inner:
      path('M96 118L238 30L380 118', 'f-thick f-none') +
      path('M150 76L222 32', 'f-wave f-l2') +
      rect(112, 118, 252, 176, 'f-plate') +
      path('M112 206H364M238 206V294', 'f-line') +
      path('M8 294H412', 'f-thick') +
      inverter(66, 180) +
      yes(40, 206) +
      t(52, 258, pl ? 'na zewnątrz' : 'outdoors', 'f-strong') +
      inverter(130, 226) +
      yes(206, 252) +
      circle(206, 214, 8, 'f-seal') +
      t(174, 318, pl ? 'kotłownia i czujka' : 'boiler room, detector', 'f-strong') +
      rect(262, 262, 84, 22, 'f-hold', 3) +
      inverter(130, 136) +
      no(206, 162) +
      t(294, 168, pl ? 'sypialnia' : 'bedroom', 'f-strong') +
      t(301, 240, pl ? 'salon' : 'living room', 'f-text'),
  };
}

const plot = (x: number, y: number, width: number, value: (at: number) => number): string =>
  `M${Array.from({ length: 97 }, (_, i) => `${(x + (width * i) / 96).toFixed(1)} ${(y - value(i / 96)).toFixed(1)}`).join('L')}`;

export function rcdTypes(pl: boolean): Figure {
  const turn = Math.PI * 4;
  const rows: [string, string, (at: number) => number, boolean[]][] = [
    [
      pl ? 'przemienny' : 'alternating',
      '',
      (a) => 17 * Math.sin(turn * a),
      [true, true, true, true],
    ],
    [
      pl ? 'pulsujący' : 'pulsating',
      '',
      (a) => 17 * Math.max(0, Math.sin(turn * a)),
      [false, true, true, true],
    ],
    [
      pl ? 'mieszany' : 'mixed',
      pl ? 'do 1 kHz' : 'up to 1 kHz',
      (a) => 11 * Math.sin(turn * a) + 6 * Math.sin(turn * 7 * a),
      [false, false, true, true],
    ],
    [pl ? 'gładki stały' : 'smooth DC', '', () => 12, [false, false, false, true]],
  ];
  const at = (i: number) => 236 + i * 48;
  return {
    viewBox: '0 0 420 306',
    label: pl
      ? 'Jaki prąd różnicowy zauważa każdy typ. AC: tylko przemienny. A: także pulsujący. F: także mieszany do 1 kHz. B: także gładki prąd stały.'
      : 'Which residual current each type notices. AC: alternating only. A: pulsating too. F: mixed up to 1 kHz too. B: smooth DC too.',
    inner:
      ['AC', 'A', 'F', 'B'].map((name, i) => t(at(i), 28, name, 'f-big')).join('') +
      rows
        .map(([name, more, wave, sees], i) => {
          const y = 74 + i * 64;
          return (
            path(`M8 ${y - 32}H412`, 'f-axis') +
            path(`M12 ${y}H92`, 'f-axis') +
            path(plot(12, y, 80, wave), 'f-wave f-l1') +
            t(104, more ? y - 4 : y + 5, name, 'f-strong', 'start') +
            (more ? t(104, y + 15, more, 'f-text', 'start') : '') +
            sees
              .map((yes, k) =>
                yes
                  ? circle(at(k), y, 13, 'f-green') + path(`M${at(k) - 6} ${y}l4 5l8 -10`, 'f-tick')
                  : path(`M${at(k) - 7} ${y}h14`, 'f-axis'),
              )
              .join('')
          );
        })
        .join(''),
  };
}

interface Box {
  x: number;
  w: number;
  rows: string[];
}
const boxes = (y: number, h: number, list: Box[]) =>
  list
    .map(
      ({ x, w, rows }) =>
        rect(x, y, w, h, 'f-plate', 4) +
        rows
          .map((row, i) =>
            t(
              x + w / 2,
              y + h / 2 + 5 + (i - (rows.length - 1) / 2) * 19,
              row,
              i ? 'f-text' : 'f-strong',
            ),
          )
          .join(''),
    )
    .join('');

export function solarChain(pl: boolean): Figure {
  const sun =
    circle(52, 66, 13, 'f-lamp') +
    path('M52 44v-6M30 66h-6M74 66h6M36 50l-4-4M68 50l4-4', 'f-line');
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Droga prądu z paneli. Prąd stały: panele, wyłącznik DC, falownik. Prąd przemienny: falownik, zabezpieczenia w rozdzielnicy, licznik dwukierunkowy i sieć.'
      : 'The way of current from solar panels. Direct current: panels, DC switch, inverter. Alternating current: inverter, protection in the consumer unit, a two-way meter and the grid.',
    panels: [
      panel(
        380,
        236,
        pl ? 'Prąd stały (DC)' : 'Direct current (DC)',
        sun +
          wire('M96 126H284', 'brown') +
          wire('M96 144H284', 'black') +
          boxes(100, 70, [
            { x: 14, w: 92, rows: [pl ? 'Panele' : 'Panels'] },
            { x: 140, w: 100, rows: [pl ? 'Wyłącznik' : 'Switch', 'DC'] },
            { x: 274, w: 92, rows: [pl ? 'Falownik' : 'Inverter'] },
          ]) +
          words(
            14,
            200,
            pl
              ? ['Napięcie jest, dopóki pada światło,', 'także po odłączeniu domu od sieci.']
              : [
                  'There is voltage as long as there is light,',
                  'even with the house cut off from the grid.',
                ],
          ),
      ),
      panel(
        380,
        190,
        pl ? 'Prąd przemienny (AC)' : 'Alternating current (AC)',
        wire('M80 80H340', 'brown') +
          wire('M80 98H340', 'blue') +
          boxes(54, 70, [
            { x: 8, w: 80, rows: [pl ? 'Falownik' : 'Inverter'] },
            {
              x: 98,
              w: 124,
              rows: [pl ? 'Rozdzielnica' : 'Board', pl ? 'zabezpieczenia' : 'protection'],
            },
            { x: 232, w: 82, rows: [pl ? 'Licznik' : 'Meter', pl ? '2 kierunki' : '2 ways'] },
            { x: 324, w: 48, rows: [pl ? 'Sieć' : 'Grid'] },
          ]) +
          words(
            14,
            154,
            pl
              ? [
                  'Nadwyżka wychodzi przez licznik do sieci.',
                  'Dom bierze z paneli i z sieci naraz.',
                ]
              : [
                  'What is left goes through the meter to the grid.',
                  'The house takes from both at once.',
                ],
          ),
      ),
    ],
  };
}

export function carCharger(pl: boolean): Figure {
  return {
    viewBox: '0 0 420 250',
    label: pl
      ? 'Obwód ładowarki samochodu: w rozdzielnicy własny wyłącznik nadprądowy i różnicówka 30 mA co najmniej typu A, dalej osobny przewód, ładowarka, która sama wykrywa 6 mA prądu stałego, i samochód.'
      : 'The circuit of a car charger: its own circuit breaker and a 30 mA RCD of at least type A in the board, then a separate cable, a charger that detects 6 mA of direct current itself, and the car.',
    inner:
      rect(8, 40, 160, 150, 'f-frame', 6) +
      t(20, 64, pl ? 'Rozdzielnica' : 'Consumer unit', 'f-strong', 'start') +
      rect(22, 80, 60, 92, 'f-plate', 4) +
      rect(94, 80, 60, 92, 'f-plate', 4) +
      t(52, 122, 'B16', 'f-strong') +
      t(52, 142, pl ? 'lub B32' : 'or B32') +
      t(124, 112, 'RCD', 'f-strong') +
      t(124, 131, pl ? 'typ A' : 'type A') +
      t(124, 150, '30 mA') +
      wire('M82 126H94M154 126H214M302 126H334', 'brown') +
      rect(212, 76, 92, 100, 'f-plate', 8) +
      t(258, 108, pl ? 'Ładowarka' : 'Charger', 'f-strong') +
      t(258, 130, pl ? 'wykrywa' : 'detects') +
      t(258, 150, '6 mA DC') +
      path('M334 140v-20l14-4l12-20h34l14 22v22z', 'f-plate') +
      circle(350, 142, 10, 'f-dot') +
      circle(392, 142, 10, 'f-dot') +
      t(371, 178, pl ? 'Auto' : 'Car', 'f-strong') +
      t(
        12,
        222,
        pl
          ? 'Jeden obwód, jeden przewód i nic więcej na nim.'
          : 'One circuit, one cable and nothing else on it.',
        'f-text',
        'start',
      ),
  };
}
