/*
 * The explanatory drawings of the chapters, made of plain shapes with classes
 * from figures.css. Words come in through a small dictionary per language, so
 * a drawing is the same in both.
 */
import type { FigureId } from '../content/types.ts';
import type { Lang } from '../site.ts';
import { circle, path, rect, text } from './svg.ts';

export interface Figure {
  viewBox: string;
  inner: string;
  label: string;
}

const t = (
  x: number,
  y: number,
  value: string,
  cls = 'f-text',
  anchor: 'start' | 'middle' | 'end' = 'middle',
) => text(x, y, value, cls, anchor);

const wave = (x: number, y: number, w: number, a: number, shift: number) => {
  const points = Array.from({ length: 91 }, (_, i) => {
    const px = x + (w * i) / 90;
    const py = y - a * Math.sin(((i / 90) * 2 + shift) * 2 * Math.PI);
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  });
  return `M${points.join('L')}`;
};

function waves(pl: boolean): Figure {
  const x = 60;
  const w = 560;
  return {
    viewBox: '0 0 700 250',
    label: pl
      ? 'Wykres napięcia trzech faz w czasie: trzy jednakowe fale L1, L2 i L3 przesunięte o jedną trzecią okresu, okres trwa 20 milisekund.'
      : 'Voltage of three phases over time: three identical waves L1, L2 and L3 shifted by a third of a cycle, one cycle lasts 20 milliseconds.',
    inner:
      path(`M${x} 20V210M${x} 115H${x + w + 20}`, 'f-axis') +
      path(wave(x, 115, w, 80, 0), 'f-wave f-l1') +
      path(wave(x, 115, w, 80, -1 / 3), 'f-wave f-l2') +
      path(wave(x, 115, w, 80, -2 / 3), 'f-wave f-l3') +
      t(x + 70, 26, 'L1', 'f-strong') +
      t(x + 163, 26, 'L2', 'f-strong') +
      t(x + 257, 26, 'L3', 'f-strong') +
      path(`M${x} 222H${x + w / 2}M${x} 216v12M${x + w / 2} 216v12`, 'f-axis') +
      t(x + w / 4, 243, pl ? 'jeden okres: 20 ms' : 'one cycle: 20 ms') +
      t(x + w + 24, 134, pl ? 'czas' : 'time', 'f-text', 'end') +
      t(48, 28, 'U', 'f-strong', 'end'),
  };
}

function cable(pl: boolean): Figure {
  const core = (cx: number, cls: string, stripe: boolean) =>
    circle(cx, 95, 34, `f-core ${cls}`) +
    (stripe
      ? path(
          `M${cx - 30} 79A34 34 0 0 1 ${cx + 30} 79L${cx + 13} 87A15 15 0 0 0 ${cx - 13} 87ZM${cx - 30} 111A34 34 0 0 0 ${cx + 30} 111L${cx + 13} 103A15 15 0 0 1 ${cx - 13} 103Z`,
          'f-yellow',
        )
      : '') +
    circle(cx, 95, 15, 'f-copper');
  const row = (y: number, x: number, main: string, sub: string) =>
    path(`M${x} 129V${y - 5}H400`, 'f-lead') +
    t(410, y, main, 'f-strong', 'start') +
    t(410, y + 18, sub, 'f-text', 'start');
  return {
    viewBox: '0 0 700 270',
    label: pl
      ? 'Przekrój przewodu trzyżyłowego: żyła brązowa L, żółto-zielona PE i niebieska N we wspólnej powłoce.'
      : 'Cross-section of a three-core cable: brown L, green and yellow PE and blue N cores in one sheath.',
    inner:
      rect(20, 40, 290, 110, 'f-sheath', 55) +
      core(80, 'f-brown', false) +
      core(165, 'f-green', true) +
      core(250, 'f-blue', false) +
      t(165, 28, pl ? 'powłoka' : 'sheath') +
      row(165, 250, 'N', pl ? 'neutralny, niebieski' : 'neutral, blue') +
      row(207, 165, 'PE', pl ? 'ochronny, żółto-zielony' : 'protective, green and yellow') +
      row(249, 80, 'L', pl ? 'fazowy, brązowy' : 'line, brown'),
  };
}

function protection(pl: boolean): Figure {
  const column = (x: number, title: string, watches: string[], saves: string, icon: string) =>
    rect(x, 10, 210, 230, 'f-plate', 5) +
    path(`M${x} 52H${x + 210}`, 'f-axis') +
    t(x + 105, 38, title, 'f-strong') +
    icon +
    t(x + 105, 162, watches[0]!) +
    t(x + 105, 182, watches[1]!) +
    t(x + 105, 220, saves, 'f-strong');
  return {
    viewBox: '0 0 700 250',
    label: pl
      ? 'Wyłącznik nadprądowy mierzy wielkość prądu i chroni przewód. Różnicowoprądowy porównuje prąd wychodzący i powracający i chroni człowieka. Ogranicznik przepięć reaguje na skok napięcia i chroni sprzęt.'
      : 'A circuit breaker measures how large the current is and protects the cable. A residual-current device compares outgoing and returning current and protects a person. A surge protective device reacts to a voltage peak and protects equipment.',
    inner:
      column(
        10,
        pl ? 'nadprądowy' : 'circuit breaker',
        pl
          ? ['Ile prądu płynie?', 'Zwarcie, przeciążenie']
          : ['How much current?', 'Short, overload'],
        pl ? 'chroni przewód' : 'protects the cable',
        path('M75 100H155', 'f-thick') + path('M141 84l18 16-18 16', 'f-thick f-none'),
      ) +
      column(
        245,
        pl ? 'różnicowoprądowy' : 'residual-current',
        pl ? ['Czy tyle samo wraca?', 'Upływ do ziemi'] : ['Does as much return?', 'Leak to earth'],
        pl ? 'chroni człowieka' : 'protects a person',
        path('M305 88H385M373 76l14 12-14 12M395 118H315M327 106l-14 12 14 12', 'f-thick f-none'),
      ) +
      column(
        480,
        pl ? 'przepięciowy' : 'surge device',
        pl
          ? ['Czy napięcie skoczyło?', 'Wyładowanie w linię']
          : ['Did voltage jump?', 'Lightning on a line'],
        pl ? 'chroni sprzęt' : 'protects equipment',
        path('M535 116H575L588 72L600 116H636', 'f-thick f-none'),
      ),
  };
}

function curves(pl: boolean): Figure {
  const x = (n: number) => 90 + (Math.log(n) / Math.log(30)) * 580;
  const row = (y: number, name: string, from: number, to: number) =>
    t(30, y + 23, name, 'f-big') +
    rect(x(1), y, x(from) - x(1), 34, 'f-hold') +
    rect(x(from), y, x(to) - x(from), 34, 'f-band') +
    rect(x(to), y, x(30) - x(to), 34, 'f-trip') +
    t((x(from) + x(to)) / 2, y + 23, `${from}–${to}`, 'f-strong f-on');
  return {
    viewBox: '0 0 700 262',
    label: pl
      ? 'Pasma działania natychmiastowego: B od 3 do 5, C od 5 do 10, D od 10 do 20 razy prąd znamionowy. Poniżej pasma wyłącznik natychmiast nie działa, powyżej działa na pewno.'
      : 'Bands of instantaneous tripping: B from 3 to 5, C from 5 to 10, D from 10 to 20 times the rated current. Below the band the breaker does not trip at once, above it always does.',
    inner:
      row(20, 'B', 3, 5) +
      row(68, 'C', 5, 10) +
      row(116, 'D', 10, 20) +
      path(`M${x(1)} 164H${x(30)}`, 'f-axis') +
      [1, 2, 3, 5, 10, 20, 30]
        .map((n) => path(`M${x(n)} 160v8`, 'f-axis') + t(x(n), 186, String(n)))
        .join('') +
      t(
        380,
        208,
        pl ? 'ile razy więcej niż prąd znamionowy In' : 'how many times the rated current In',
      ) +
      rect(90, 232, 20, 14, 'f-hold') +
      t(118, 244, pl ? 'nie działa od razu' : 'no instant trip', 'f-text', 'start') +
      rect(270, 232, 20, 14, 'f-band') +
      t(298, 244, pl ? 'może zadziałać' : 'may trip', 'f-text', 'start') +
      rect(440, 232, 20, 14, 'f-trip') +
      t(468, 244, pl ? 'działa na pewno' : 'always trips', 'f-text', 'start'),
  };
}

const ground = (x: number, y: number) =>
  path(`M${x} ${y}v14M${x - 14} ${y + 14}h28M${x - 9} ${y + 20}h18M${x - 4} ${y + 26}h8`, 'f-line');

function earthing(pl: boolean): Figure {
  const panel = (ox: number, oy: number, name: string, kind: 'c' | 's' | 'cs' | 'tt') => {
    const yL = oy + 58;
    const yN = oy + 88;
    const yPE = oy + 118;
    const loadX = ox + 250;
    const split = ox + 150;
    const wires =
      path(`M${ox + 44} ${yL}H${ox + 325}`, 'f-wire f-brown-line') +
      (kind === 'c'
        ? path(`M${ox + 44} ${yN}H${ox + 325}`, 'f-wire f-green-line') +
          path(`M${ox + 44} ${yN}H${ox + 325}`, 'f-wire f-yellow-dash')
        : '') +
      (kind === 's'
        ? path(`M${ox + 44} ${yN}H${ox + 325}`, 'f-wire f-blue-line') +
          path(`M${ox + 44} ${yN}V${yPE}H${ox + 325}`, 'f-wire f-green-line') +
          path(`M${ox + 44} ${yN}V${yPE}H${ox + 325}`, 'f-wire f-yellow-dash')
        : '') +
      (kind === 'cs'
        ? path(`M${split} ${yN}H${ox + 325}`, 'f-wire f-blue-line') +
          path(`M${ox + 44} ${yN}H${split}V${yPE}H${ox + 325}`, 'f-wire f-green-line') +
          path(`M${ox + 44} ${yN}H${split}V${yPE}H${ox + 325}`, 'f-wire f-yellow-dash')
        : '') +
      (kind === 'tt' ? path(`M${ox + 44} ${yN}H${ox + 325}`, 'f-wire f-blue-line') : '');
    const caseY = kind === 'c' ? yN : yPE;
    const marks =
      t(ox + 318, yL - 7, 'L', 'f-text', 'end') +
      t(
        ox + (kind === 'cs' ? 100 : 318),
        yN - 7,
        kind === 'c' || kind === 'cs' ? 'PEN' : 'N',
        'f-text',
        kind === 'cs' ? 'middle' : 'end',
      ) +
      (kind === 'cs' ? t(ox + 318, yN - 7, 'N', 'f-text', 'end') : '') +
      (kind === 's' || kind === 'cs' ? t(ox + 318, yPE - 7, 'PE', 'f-text', 'end') : '');
    const load =
      rect(loadX - 40, oy + 142, 80, 42, 'f-plate', 4) +
      path(`M${loadX - 20} ${yL}V${oy + 142}M${loadX} ${yN}V${oy + 142}`, 'f-line') +
      circle(loadX - 20, yL, 3.5, 'f-dot') +
      circle(loadX, yN, 3.5, 'f-dot') +
      (kind === 'tt'
        ? path(`M${loadX + 40} ${oy + 163}H${loadX + 62}`, 'f-line') + ground(loadX + 62, oy + 163)
        : path(`M${loadX + 28} ${caseY}V${oy + 142}`, 'f-line') +
          circle(loadX + 28, caseY, 3.5, 'f-dot')) +
      t(loadX, oy + 168, pl ? 'odbiornik' : 'load');
    const source =
      circle(ox + 30, yL + 8, 15, 'f-none f-line') +
      circle(ox + 30, yN - 8, 15, 'f-none f-line') +
      path(`M${ox + 44} ${yN}H${ox + 30}V${oy + 142}`, 'f-line') +
      ground(ox + 30, oy + 142) +
      (kind === 'cs'
        ? path(`M${split} ${yPE}V${oy + 142}`, 'f-line') + ground(split, oy + 142)
        : '');
    return (
      rect(ox, oy + 8, 338, 192, 'f-frame', 5) +
      t(ox + 14, oy + 33, name, 'f-big', 'start') +
      wires +
      marks +
      load +
      source
    );
  };
  return {
    viewBox: '0 0 700 416',
    label: pl
      ? 'Cztery układy sieci. TN-C: obudowa odbiornika połączona ze wspólnym przewodem PEN. TN-S: osobne przewody N i PE od źródła. TN-C-S: PEN dzieli się na N i PE w budynku, miejsce podziału jest uziemione. TT: obudowa połączona z własnym uziomem odbiorcy.'
      : 'Four earthing systems. TN-C: the case of the load is joined to a shared PEN conductor. TN-S: separate N and PE from the source. TN-C-S: PEN splits into N and PE in the building and the splitting point is earthed. TT: the case is joined to the consumer’s own earth electrode.',
    inner:
      panel(4, 0, 'TN-C', 'c') +
      panel(358, 0, 'TN-S', 's') +
      panel(4, 208, 'TN-C-S', 'cs') +
      panel(358, 208, 'TT', 'tt'),
  };
}

function bathroom(pl: boolean): Figure {
  return {
    viewBox: '0 0 700 400',
    label: pl
      ? 'Widok z boku na wannę. Strefa 0 to wnętrze wanny, strefa 1 sięga nad wanną do 225 cm od podłogi, strefa 2 to 60 cm obok, do tej samej wysokości. Dalej można montować gniazda.'
      : 'Side view of a bath. Zone 0 is inside the bath, zone 1 reaches 225 cm above the floor over the bath, zone 2 is the next 60 cm at the same height. Sockets may be placed beyond.',
    inner:
      rect(60, 40, 260, 310, 'f-zone1') +
      rect(320, 40, 110, 310, 'f-zone2') +
      path('M60 20V350H680M60 20H680', 'f-wall') +
      path('M70 262H310V330Q310 346 294 346H86Q70 346 70 330Z', 'f-tub') +
      path('M84 276H296V322Q296 332 286 332H94Q84 332 84 322Z', 'f-zone0') +
      path('M92 262V206h30v10', 'f-thick f-none') +
      t(190, 309, pl ? 'strefa 0' : 'zone 0', 'f-strong') +
      t(190, 130, pl ? 'strefa 1' : 'zone 1', 'f-big') +
      t(190, 154, 'IPX4') +
      t(375, 130, pl ? 'strefa 2' : 'zone 2', 'f-big') +
      t(375, 154, 'IPX4') +
      t(560, 130, pl ? 'poza strefami' : 'outside zones', 'f-big') +
      t(560, 154, pl ? 'tu gniazda, z ochroną 30 mA' : 'sockets here, with 30 mA') +
      rect(538, 262, 44, 44, 'f-plate', 5) +
      circle(560, 284, 14, 'f-none f-line') +
      circle(555, 285, 2.2, 'f-dot') +
      circle(565, 285, 2.2, 'f-dot') +
      path('M30 40V350M24 40h12M24 350h12', 'f-axis') +
      `<text x="18" y="195" class="f-text" text-anchor="middle" transform="rotate(-90 18 195)">225 cm</text>` +
      path('M320 370H430M320 364v12M430 364v12', 'f-axis') +
      t(375, 392, '60 cm'),
  };
}

/* Symbols on a floor plan: a half circle for a socket, a crossed circle for a lamp. */
/* The stem of a socket stands on the wall and its open side faces the room. */
const planSocket = (x: number, y: number, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn + 180}) translate(0 19)">${path('M-9 0A9 9 0 0 1 9 0M0 -9V-16M-7 -9.5H7', 'f-line f-none')}</g>`;
const planLamp = (x: number, y: number) =>
  circle(x, y, 11, 'f-none f-line') +
  path(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'f-line');
const planSwitch = (x: number, y: number, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${circle(0, 0, 4, 'f-dot')}${path('M0 0L12 -16L18 -11', 'f-line f-none')}</g>`;

export const ROOMS = ['kitchen', 'hall', 'bathroom', 'living', 'child'] as const;
export type Room = (typeof ROOMS)[number];

const ROOM_SHAPES: Record<
  Room,
  { x: number; y: number; w: number; h: number; pl: string; en: string }
> = {
  kitchen: { x: 20, y: 20, w: 260, h: 180, pl: 'Kuchnia', en: 'Kitchen' },
  bathroom: { x: 280, y: 20, w: 190, h: 180, pl: 'Łazienka', en: 'Bathroom' },
  child: { x: 470, y: 20, w: 250, h: 240, pl: 'Pokój dziecka', en: 'Child’s room' },
  living: { x: 20, y: 200, w: 330, h: 260, pl: 'Salon', en: 'Living room' },
  hall: { x: 350, y: 260, w: 370, h: 200, pl: 'Przedpokój', en: 'Hall' },
};

/* Where each name stands clear of doors, switches and furniture. */
const ROOM_NAMES: Record<Room, [number, number]> = {
  kitchen: [38, 74],
  bathroom: [306, 47],
  child: [488, 74],
  living: [170, 252],
  hall: [408, 296],
};

/* The flat. With links each room is a link to its section of the rooms page. */
export function flat(lang: Lang, href?: (room: Room) => string): Figure {
  const pl = lang === 'pl';
  const rooms = ROOMS.map((id) => {
    const { x, y, w, h } = ROOM_SHAPES[id];
    const name = ROOM_SHAPES[id][lang];
    const [left, base] = ROOM_NAMES[id];
    const inner =
      rect(x, y, w, h, 'f-room') +
      (id === 'hall' ? rect(350, 200, 120, 61, 'f-room') : '') +
      t(left, base, name, 'f-big', 'start');
    return href ? `<a href="${href(id)}" class="f-room-link">${inner}</a>` : inner;
  }).join('');
  const walls = path(
    'M20 20H720V460H640M560 460H20V20M280 20V130M280 186V200M20 200H60M120 200H280M470 20V80M470 200V20M280 200H310M366 200H470M470 200V260M470 260H500M560 260H720M350 200V320M350 390V460',
    'f-wall',
  );
  const doors = path(
    'M60 200v60M60 260a60 60 0 0 0 60-60M280 130h-54M226 130a54 54 0 0 0 54 56M310 200v-54M310 146a56 56 0 0 1 56 54M500 260v-58M500 202a58 58 0 0 1 60 58M350 320h66M416 320a68 68 0 0 1-66 70M560 460v-74M560 386a78 78 0 0 1 80 74',
    'f-door',
  );
  const furniture =
    path(
      'M150 28h122v36h-122zM210 28v36M160 40h40M230 38a8 8 0 1 0 .1 0M254 38a8 8 0 1 0 .1 0',
      'f-door',
    ) +
    path('M376 60h84v124h-84zM386 70h64v104h-64z', 'f-door') +
    path('M628 40h80v130h-80zM628 78h80', 'f-door') +
    path('M40 390h170v54H40zM40 408h170', 'f-door');
  const installation =
    planLamp(150, 130) +
    planLamp(330, 90) +
    planLamp(570, 150) +
    planLamp(190, 320) +
    planLamp(540, 340) +
    planSocket(120, 21, 180) +
    planSocket(140, 21, 180) +
    planSocket(21, 120, 90) +
    planSocket(290, 21, 180) +
    planSocket(610, 21, 180) +
    planSocket(719, 200, -90) +
    planSocket(21, 300, 90) +
    planSocket(21, 340, 90) +
    planSocket(250, 459) +
    planSocket(280, 459) +
    planSwitch(136, 208, 90) +
    planSwitch(268, 120, -60) +
    planSwitch(488, 246) +
    planSwitch(362, 306) +
    planSwitch(650, 444) +
    planSwitch(362, 408, 60) +
    rect(690, 300, 24, 78, 'f-plate', 2) +
    path('M690 326h24M690 352h24', 'f-axis') +
    circle(536, 474, 6, 'f-plate');
  return {
    viewBox: '0 0 740 490',
    label: pl
      ? 'Plan mieszkania: kuchnia, łazienka, pokój dziecka, salon i przedpokój z rozdzielnicą przy drzwiach oraz symbolami gniazd, lamp i łączników.'
      : 'Plan of a flat: kitchen, bathroom, child’s room, living room and hall with the consumer unit by the door and symbols of sockets, lamps and switches.',
    inner: rooms + doors + furniture + walls + `<g class="f-inst">${installation}</g>`,
  };
}

const FIGURES: Record<FigureId, (pl: boolean, lang: Lang) => Figure> = {
  waves,
  cable,
  protection,
  curves,
  earthing,
  bathroom,
  plan: (_, lang) => flat(lang),
};

export const figure = (id: FigureId, lang: Lang): Figure => FIGURES[id](lang === 'pl', lang);
