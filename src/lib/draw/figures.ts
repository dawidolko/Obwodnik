/*
 * The explanatory drawings of the chapters, made of plain shapes with classes
 * from figures.css. Words come in through a small dictionary per language, so
 * a drawing is the same in both.
 * Figure: One drawing, or `panels` that stand side by side and, on a phone, one under another.
 * earthing: The four earthing systems. In each panel L runs on top, N in the middle and PE at the bottom; the
 * star point of the source is earthed on the left. In TN-C-S the PEN reaches one node: the earth electrode
 * hangs from that very node, PE goes straight on and N leaves it upwards.
 * load: With an electrode of its own the load stands further in, to leave room for it.
 * planSocket: The stem of a socket stands on the wall and its open side faces the room.
 * flat: The flat. With links each room is a link to its section of the rooms page.
 */
import type { FigureId } from '../content/types.ts';
import type { PartType } from '../sim/types.ts';
import type { Lang } from '../site.ts';
import {
  meterChain,
  mounting,
  phaseLamps,
  socketFront,
  socketTnc,
  spdLeads,
  spdPlaces,
  trench,
} from './figures-install.ts';
import {
  carCharger,
  inverterPlace,
  nameplate,
  rcdTypes,
  relayPlace,
  solarChain,
  starDelta,
  starStart,
} from './figures-more.ts';
import { SYMBOLS } from './standard.ts';
import { circle, group, path, rect, text } from './svg.ts';

export interface Panel {
  viewBox: string;
  inner: string;
}
export interface Figure extends Panel {
  label: string;
  panels?: Panel[];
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
  const x = 34;
  const w = 350;
  return {
    viewBox: '0 0 410 250',
    label: pl
      ? 'Wykres napięcia trzech faz w czasie: trzy jednakowe fale L1, L2 i L3 przesunięte o jedną trzecią okresu, okres trwa 20 milisekund.'
      : 'Voltage of three phases over time: three identical waves L1, L2 and L3 shifted by a third of a cycle, one cycle lasts 20 milliseconds.',
    inner:
      path(`M${x} 20V210M${x} 115H${x + w + 20}`, 'f-axis') +
      path(wave(x, 115, w, 80, 0), 'f-wave f-l1') +
      path(wave(x, 115, w, 80, -1 / 3), 'f-wave f-l2') +
      path(wave(x, 115, w, 80, -2 / 3), 'f-wave f-l3') +
      t(x + w / 8, 26, 'L1', 'f-strong') +
      t(x + (w * 7) / 24, 26, 'L2', 'f-strong') +
      t(x + (w * 11) / 24, 26, 'L3', 'f-strong') +
      path(`M${x} 222H${x + w / 2}M${x} 216v12M${x + w / 2} 216v12`, 'f-axis') +
      t(x + w / 4, 243, pl ? 'jeden okres: 20 ms' : 'one cycle: 20 ms') +
      t(x + w + 18, 206, pl ? 'czas' : 'time', 'f-text', 'end') +
      t(26, 28, 'U', 'f-strong', 'end'),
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
    path(`M${x} 129V${y - 5}H268`, 'f-lead') +
    t(276, y, main, 'f-strong', 'start') +
    t(276, y + 18, sub, 'f-text', 'start');
  return {
    viewBox: '10 0 440 280',
    label: pl
      ? 'Przekrój przewodu trzyżyłowego: żyła brązowa L, żółto-zielona PE i niebieska N we wspólnej powłoce.'
      : 'Cross-section of a three-core cable: brown L, green and yellow PE and blue N cores in one sheath.',
    inner:
      rect(20, 40, 290, 110, 'f-sheath', 55) +
      core(80, 'f-brown', false) +
      core(165, 'f-green', true) +
      core(250, 'f-blue', false) +
      t(165, 28, pl ? 'powłoka' : 'sheath') +
      row(176, 250, pl ? 'N, neutralny' : 'N, neutral', pl ? 'niebieski' : 'blue') +
      row(
        218,
        165,
        pl ? 'PE, ochronny' : 'PE, protective',
        pl ? 'żółto-zielony' : 'green and yellow',
      ) +
      row(260, 80, pl ? 'L, fazowy' : 'L, line', pl ? 'brązowy' : 'brown'),
  };
}

function protection(pl: boolean): Figure {
  const column = (title: string, watches: string[], saves: string, icon: string): Panel => ({
    viewBox: '0 0 230 232',
    inner:
      rect(1, 1, 228, 230, 'f-plate', 6) +
      path('M1 46H229', 'f-axis') +
      t(115, 30, title, 'f-strong') +
      icon +
      t(115, 154, watches[0]!) +
      t(115, 175, watches[1]!) +
      t(115, 212, saves, 'f-strong'),
  });
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Wyłącznik nadprądowy mierzy wielkość prądu i chroni przewód. Różnicowoprądowy porównuje prąd wychodzący i powracający i chroni człowieka. Ogranicznik przepięć reaguje na skok napięcia i chroni sprzęt.'
      : 'A circuit breaker measures how large the current is and protects the cable. A residual-current device compares outgoing and returning current and protects a person. A surge protective device reacts to a voltage peak and protects equipment.',
    panels: [
      column(
        pl ? 'nadprądowy' : 'circuit breaker',
        pl
          ? ['Ile prądu płynie?', 'Zwarcie, przeciążenie']
          : ['How much current?', 'Short, overload'],
        pl ? 'chroni przewód' : 'protects the cable',
        path('M68 92H158M142 76l18 16-18 16', 'f-thick f-none'),
      ),
      column(
        pl ? 'różnicowoprądowy' : 'residual-current',
        pl ? ['Czy tyle samo wraca?', 'Upływ do ziemi'] : ['Does as much return?', 'Leak to earth'],
        pl ? 'chroni człowieka' : 'protects a person',
        path('M75 78H157M143 64l16 14-16 14M159 112H77M91 98l-16 14 16 14', 'f-thick f-none'),
      ),
      column(
        pl ? 'przepięciowy' : 'surge device',
        pl
          ? ['Czy napięcie skoczyło?', 'Wyładowanie w linię']
          : ['Did voltage jump?', 'Lightning on a line'],
        pl ? 'chroni sprzęt' : 'protects equipment',
        path('M65 110H98L112 66L124 110H165', 'f-thick f-none'),
      ),
    ],
  };
}

function curves(pl: boolean): Figure {
  const x = (n: number) => 44 + (Math.log(n) / Math.log(30)) * 356;
  const row = (y: number, name: string, from: number, to: number) =>
    t(20, y + 23, name, 'f-big') +
    rect(x(1), y, x(from) - x(1), 34, 'f-hold') +
    rect(x(from), y, x(to) - x(from), 34, 'f-band') +
    rect(x(to), y, x(30) - x(to), 34, 'f-trip') +
    t((x(from) + x(to)) / 2, y + 23, `${from}–${to}`, 'f-strong f-on');
  return {
    viewBox: '0 0 412 306',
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
      t(222, 208, pl ? 'krotność prądu znamionowego In' : 'multiple of the rated current In') +
      rect(44, 228, 20, 14, 'f-hold') +
      t(74, 240, pl ? 'elektromagnes nie zadziała' : 'the magnet does not act', 'f-text', 'start') +
      rect(44, 254, 20, 14, 'f-band') +
      t(74, 266, pl ? 'może zadziałać' : 'it may act', 'f-text', 'start') +
      rect(44, 280, 20, 14, 'f-trip') +
      t(74, 292, pl ? 'zadziała na pewno' : 'it always acts', 'f-text', 'start'),
  };
}

const ground = (x: number, y: number) =>
  path(`M${x - 16} ${y}h32M${x - 10} ${y + 7}h20M${x - 4} ${y + 14}h8`, 'f-line');
const run = (d: string, kind: 'brown' | 'blue' | 'green') =>
  path(d, `f-wire f-${kind}-line`) + (kind === 'green' ? path(d, 'f-wire f-yellow-dash') : '');

function earthing(pl: boolean): Figure {
  const yL = 62;
  const yN = 94;
  const yPE = 126;
  const left = 46;
  const end = 326;
  const split = 146;
  const name = (x: number, y: number, value: string) => t(x, y - 8, value, 'f-strong', 'end');
  const dot = (x: number, y: number) => circle(x, y, 5, 'f-dot');
  const source = (y: number) =>
    circle(30, yL + 9, 14, 'f-none f-line') +
    circle(30, yL + 27, 14, 'f-none f-line') +
    path(`M42 ${yL}H${left}M30 ${yL + 41}V184`, 'f-line') +
    path(`M30 ${y}H${left}`, 'f-line') +
    dot(30, y) +
    ground(30, 184);
  const consumer = (n: number, pe: number | null) =>
    rect(210, 158, 96, 40, 'f-plate', 4) +
    t(258, 183, pl ? 'odbiornik' : 'load') +
    path(`M228 ${yL}V158M258 ${n}V158`, 'f-line') +
    dot(228, yL) +
    dot(258, n) +
    (pe === null
      ? path('M306 172H332V184', 'f-line') + ground(332, 184)
      : path(`M288 ${pe}V158`, 'f-line') + dot(288, pe));
  const load = (n: number, pe: number | null) =>
    pe === null ? group(consumer(n, pe), 'transform="translate(-30 0)"') : consumer(n, pe);
  const panel = (title: string, inner: string): Panel => ({
    viewBox: '0 0 340 210',
    inner:
      rect(1, 1, 338, 208, 'f-frame', 6) +
      t(14, 29, title, 'f-big', 'start') +
      run(`M${left} ${yL}H${end}`, 'brown') +
      name(end, yL, 'L') +
      inner,
  });
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Cztery układy sieci. TN-C: obudowa odbiornika połączona ze wspólnym przewodem PEN. TN-S: osobne przewody N i PE od źródła. TN-C-S: PEN dzieli się na N i PE w jednym węźle i ten węzeł jest wprost uziemiony. TT: obudowa połączona z własnym uziomem odbiorcy.'
      : 'Four earthing systems. TN-C: the case of the load is joined to a shared PEN conductor. TN-S: separate N and PE from the source. TN-C-S: PEN splits into N and PE at one node and that node is earthed directly. TT: the case is joined to the consumer’s own earth electrode.',
    panels: [
      panel(
        'TN-C',
        run(`M${left} ${yN + 16}H${end}`, 'green') +
          name(end, yN + 16, 'PEN') +
          source(yN + 16) +
          load(yN + 16, yN + 16),
      ),
      panel(
        'TN-S',
        run(`M${left} ${yN}H${end}`, 'blue') +
          run(`M${left} ${yPE}H${end}`, 'green') +
          name(end, yN, 'N') +
          name(end, yPE, 'PE') +
          source(yN) +
          path(`M30 ${yPE}H${left}`, 'f-line') +
          dot(30, yPE) +
          load(yN, yPE),
      ),
      panel(
        'TN-C-S',
        run(`M${split} ${yPE}V${yN}H${end}`, 'blue') +
          run(`M${left} ${yPE}H${end}`, 'green') +
          name(118, yPE, 'PEN') +
          name(end, yN, 'N') +
          name(end, yPE, 'PE') +
          path(`M${split} ${yPE}V184`, 'f-line') +
          ground(split, 184) +
          circle(split, yPE, 7, 'f-dot') +
          source(yPE) +
          load(yN, yPE),
      ),
      panel(
        'TT',
        run(`M${left} ${yN}H${end}`, 'blue') + name(end, yN, 'N') + source(yN) + load(yN, null),
      ),
    ],
  };
}

function bathroom(pl: boolean): Figure {
  const floor = 336;
  const top = floor - 225 * 1.3;
  return {
    viewBox: '0 0 420 384',
    label: pl
      ? 'Widok z boku na wannę. Strefa 0 to wnętrze wanny, strefa 1 sięga nad wanną do 225 cm od podłogi, strefa 2 to 60 cm obok, do tej samej wysokości. Dalej można montować gniazda.'
      : 'Side view of a bath. Zone 0 is inside the bath, zone 1 reaches 225 cm above the floor over the bath, zone 2 is the next 60 cm at the same height. Sockets may be placed beyond.',
    inner:
      rect(46, top, 190, floor - top, 'f-zone1') +
      rect(236, top, 78, floor - top, 'f-zone2') +
      path(`M46 20V${floor}H410M46 20H410`, 'f-wall') +
      path('M56 262H226V318Q226 332 212 332H70Q56 332 56 318Z', 'f-tub') +
      path('M68 274H214V310Q214 320 206 320H76Q68 320 68 310Z', 'f-zone0') +
      path('M76 262V214h26v10', 'f-thick f-none') +
      t(141, 303, pl ? 'strefa 0' : 'zone 0', 'f-strong') +
      t(141, 126, pl ? 'strefa 1' : 'zone 1', 'f-big') +
      t(141, 148, 'IPX4') +
      t(275, 126, pl ? 'strefa 2' : 'zone 2', 'f-big') +
      t(275, 148, 'IPX4') +
      t(364, 126, pl ? 'dalej' : 'beyond', 'f-big') +
      t(364, 148, pl ? 'gniazda' : 'sockets') +
      t(364, 168, '30 mA') +
      rect(342, 262, 44, 44, 'f-plate', 5) +
      circle(364, 284, 14, 'f-none f-line') +
      circle(359, 287, 2.2, 'f-dot') +
      circle(369, 287, 2.2, 'f-dot') +
      circle(364, 277, 2.2, 'f-dot') +
      path(`M26 ${top}V${floor}M20 ${top}h12M20 ${floor}h12`, 'f-axis') +
      `<text x="14" y="190" class="f-strong" text-anchor="middle" transform="rotate(-90 14 190)">225 cm</text>` +
      path('M236 354H314M236 348v12M314 348v12', 'f-axis') +
      t(275, 376, '60 cm', 'f-strong'),
  };
}

const onPlan = (type: PartType, x: number, y: number, turn = 0, cy = 70) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(0.38) translate(-70 ${-cy})">${SYMBOLS[type].plan!.inner}</g>`;
const planSocket = (x: number, y: number, turn = 0) => onPlan('socket', x, y, turn + 180, 22);
const planLamp = (x: number, y: number) => onPlan('lamp', x, y);
const planSwitch = (x: number, y: number, turn = 0) => onPlan('switch1', x, y, turn, 84);
const planTwoWay = (x: number, y: number, turn = 0) => onPlan('switchTwoWay', x, y, turn);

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

const ROOM_NAMES: Record<Room, [number, number]> = {
  kitchen: [150, 104],
  bathroom: [326, 56],
  child: [548, 106],
  living: [190, 292],
  hall: [548, 322],
};

export function flat(lang: Lang, href?: (room: Room) => string): Figure {
  const pl = lang === 'pl';
  const rooms = ROOMS.map((id) => {
    const { x, y, w, h } = ROOM_SHAPES[id];
    const name = ROOM_SHAPES[id][lang];
    const [left, base] = ROOM_NAMES[id];
    const inner =
      rect(x, y, w, h, 'f-room') +
      (id === 'hall' ? rect(350, 200, 120, 61, 'f-room') : '') +
      t(left, base, name, 'f-big f-room-name', 'middle');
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
    planLamp(150, 150) +
    planLamp(330, 104) +
    planLamp(560, 150) +
    planLamp(190, 344) +
    planLamp(560, 366) +
    planSocket(90, 24, 180) +
    planSocket(130, 24, 180) +
    planSocket(24, 140, 90) +
    planSocket(440, 24, 180) +
    planSocket(600, 24, 180) +
    planSocket(716, 200, -90) +
    planSocket(24, 300, 90) +
    planSocket(24, 346, 90) +
    planSocket(250, 456) +
    planSocket(292, 456) +
    planSwitch(140, 222, 60) +
    planSwitch(262, 108, -70) +
    planSwitch(484, 240, 0) +
    planSwitch(364, 306, 30) +
    planTwoWay(376, 420, 20) +
    planTwoWay(674, 440, 20) +
    rect(686, 290, 30, 80, 'f-plate', 2) +
    path('M686 317h30M686 343h30', 'f-axis') +
    onPlan('push', 528, 474);
  return {
    viewBox: '8 8 724 486',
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
  socketFront,
  socketTnc,
  meterChain,
  spdPlaces,
  spdLeads,
  mounting,
  trench,
  phaseLamps,
  starDelta,
  nameplate,
  starStart,
  relayPlace,
  inverterPlace,
  rcdTypes,
  solarChain,
  carCharger,
  plan: (_, lang) => flat(lang),
};

export const FIGURE_IDS = Object.keys(FIGURES) as FigureId[];

export const figure = (id: FigureId, lang: Lang): Figure => FIGURES[id](lang === 'pl', lang);
