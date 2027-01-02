/*
 * The two printed symbols of every part, after PN-EN 60617: the installation
 * symbol of a building plan and the circuit symbol of a schematic diagram.
 * They are drawn apart from the bench, at rest (no voltage, contacts open),
 * all on one scale: one stroke width, contacts of one size and angle, so the
 * symbols can be compared with each other and with a real drawing.
 *
 * `code` is the number of the symbol in the standard, as listed in the INPE
 * table (source `symbols`). A part without a symbol of its own has no code.
 * plan: `board`: the part sits in the consumer unit, and a plan shows only that.
 * arm: An arm of a switch: from the rim of the circle, 60 degrees up, one hook to the right.
 * contact: An open make contact: the blade turns on the lower end and falls to the left.
 * breakAt: A break contact: the blade leans on a stop to the right until the coil pulls it off.
 * automatic: A device with electronics: its own supply between L and N, and a contact it works.
 */
import type { PartType } from '../sim/types.ts';
import { circle, path, rect, text } from './svg.ts';

export interface Printed {
  viewBox: string;
  width: number;
  inner: string;
  code?: string;
}
export interface SymbolPair {
  plan?: Printed & { kind: 'own' | 'board' | 'agreed' };
  circuit?: Printed;
}

const l = (d: string) => path(d, 'p-line');
const thick = (d: string) => path(d, 'p-thick');
const link = (d: string) => path(d, 'p-link');
const box = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, 'p-line');
const ring = (x: number, y: number, r: number) => circle(x, y, r, 'p-line');
const dot = (x: number, y: number) => circle(x, y, 4, 'p-dot');
const solid = (d: string) => path(d, 'p-dot');
const mark = (x: number, y: number, value: string, anchor: 'start' | 'middle' | 'end' = 'start') =>
  text(x, y, value, 'p-text', anchor);
const inside = (x: number, y: number, value: string) => text(x, y, value, 'p-text p-mid', 'middle');

const own = (inner: string, code?: string, kind: 'own' | 'agreed' = 'own') => ({
  viewBox: '0 0 140 140',
  width: 140,
  inner,
  code,
  kind,
});

const arm = (degrees: number, hook: 1 | -1 = 1, reach = 62) => {
  const a = (degrees * Math.PI) / 180;
  const at = (r: number) => [70 + Math.cos(a) * r, 84 - Math.sin(a) * r] as const;
  const [x1, y1] = at(16);
  const [x2, y2] = at(reach);
  const b = a - (hook * Math.PI) / 2;
  const n = (value: number) => value.toFixed(1);
  return l(
    `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}L${n(x2 + Math.cos(b) * 15)} ${n(y2 - Math.sin(b) * 15)}`,
  );
};
const hub = ring(70, 84, 16);
const raised = (inner: string) => `<g transform="translate(0 -14)">${inner}</g>`;

const wallLine = (x: number, y: number) => l(`M${x} ${y}V${y - 34}`);
const planSocket = wallLine(70, 56) + l('M34 92a36 36 0 0 1 72 0M34 56H106');
const planLamp = ring(70, 70, 34) + l('M46 46L94 94M94 46L46 94');

const board = {
  viewBox: '0 0 140 140',
  width: 140,
  inner: box(26, 56, 88, 38) + l('M40 56V28M60 56V28M80 56V28M100 56V28M70 94V118'),
  code: '11-12-07',
  kind: 'board' as const,
};

const wide = (width: number, inner: string, code?: string): Printed => ({
  viewBox: `0 0 ${width} 200`,
  width,
  inner,
  code,
});

const TOP = 64;
const PIVOT = 106;
const contact = (x: number) => l(`M${x} 6V${TOP}M${x - 21} ${TOP + 2}L${x} ${PIVOT}V194`);
const ends = (x: number, top: string, bottom: string) =>
  mark(x + 8, 20, top) + mark(x + 8, 192, bottom);
const cross = (x: number) => l(`M${x - 6} ${TOP - 6}l12 12M${x + 6} ${TOP - 6}l-12 12`);
const hand = (x: number) => link(`M${x - 11} 85H${x - 40}`) + l(`M${x - 40} 76v18`);
const finger = (x: number) => link(`M${x - 11} 85H${x - 40}`) + l(`M${x - 33} 76h-7v18h7`);
const earthAt = (x: number, y: number) =>
  l(`M${x} ${y - 10}V${y}M${x - 14} ${y}h28M${x - 9} ${y + 6}h18M${x - 4} ${y + 12}h8`);

const releases = (x: number) =>
  `<rect x="${x - 17}" y="122" width="34" height="24" class="p-line p-blank"/>` +
  `<rect x="${x - 17}" y="146" width="34" height="24" class="p-line p-blank"/>` +
  l(`M${x} 122v5h9v14h-9v5`) +
  text(x, 163, 'I >', 'p-text p-mid', 'middle');

function breaker(poles: number, manual = false): Printed {
  const start = manual ? 78 : 60;
  const xs = Array.from({ length: poles }, (_, i) => start + i * 64);
  const last = xs.at(-1)!;
  return wide(
    last + 46,
    xs
      .map((x, i) => contact(x) + cross(x) + releases(x) + ends(x, `${i * 2 + 1}`, `${i * 2 + 2}`))
      .join('') +
      (manual
        ? link(`M${last - 11} 85H18M36 85V146H61`) + l('M18 76v18')
        : link(`M${last - 11} 85H18V146H43`)) +
      xs
        .slice(1)
        .map((x) => link(`M${x - 47} 146H${x - 17}`))
        .join(''),
    manual ? undefined : '07-13-05',
  );
}

function residual(names: string[], outs: string[]): Printed {
  const xs = names.map((_, i) => 84 + i * 60);
  const first = xs[0]!;
  const last = xs.at(-1)!;
  const sense = last + 50;
  return wide(
    last + 86,
    xs.map((x, i) => contact(x) + ends(x, names[i]!, outs[i]!)).join('') +
      link(`M${first - 11} 85H${sense}V96`) +
      `<rect x="${first - 20}" y="136" width="${last - first + 40}" height="18" rx="9" class="p-line"/>` +
      l(`M${last + 20} 145H${sense}V120`) +
      box(sense - 20, 96, 40, 24) +
      inside(sense, 113, 'I∆') +
      dot(first, 172) +
      dot(last, 34) +
      l(`M${first} 172H26V146M26 110V92M5 56L26 92M26 52V34H${last}`) +
      box(17, 110, 18, 36) +
      mark(38, 80, 'T'),
    '07-16-05',
  );
}

const change = (x: number, top = 6) =>
  l(`M${x} 194V${PIVOT}L${x - 23} 58M${x - 32} ${top}V${TOP}H${x - 20}M${x + 24} ${top}V${TOP}`);

const breakAt = (x: number) => l(`M${x} 6V${TOP}H${x + 17}M${x + 20} ${TOP - 7}L${x} ${PIVOT}V194`);

const coil = (x: number) => l(`M${x} 6V84M${x} 110V194`) + box(x - 22, 84, 44, 26);
const lampAt = (x: number, y: number, r = 24) => {
  const d = r * 0.707;
  return (
    ring(x, y, r) + l(`M${x - d} ${y - d}l${2 * d} ${2 * d}M${x + d} ${y - d}l${-2 * d} ${2 * d}`)
  );
};
const bars = (count: number, name: string) => {
  const right = 30 + (count - 1) * 34;
  return wide(
    right + 40,
    thick(`M12 70H${right + 18}`) +
      Array.from(
        { length: count },
        (_, i) => dot(30 + i * 34, 70) + l(`M${30 + i * 34} 70V130`),
      ).join('') +
      mark(12, 52, name),
    '03-01-01',
  );
};
const pushed = () => wide(120, contact(72) + finger(72) + ends(72, '1', '2'), '07-07-02');

const automatic = (inner: string, more: string) =>
  wide(
    190,
    `<rect x="16" y="38" width="158" height="118" class="p-dash"/>` +
      contact(56) +
      dot(56, 48) +
      l('M56 48H130V72M130 98V194') +
      box(106, 72, 48, 26) +
      inside(130, 90, inner) +
      link('M45 85H106') +
      mark(64, 20, 'L') +
      mark(138, 192, 'N') +
      more,
  );

export const SYMBOLS: Record<PartType, SymbolPair> = {
  supply1: {
    plan: own(
      l('M8 70H132M44 84l12-28M66 84l12-28M88 84l12-28') + dot(56, 56) + l('M94 56h12'),
      '11-11-04',
    ),
    circuit: wide(
      170,
      ['L', 'N', 'PE']
        .map(
          (name, i) =>
            l(`M${36 + i * 46} 60V160`) +
            ring(36 + i * 46, 166, 6) +
            mark(36 + i * 46, 48, name, 'middle'),
        )
        .join('') + mark(82, 22, '1/N/PE ~ 230 V 50 Hz', 'middle'),
      '03-02-02',
    ),
  },
  supply3: {
    plan: own(
      l('M8 70H132M20 84l12-28M40 84l12-28M60 84l12-28M80 84l12-28M100 84l12-28') +
        dot(92, 56) +
        l('M106 56h12'),
      '11-11-04',
    ),
    circuit: wide(
      260,
      ['L1', 'L2', 'L3', 'N', 'PE']
        .map(
          (name, i) =>
            l(`M${36 + i * 46} 60V160`) +
            ring(36 + i * 46, 166, 6) +
            mark(36 + i * 46, 48, name, 'middle'),
        )
        .join('') + mark(128, 22, '3/N/PE ~ 400/230 V 50 Hz', 'middle'),
      '03-02-02',
    ),
  },
  isolator: {
    plan: board,
    circuit: wide(
      170,
      [60, 124]
        .map((x) => l(`M${x} 6V54M${x - 10} 54h20M${x - 21} 66L${x} ${PIVOT}V194`) + ring(x, 60, 6))
        .join('') +
        link('M113 85H20') +
        l('M20 76v18') +
        ends(60, '1', '2') +
        ends(124, '3', '4'),
      '07-13-08',
    ),
  },
  mcb: { plan: board, circuit: breaker(1) },
  mcb3: { plan: board, circuit: breaker(3) },
  motorSwitch: { plan: board, circuit: breaker(3, true) },
  fuse: {
    plan: board,
    circuit: wide(100, l('M50 6V194') + box(37, 66, 26, 68) + ends(50, '1', '2'), '07-21-01'),
  },
  rcd2: { plan: board, circuit: residual(['1', 'N'], ['2', 'N']) },
  rcd4: { plan: board, circuit: residual(['1', '3', '5', 'N'], ['2', '4', '6', 'N']) },
  meter: {
    plan: own(
      box(34, 28, 72, 84) + l('M34 48H106') + text(70, 89, 'kWh', 'p-text p-mid p-large', 'middle'),
      '08-04-03',
    ),
    circuit: wide(
      170,
      box(32, 56, 106, 88) +
        l('M32 80H138M58 6V56M58 144V194M112 6V56M112 144V194') +
        text(85, 120, 'kWh', 'p-text p-mid p-large', 'middle') +
        ends(58, 'L', "L'") +
        ends(112, 'N', "N'"),
      '08-04-03',
    ),
  },
  spd: {
    plan: board,
    circuit: wide(
      190,
      [56, 116]
        .map(
          (x) =>
            l(`M${x} 6V84M${x} 124V150`) +
            box(x - 14, 56, 28, 68) +
            solid(`M${x - 7} 84h14l-7 16z`) +
            l(`M${x} 98V124`),
        )
        .join('') +
        l('M56 150H116M86 150V160') +
        dot(86, 150) +
        earthAt(86, 170) +
        mark(64, 20, 'L') +
        mark(124, 20, 'N') +
        mark(108, 178, 'PE'),
      '07-22-03',
    ),
  },
  phaseLamps: {
    plan: board,
    circuit: wide(
      200,
      [40, 94, 148]
        .map(
          (x, i) => l(`M${x} 6V66M${x} 106V150`) + lampAt(x, 86, 20) + mark(x + 7, 20, `L${i + 1}`),
        )
        .join('') +
        l('M40 150H148M94 150V194') +
        dot(94, 150) +
        mark(102, 192, 'N'),
      '08-10-01',
    ),
  },
  busN: { plan: board, circuit: bars(6, 'N') },
  busPE: { plan: board, circuit: bars(6, 'PE') },
  rail: { plan: board },
  joint: {
    plan: own(
      ring(70, 70, 26) + dot(70, 70) + l('M4 70H44M96 70H136M70 96V136'),
      undefined,
      'agreed',
    ),
    circuit: wide(
      170,
      l('M30 70H140M30 70V124M85 70V124M140 70V124') +
        [30, 85, 140].map((x) => dot(x, 70) + ring(x, 130, 6)).join('') +
        ['1', '2', '3'].map((name, i) => mark(30 + i * 55, 160, name, 'middle')).join(''),
      '03-02-05',
    ),
  },
  switch1: {
    plan: own(hub + arm(60), '11-14-03'),
    circuit: wide(120, contact(72) + hand(72) + ends(72, 'L', '↓'), '07-07-01'),
  },
  switch2: {
    plan: own(hub + arm(125) + arm(55)),
    circuit: wide(
      200,
      l(`M104 6V34M60 34H148M60 34V${TOP}M148 34V${TOP}`) +
        [60, 148].map((x) => l(`M${x - 21} ${TOP + 2}L${x} ${PIVOT}V194`) + hand(x)).join('') +
        dot(104, 34) +
        mark(112, 20, 'L') +
        mark(68, 192, '1') +
        mark(156, 192, '2'),
      '07-07-01',
    ),
  },
  switchTwoWay: {
    plan: own(raised(hub + arm(60) + arm(240)), '11-14-06'),
    circuit: wide(
      140,
      change(80) +
        link('M66 80H20') +
        l('M20 71v18') +
        mark(56, 20, '1') +
        mark(112, 20, '2') +
        mark(88, 192, 'P'),
      '07-02-04',
    ),
  },
  switchInter: {
    plan: own(raised(hub + arm(28, -1) + arm(152) + arm(208, -1) + arm(332)), '11-14-07'),
    circuit: wide(
      220,
      change(72, 28) +
        change(160, 28) +
        l('M40 28H184M96 46H128M64 28V6M112 46V6') +
        dot(64, 28) +
        dot(112, 46) +
        link('M146 80H12') +
        l('M12 71v18') +
        mark(72, 20, '3') +
        mark(120, 20, '4') +
        mark(80, 192, '1') +
        mark(168, 192, '2'),
      '07-02-04',
    ),
  },
  push: { plan: own(ring(70, 70, 34) + ring(70, 70, 20), '11-14-10'), circuit: pushed() },
  dimmer: {
    plan: own(hub + l('M78 70L101 31M80 62L112 48V62Z'), '11-14-08'),
    circuit: wide(
      130,
      l(`M72 6V44M51 46L72 78V120M72 148V194`) +
        link('M61 62H32') +
        l('M32 53v18M52 120H92M52 148H92M52 120H72L62 148ZM72 148H92L82 120ZM92 148L108 162') +
        ends(72, 'L', '↓'),
    ),
  },
  motion: {
    plan: own(
      box(34, 42, 72, 56) + text(70, 77, 'PIR', 'p-text p-mid p-large', 'middle'),
      undefined,
      'agreed',
    ),
    circuit: automatic('PIR', mark(64, 192, "L'")),
  },
  socket: {
    plan: own(planSocket, '11-13-04'),
    circuit: wide(
      180,
      ['L', 'PE', 'N']
        .map(
          (name, i) =>
            l(`M${36 + i * 54} 6V88M${22 + i * 54} 102a14 14 0 0 1 28 0`) +
            mark(44 + i * 54, 20, name),
        )
        .join('') +
        l('M90 116V140') +
        earthAt(90, 150),
    ),
  },
  lamp: {
    plan: own(planLamp, '11-15-03'),
    circuit: wide(
      150,
      l('M60 6V76M60 124V194') +
        lampAt(60, 100) +
        `<rect x="22" y="58" width="84" height="84" class="p-dash"/>` +
        l('M106 100H128V112') +
        earthAt(128, 122) +
        ends(60, 'L', 'N') +
        mark(122, 90, 'PE', 'middle'),
      '08-10-01',
    ),
  },
  chandelier: {
    plan: own(planLamp + mark(108, 44, '2×'), '11-15-03'),
    circuit: wide(
      210,
      [50, 124]
        .map((x, i) => l(`M${x} 6V76M${x} 124V154`) + lampAt(x, 100) + mark(x + 8, 20, `L${i + 1}`))
        .join('') +
        `<rect x="16" y="58" width="142" height="84" class="p-dash"/>` +
        l('M50 154H124M87 154V194M158 100H184V112') +
        dot(87, 154) +
        earthAt(184, 122) +
        mark(95, 192, 'N') +
        mark(178, 90, 'PE', 'middle'),
      '08-10-01',
    ),
  },
  heater: {
    plan: own(box(22, 50, 96, 40) + l('M38 50V90M54 50V90M70 50V90M86 50V90M102 50V90')),
    circuit: wide(
      150,
      l('M60 6V64M60 136V194M47 78H73M47 92H73M47 108H73M47 122H73') +
        box(47, 64, 26, 72) +
        `<rect x="24" y="48" width="78" height="104" class="p-dash"/>` +
        l('M102 100H128V112') +
        earthAt(128, 122) +
        ends(60, 'L', 'N') +
        mark(122, 90, 'PE', 'middle'),
    ),
  },
  motor: {
    plan: own(
      ring(70, 70, 40) +
        text(70, 70, 'M', 'p-text p-mid p-large', 'middle') +
        text(70, 91, '3 ~', 'p-text p-mid', 'middle'),
      '06-08-01',
    ),
    circuit: wide(
      180,
      ring(80, 110, 46) +
        l('M44 6V81M80 6V64M116 6V81M126 110H156V122') +
        earthAt(156, 132) +
        text(80, 110, 'M', 'p-text p-mid p-large', 'middle') +
        text(80, 132, '3 ~', 'p-text p-mid', 'middle') +
        ['U', 'V', 'W'].map((name, i) => mark(51 + i * 36, 20, name)).join('') +
        mark(150, 100, 'PE', 'middle'),
      '06-08-01',
    ),
  },
  motor6: {
    plan: own(
      ring(70, 70, 40) +
        text(70, 70, 'M', 'p-text p-mid p-large', 'middle') +
        text(70, 91, '3 ~', 'p-text p-mid', 'middle'),
      '06-08-01',
    ),
    circuit: wide(
      200,
      ring(80, 100, 46) +
        l('M44 6V71M80 6V54M116 6V71M44 194V129M80 194V146M116 194V129M126 100H172V112') +
        earthAt(172, 122) +
        text(80, 100, 'M', 'p-text p-mid p-large', 'middle') +
        text(80, 122, '3 ~', 'p-text p-mid', 'middle') +
        ['W2', 'U2', 'V2'].map((name, i) => mark(51 + i * 36, 20, name)).join('') +
        ['U1', 'V1', 'W1'].map((name, i) => mark(51 + i * 36, 190, name)).join('') +
        mark(168, 90, 'PE', 'middle'),
    ),
  },
  relay: {
    plan: board,
    circuit: wide(
      210,
      coil(40) +
        change(136) +
        link('M62 97H129') +
        ends(40, 'A1', 'A2') +
        mark(111, 20, '12') +
        mark(168, 20, '14') +
        mark(144, 192, '11'),
      '07-15-01',
    ),
  },
  stairTimer: {
    plan: board,
    circuit: automatic('t', l('M116 98V194') + mark(100, 192, 'S') + mark(64, 192, '↑')),
  },
  stepRelay: {
    plan: board,
    circuit: wide(
      150,
      coil(40) +
        l('M27 103H38V91H52') +
        contact(112) +
        link('M62 97H107') +
        ends(40, 'A1', 'A2') +
        ends(112, '1', '2'),
    ),
  },
  contactor: {
    plan: board,
    circuit: wide(
      394,
      coil(36) +
        [112, 168, 224, 290].map((x) => contact(x)).join('') +
        [112, 168, 224]
          .map(
            (x, i) =>
              l(`M${x} ${TOP - 12}a6 6 0 0 0 0 12`) + ends(x, `${i * 2 + 1}`, `${i * 2 + 2}`),
          )
          .join('') +
        breakAt(346) +
        link('M58 97H107M107 97H350') +
        ends(36, 'A1', 'A2') +
        ends(290, '13', '14') +
        ends(346, '21', '22'),
      '07-13-02',
    ),
  },
  bellTransformer: {
    plan: board,
    circuit: wide(
      160,
      l('M52 6V60a10 10 0 0 1 0 20a10 10 0 0 1 0 20a10 10 0 0 1 0 20a10 10 0 0 1 0 20V194') +
        l('M108 6V60a10 10 0 0 0 0 20a10 10 0 0 0 0 20a10 10 0 0 0 0 20a10 10 0 0 0 0 20V194') +
        mark(44, 106, '230 V', 'end') +
        mark(114, 106, '8 V') +
        mark(60, 20, 'L') +
        mark(60, 192, 'N'),
      '06-09-02',
    ),
  },
  bell: {
    plan: own(l('M30 74a40 40 0 0 1 80 0ZM56 74V106M84 74V106'), '08-10-06'),
    circuit: wide(
      130,
      l('M24 104a41 41 0 0 1 82 0ZM48 104V194M82 104V194') +
        mark(56, 192, '1') +
        mark(90, 192, '2'),
      '08-10-06',
    ),
  },
  battery: {
    circuit: wide(
      120,
      l('M60 6V90M32 90H88M60 108V194') +
        thick('M46 108H74') +
        mark(94, 90, '+') +
        mark(82, 118, '−'),
    ),
  },
  resistor: {
    circuit: wide(
      100,
      l('M50 6V64M50 136V194') + box(37, 64, 26, 72) + ends(50, '1', '2'),
      '04-01-01',
    ),
  },
  led: {
    circuit: wide(
      140,
      l('M52 6V78M52 118V194M28 78H76L52 118ZM28 118H76M84 80L108 62M88 98L112 80') +
        solid('M112 59l-10 2 5 7zM116 77l-10 2 5 7z') +
        mark(60, 20, '+') +
        mark(60, 192, '−'),
      '05-03-02',
    ),
  },
  button: { circuit: pushed() },
  buzzer: {
    circuit: wide(
      130,
      l('M24 96H106a41 41 0 0 1-82 0ZM48 6V96M82 6V96') + mark(56, 20, '+') + mark(90, 20, '−'),
      '08-10-10',
    ),
  },
};
