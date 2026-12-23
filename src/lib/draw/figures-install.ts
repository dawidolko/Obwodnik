/*
 * Drawings for the chapters on meters, surge protection, accessories, cables
 * in the ground and phase lamps, and the two drawings of a socket. Each panel
 * is at most 400 units wide, so its words stay readable on a phone, where the
 * panels stand one under another.
 */
import type { Figure, Panel } from './figures.ts';
import { SYMBOLS } from './standard.ts';
import { circle, path, rect, text } from './svg.ts';

const t = (
  x: number,
  y: number,
  value: string,
  cls = 'f-text',
  anchor: 'start' | 'middle' | 'end' = 'middle',
) => text(x, y, value, cls, anchor);
const line = (d: string) => path(d, 'f-line');
const wire = (d: string, kind: 'brown' | 'black' | 'grey' | 'blue' | 'green') =>
  path(d, `f-wire f-${kind}-line`) + (kind === 'green' ? path(d, 'f-wire f-yellow-dash') : '');
const node = (x: number, y: number) => circle(x, y, 5, 'f-dot');
const earth = (x: number, y: number) =>
  line(`M${x - 16} ${y}h32M${x - 10} ${y + 7}h20M${x - 4} ${y + 14}h8`);
/* A measure with end ticks; the words stand beside or above it. */
const upright = (x: number, y1: number, y2: number) =>
  path(`M${x} ${y1}V${y2}M${x - 6} ${y1}h12M${x - 6} ${y2}h12`, 'f-axis');
const at = (x: number, y: number, scale: number, inner: string) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${inner}</g>`;
const words = (x: number, y: number, rows: string[], cls = 'f-text', gap = 19) =>
  rows.map((row, i) => t(x, y + i * gap, row, cls, 'start')).join('');
const panel = (w: number, h: number, name: string, inner: string): Panel => ({
  viewBox: `0 0 ${w} ${h}`,
  inner: rect(1, 1, w - 2, h - 2, 'f-frame', 6) + t(16, 30, name, 'f-big', 'start') + inner,
});

/* The front of a socket with a pin: 80 units across, the pin above the holes. */
function socketFace(x: number, y: number, left: string, right: string): string {
  return (
    rect(x - 62, y - 62, 124, 124, 'f-cover', 12) +
    circle(x, y, 46, 'f-well') +
    circle(x, y - 24, 6.5, 'f-pin') +
    circle(x - 21, y + 8, 6, 'f-hole') +
    circle(x + 21, y + 8, 6, 'f-hole') +
    t(x - 21, y + 34, left, 'f-strong') +
    t(x + 21, y + 34, right, 'f-strong')
  );
}

export function socketFront(pl: boolean): Figure {
  const x = 190;
  const y = 110;
  return {
    viewBox: '0 0 380 262',
    label: pl
      ? 'Gniazdo widziane od przodu, bolec u góry: przewód fazowy L w lewym otworze, neutralny N w prawym, ochronny PE na bolcu.'
      : 'A socket seen from the front with the pin up: the line conductor L in the left hole, the neutral N in the right one, the protective PE on the pin.',
    inner:
      socketFace(x, y, 'L', 'N') +
      wire(`M${x - 21} ${y + 44}V196H70V232`, 'brown') +
      wire(`M${x + 21} ${y + 44}V196H310V232`, 'blue') +
      wire(`M${x} ${y - 24}V24H352V120`, 'green') +
      t(70, 254, pl ? 'faza, lewa strona' : 'line, left') +
      t(310, 254, pl ? 'neutralny, prawa' : 'neutral, right') +
      t(344, 142, 'PE', 'f-strong') +
      t(118, 30, pl ? 'bolec u góry' : 'pin up', 'f-text', 'end') +
      path(`M124 26H${x - 12}V${y - 30}`, 'f-lead'),
  };
}

export function socketTnc(pl: boolean): Figure {
  const back = (inner: string) =>
    rect(60, 96, 220, 86, 'f-cover', 10) +
    [
      [100, 'L'],
      [170, 'PE'],
      [240, 'N'],
    ]
      .map(
        ([x, name]) =>
          rect(Number(x) - 17, 120, 34, 26, 'f-clamp', 4) +
          t(Number(x), 170, String(name), 'f-strong'),
      )
      .join('') +
    inner;
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Zaciski gniazda w dwóch układach. TN-C: przewód PEN wchodzi najpierw na zacisk ochronny, a dopiero z niego mostek idzie na N. TN-S: trzy osobne żyły L, PE i N, bez mostka.'
      : 'Terminals of a socket in two systems. TN-C: the PEN conductor enters the protective terminal first and a bridge leads from there to N. TN-S: three separate cores L, PE and N, no bridge.',
    panels: [
      panel(
        340,
        262,
        pl ? 'TN-C, stara instalacja' : 'TN-C, old installation',
        back(
          wire('M100 133V60H20', 'brown') +
            wire('M170 133V78H320', 'green') +
            path('M176 133C190 104 220 104 234 133', 'f-wire f-blue-line') +
            node(170, 133) +
            node(240, 133) +
            node(100, 133),
        ) +
          t(26, 52, 'L', 'f-strong', 'start') +
          t(314, 70, 'PEN', 'f-strong', 'end') +
          words(
            16,
            208,
            pl
              ? ['1. PEN na zacisk ochronny.', '2. Mostek z ochronnego na N.']
              : ['1. PEN to the protective terminal.', '2. Bridge from there to N.'],
          ),
      ),
      panel(
        340,
        262,
        pl ? 'TN-S, trzy żyły' : 'TN-S, three cores',
        back(
          wire('M100 133V60H20', 'brown') +
            wire('M170 133V44H320', 'green') +
            wire('M240 133V78H320', 'blue') +
            node(170, 133) +
            node(240, 133) +
            node(100, 133) +
            path('M196 124l18 18M214 124l-18 18', 'f-stop'),
        ) +
          t(26, 52, 'L', 'f-strong', 'start') +
          t(326, 36, 'PE', 'f-strong', 'end') +
          t(326, 98, 'N', 'f-strong', 'end') +
          words(
            16,
            208,
            pl
              ? ['Każda żyła na swój zacisk.', 'Mostek PE–N jest tu błędem.']
              : ['Every core on its own terminal.', 'A PE–N bridge is a fault here.'],
          ),
      ),
    ],
  };
}

export function meterChain(pl: boolean): Figure {
  const step = (y: number, name: string, rows: string[], symbol: string, seal: boolean) =>
    rect(14, y, 92, 84, 'f-plate', 6) +
    symbol +
    t(124, y + 24, name, 'f-strong', 'start') +
    words(124, y + 46, rows) +
    (seal ? circle(100, y + 6, 9, 'f-seal') + path(`M${96} ${y + 6}l3 3 5-6`, 'f-seal-mark') : '');
  const down = (y: number) => line(`M60 ${y}v26`);
  const pole = (type: 'fuse' | 'mcb' | 'isolator', x: number, y: number, s: number) =>
    at(x, y, s, SYMBOLS[type].circuit!.inner.replace(/<text[^>]*>[^<]*<\/text>/g, ''));
  return {
    viewBox: '0 0 390 540',
    label: pl
      ? 'Droga zasilania od sieci do mieszkania: złącze z bezpiecznikami, zabezpieczenie przedlicznikowe i licznik, oba z plombą operatora, a za nimi rozdzielnica odbiorcy z rozłącznikiem głównym.'
      : 'The way of the supply from the network to a home: the service connection with fuses, the pre-meter protection and the meter, both sealed by the operator, and then the consumer unit with the main switch.',
    inner:
      line('M60 8v22M54 22l6 8 6-8') +
      t(76, 24, pl ? 'sieć operatora' : 'network of the operator', 'f-text', 'start') +
      step(
        34,
        pl ? 'Złącze' : 'Service connection',
        pl
          ? ['bezpieczniki topikowe,', 'tu odłącza się budynek']
          : ['fuses; the building', 'is disconnected here'],
        pole('fuse', 41, 38, 0.38),
        true,
      ) +
      down(118) +
      step(
        144,
        pl ? 'Zabezpieczenie' : 'Pre-meter protection',
        pl
          ? ['przedlicznikowe, prąd według', 'warunków przyłączenia']
          : ['its rating comes from', 'the connection terms'],
        pole('mcb', 38, 148, 0.38),
        true,
      ) +
      down(228) +
      step(
        254,
        pl ? 'Licznik energii' : 'Energy meter',
        pl ? ['mierzy kWh, należy', 'do operatora'] : ['counts kWh, belongs', 'to the operator'],
        at(24, 260, 0.52, SYMBOLS.meter.plan!.inner),
        true,
      ) +
      path('M8 352H382', 'f-border') +
      t(382, 346, pl ? 'plomby operatora' : 'sealed by the operator', 'f-text', 'end') +
      t(382, 372, pl ? 'instalacja odbiorcy' : 'the consumer’s installation', 'f-text', 'end') +
      line('M60 338v52') +
      step(
        390,
        pl ? 'Rozdzielnica' : 'Consumer unit',
        pl
          ? ['rozłącznik główny, ogranicznik', 'przepięć, dalej obwody']
          : ['main switch, surge device,', 'then the circuits'],
        at(24, 394, 0.52, SYMBOLS.mcb.plan!.inner),
        false,
      ) +
      circle(26, 506, 9, 'f-seal') +
      path('M22 506l3 3 5-6', 'f-seal-mark') +
      t(
        44,
        511,
        pl ? 'plomba: zdejmuje ją tylko operator' : 'seal: only the operator takes it off',
        'f-text',
        'start',
      ),
  };
}

/* One surge device: box with the arrow of symbol 07-22-03, 28 wide and 68 high. */
const arrester = (x: number, y: number) =>
  rect(x - 16, y, 32, 72, 'f-plate', 2) +
  line(`M${x} ${y}v30M${x} ${y + 46}v26`) +
  path(`M${x - 8} ${y + 28}h16l-8 19z`, 'f-dot');

export function spdPlaces(pl: boolean): Figure {
  const place = (type: string, name: string, where: string[], wave: string) =>
    panel(
      230,
      250,
      type,
      arrester(56, 60) +
        line('M56 44v16M56 132v14') +
        earth(56, 148) +
        path(wave, 'f-thick f-none') +
        t(158, 136, name, 'f-strong') +
        where.map((row, i) => t(16, 192 + i * 20, row, 'f-text', 'start')).join(''),
    );
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Trzy typy ograniczników przepięć. Typ 1 przy wejściu zasilania, odprowadza część prądu pioruna. Typ 2 w rozdzielnicy, zbija przepięcia indukowane i łączeniowe. Typ 3 przy samym urządzeniu.'
      : 'Three types of surge protective devices. Type 1 where the supply enters, carries part of the lightning current. Type 2 in a distribution board, cuts induced and switching surges. Type 3 right at the equipment.',
    panels: [
      place(
        pl ? 'Typ 1' : 'Type 1',
        '10/350 µs',
        pl
          ? ['Rozdzielnica główna, przy', 'wejściu zasilania. Prąd', 'pioruna.']
          : ['Main board, where the', 'supply enters. Lightning', 'current.'],
        'M108 112H122C128 62 134 58 142 66C164 88 182 104 212 108',
      ),
      place(
        pl ? 'Typ 2' : 'Type 2',
        '8/20 µs',
        pl
          ? ['Rozdzielnica. Przepięcia', 'od pobliskich wyładowań', 'i z łączenia w sieci.']
          : ['Distribution board. Surges', 'from nearby strikes and', 'from switching.'],
        'M108 112H122C128 62 134 58 142 70C150 98 158 112 212 112',
      ),
      place(
        pl ? 'Typ 3' : 'Type 3',
        pl ? 'przy sprzęcie' : 'at the device',
        pl
          ? ['Gniazdo lub listwa przy', 'czułym sprzęcie. Tylko', 'za typem 2.']
          : ['Socket or strip next to', 'sensitive equipment. Only', 'after a type 2.'],
        'M108 112H132L140 88L148 112H212',
      ),
    ],
  };
}

export function spdLeads(pl: boolean): Figure {
  const bar = (y: number) =>
    path(`M40 ${y}H300`, 'f-wire f-green-line') + path(`M40 ${y}H300`, 'f-wire f-yellow-dash');
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Dwa sposoby przyłączenia ogranicznika. W odgałęzieniu liczy się suma odcinka a od przewodu fazowego i odcinka b do szyny PE, razem do 0,5 metra. W układzie V przewód fazowy przechodzi przez zacisk ogranicznika i zostaje tylko odcinek b.'
      : 'Two ways to connect a surge device. On a branch the lead a from the line and the lead b to the PE bar add up, 0.5 metres at most together. In the V connection the line conductor runs through the terminal of the device and only lead b is left.',
    panels: [
      panel(
        340,
        290,
        pl ? 'W odgałęzieniu' : 'On a branch',
        wire('M20 66H320', 'brown') +
          t(20, 56, 'L', 'f-strong', 'start') +
          node(150, 66) +
          wire('M150 66V112', 'brown') +
          arrester(150, 112) +
          wire('M150 184V226', 'green') +
          bar(228) +
          t(306, 233, 'PE', 'f-strong', 'start') +
          upright(192, 66, 112) +
          upright(192, 184, 226) +
          t(206, 94, 'a', 'f-big', 'start') +
          t(206, 211, 'b', 'f-big', 'start') +
          t(170, 268, 'a + b ≤ 0,5 m'.replace(',', pl ? ',' : '.'), 'f-big'),
      ),
      panel(
        340,
        290,
        pl ? 'Układ V' : 'V connection',
        wire('M20 66H110L146 112', 'brown') +
          wire('M154 112L190 66H320', 'brown') +
          t(20, 56, 'L', 'f-strong', 'start') +
          arrester(150, 112) +
          wire('M150 184V226', 'green') +
          bar(228) +
          t(306, 233, 'PE', 'f-strong', 'start') +
          upright(192, 184, 226) +
          t(206, 211, 'b', 'f-big', 'start') +
          t(170, 268, pl ? 'odcinka a nie ma' : 'there is no lead a', 'f-big'),
      ),
    ],
  };
}

export function mounting(pl: boolean): Figure {
  const bricks = path(
    'M20 60H92V240H20ZM20 96H92M20 132H92M20 168H92M20 204H92M56 60V96M38 96V132M74 96V132M56 132V168M38 168V204M74 168V204M56 204V240',
    'f-brick',
  );
  const wall = (cut: string) => bricks + rect(92, 60, 14, 180, 'f-plaster') + cut;
  return {
    viewBox: '',
    inner: '',
    label: pl
      ? 'Przekrój ściany z osprzętem. Podtynkowy: puszka w murze równo z tynkiem, przewód pod tynkiem, z zewnątrz widać tylko ramkę. Natynkowy: cała obudowa na ścianie, przewód wchodzi przez dławnicę od dołu.'
      : 'A wall in section with accessories. Flush: the box sits in the masonry level with the plaster, the cable runs under the plaster and only the frame shows. Surface: the whole case is on the wall and the cable enters through a gland from below.',
    panels: [
      panel(
        340,
        290,
        pl ? 'Podtynkowy' : 'Flush-mounted',
        wall(
          rect(52, 116, 54, 64, 'f-box', 4) +
            path('M98 60V104Q98 122 84 122', 'f-cord') +
            rect(74, 130, 30, 36, 'f-clamp', 3) +
            rect(106, 108, 7, 80, 'f-cover', 2) +
            rect(113, 120, 9, 56, 'f-cover', 3),
        ) +
          path('M80 148H60', 'f-lead') +
          path('M122 126H150M106 72H150M122 160H150', 'f-lead') +
          words(156, 77, [pl ? 'przewód pod tynkiem' : 'cable under plaster']) +
          words(156, 131, [pl ? 'ramka i klawisz' : 'frame and rocker']) +
          words(
            156,
            165,
            pl ? ['puszka Ø 60 mm', 'równo z tynkiem'] : ['box Ø 60 mm, level', 'with the plaster'],
          ) +
          t(
            16,
            270,
            pl ? 'suche pokoje, zwykle IP20' : 'dry rooms, usually IP20',
            'f-strong',
            'start',
          ),
      ),
      panel(
        340,
        290,
        pl ? 'Natynkowy' : 'Surface-mounted',
        wall(
          rect(106, 104, 44, 76, 'f-cover', 5) +
            rect(150, 116, 9, 52, 'f-cover', 3) +
            rect(120, 180, 16, 12, 'f-clamp', 2) +
            path('M128 192V240', 'f-cord') +
            rect(106, 214, 30, 8, 'f-clamp', 2),
        ) +
          path('M159 130H176M136 186H176M136 218H176', 'f-lead') +
          words(182, 135, [pl ? 'cała obudowa' : 'the whole case']) +
          words(182, 191, [pl ? 'dławnica od dołu' : 'gland from below']) +
          words(182, 223, [pl ? 'uchwyt przewodu' : 'cable clip']) +
          t(
            16,
            270,
            pl ? 'garaż, piwnica, ogród: IP44+' : 'garage, cellar, garden: IP44+',
            'f-strong',
            'start',
          ),
      ),
    ],
  };
}

/* The trench is to scale: 3 units are 1 cm. */
export function trench(pl: boolean): Figure {
  const top = 50;
  const cableTop = top + 70 * 3;
  const cable = 9;
  const tape = cableTop - 25 * 3;
  const sandTop = cableTop - 30;
  const sandBottom = cableTop + cable + 30;
  const left = 92;
  const right = 222;
  return {
    viewBox: '0 0 390 350',
    label: pl
      ? 'Przekrój wykopu w skali: od powierzchni gruntu do górnej powierzchni kabla co najmniej 70 centymetrów, 10 centymetrów piasku pod kablem i 10 nad nim, niebieska folia 25 do 35 centymetrów nad kablem, wyżej grunt rodzimy.'
      : 'A trench in section, to scale: at least 70 centimetres from the surface of the ground to the top of the cable, 10 centimetres of sand below the cable and 10 above it, blue tape 25 to 35 centimetres above the cable, native soil on top.',
    inner:
      rect(20, top, 350, 280, 'f-soil') +
      rect(left, top, right - left, sandTop - top, 'f-fill') +
      rect(left, sandTop, right - left, sandBottom - sandTop, 'f-sand') +
      path(`M${left} ${top}V${sandBottom}H${right}V${top}`, 'f-line') +
      path(`M20 ${top}H${left}M${right} ${top}H370`, 'f-wall') +
      path(`M${left + 18} ${tape}H${right - 18}`, 'f-tape') +
      circle((left + right) / 2, cableTop + cable, cable, 'f-sheath') +
      circle((left + right) / 2, cableTop + cable, 3, 'f-copper') +
      upright(56, top, cableTop) +
      path(`M62 ${cableTop}H${(left + right) / 2 - 10}`, 'f-lead') +
      `<text x="44" y="${(top + cableTop) / 2}" class="f-strong" text-anchor="middle" transform="rotate(-90 44 ${(top + cableTop) / 2})">≥ 70 cm</text>` +
      upright(right - 9, tape + 5, cableTop) +
      path(
        `M${right - 12} ${tape}H238M${right - 3} ${(tape + cableTop) / 2 + 12}H238M${right - 20} ${sandTop + 22}M${(left + right) / 2 + 9} ${cableTop + cable}H238M${right - 40} ${sandBottom - 12}H238`,
        'f-lead',
      ) +
      words(244, top + 40, [pl ? 'grunt rodzimy' : 'native soil'], 'f-text') +
      words(244, tape + 5, [pl ? 'folia niebieska' : 'blue tape'], 'f-strong') +
      words(244, (tape + cableTop) / 2 + 17, [pl ? '25–35 cm' : '25–35 cm'], 'f-text') +
      words(244, cableTop + cable + 1, [pl ? 'kabel do 1 kV' : 'cable up to 1 kV'], 'f-strong') +
      words(244, sandBottom - 7, [pl ? 'piasek 10 + 10 cm' : 'sand 10 + 10 cm'], 'f-text') +
      t(195, 28, pl ? 'powierzchnia gruntu' : 'surface of the ground'),
  };
}

export function phaseLamps(pl: boolean): Figure {
  const xs = [60, 110, 160];
  const kinds = ['brown', 'black', 'grey'] as const;
  const cut = (x: number, y: number) =>
    line(`M${x} ${y}l-14 -26`) +
    path(`M${x - 5} ${y - 34}l10 10M${x + 5} ${y - 34}l-10 10`, 'f-line');
  return {
    viewBox: '0 0 390 380',
    label: pl
      ? 'Schemat lampek kontroli faz: trzy fazy zza rozłącznika głównego przechodzą przez wyłącznik do 6 amperów, każda do swojej lampki, a wspólny przewód N zamyka obwód.'
      : 'Diagram of phase presence lamps: three lines after the main switch pass a breaker of up to 6 amperes, each to its own lamp, and a shared N closes the circuit.',
    inner:
      xs
        .map(
          (x, i) =>
            wire(`M${x} 40V${116}`, kinds[i]!) +
            wire(`M${x} 160V222`, kinds[i]!) +
            cut(x, 160) +
            circle(x, 246, 18, 'f-lamp') +
            line(`M${x - 12.7} 233.3l25.4 25.4M${x + 12.7} 233.3l-25.4 25.4`) +
            wire(`M${x} 264V300`, 'blue') +
            t(x, 30, `L${i + 1}`, 'f-strong'),
        )
        .join('') +
      path('M54 147H150', 'f-dashed') +
      wire('M60 300H214V40', 'blue') +
      t(214, 30, 'N', 'f-strong') +
      node(110, 300) +
      node(160, 300) +
      path('M18 66H232', 'f-dashed') +
      words(244, 62, pl ? ['zza rozłącznika', 'głównego'] : ['after the main', 'switch']) +
      words(244, 142, pl ? ['wyłącznik', 'do 6 A'] : ['breaker', 'of up to 6 A'], 'f-strong') +
      words(244, 236, pl ? ['po jednej lampce', 'na każdą fazę'] : ['one lamp', 'for each line']) +
      t(
        18,
        344,
        pl ? 'Jedna lampka zgasła: brakuje tej fazy' : 'One lamp is out: that line is missing',
        'f-strong',
        'start',
      ) +
      t(
        18,
        365,
        pl ? 'albo zadziałało zabezpieczenie lampek.' : 'or the lamps’ own breaker has tripped.',
        'f-text',
        'start',
      ),
  };
}
