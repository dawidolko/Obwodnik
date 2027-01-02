/*
 * Schematic symbols in the style of PN-EN 60617, drawn from scratch inside
 * the same outline and with the same terminals as the pictures, so switching
 * the view keeps every part and every wire in place. Contacts are drawn in
 * the position they are in now, which a printed diagram never does; the
 * symbols page says so.
 * restBlade: A break contact: closed at rest against a stop on the right, open while the coil pulls.
 */
import { numberParam, param } from '../sim/catalog.ts';
import { polesOf } from '../sim/engine.ts';
import type { Part, PartState } from '../sim/types.ts';
import type { Look } from './picture.ts';
import { circle, group, path, rect, text } from './svg.ts';

const line = (d: string) => path(d, 's-line');
const dashed = (d: string) => path(d, 's-dash');
const ring = (x: number, y: number) => circle(x, y, 3.5, 's-ring');
const dot = (x: number, y: number) => circle(x, y, 3.5, 's-dot');
const label = (
  x: number,
  y: number,
  value: string,
  anchor: 'start' | 'middle' | 'end' = 'middle',
) => text(x, y, value, 's-text', anchor);
const act = (name: string, x: number, y: number, w: number, h: number) =>
  group(rect(x, y, w, h, 'a-hit'), `data-act="${name}" class="act"`);

const closed = (state: PartState) => state.on === true && !state.tripped && !state.damaged;

const blade = (x: number, isClosed: boolean) =>
  line(`M${x} 0V40`) +
  line(isClosed ? `M${x} 80V40` : `M${x} 80L${x - 18} 44`) +
  line(`M${x} 80V130`);

const restBlade = (x: number, isClosed: boolean) =>
  line(`M${x} 0V40H${x + 15}`) +
  line(isClosed ? `M${x} 80L${x + 16} 35` : `M${x} 80L${x - 6} 48`) +
  line(`M${x} 80V130`);

const breakerCross = (x: number) => line(`M${x - 5} 35l10 10M${x + 5} 35l-10 10`);

function flat(x1: number, x2: number, isClosed: boolean, y = 50, base = 110): string {
  return (
    line(`M${x1} ${base}V${y}`) +
    line(`M${x2} ${base}V${y}`) +
    dot(x1, y) +
    circle(x2, y, 3.5, 's-ring') +
    line(isClosed ? `M${x1} ${y}H${x2 - 3}` : `M${x1} ${y}L${x2 - 8} ${y - 22}`)
  );
}

const coil = (x: number, energised: boolean) =>
  line(`M${x} 0V50M${x} 80V130`) + rect(x - 20, 50, 40, 30, energised ? 's-box s-fill' : 's-box');

function breaker(part: Part, state: PartState): string {
  const xs = polesOf(part.type).map((_, i) => 30 + i * 60);
  const motor = part.type === 'motorSwitch';
  const mark = motor
    ? `${numberParam(part, 'setting')} A`
    : `${param(part, 'curve')}${numberParam(part, 'rating')}`;
  return (
    xs
      .map(
        (x) =>
          blade(x, closed(state)) +
          breakerCross(x) +
          rect(x - 14, 84, 28, 16, 's-box') +
          rect(x - 14, 100, 28, 16, 's-box') +
          line(`M${x} 84v3h6v10h-6v3`) +
          text(x, 112, 'I >', 's-text s-small'),
      )
      .join('') +
    (xs.length > 1 ? dashed(`M${motor ? 10 : xs[0]! - 9} 62H${xs.at(-1)! - 9}`) : '') +
    (motor ? line('M10 54v16') : '') +
    label(xs.at(-1)! + 8, 62, mark, 'start') +
    act('toggle', 6, 30, xs.length * 60 - 12, 60)
  );
}

function residual(part: Part, state: PartState): string {
  const xs = polesOf(part.type).map((_, i) => 30 + i * 60);
  const middle = (xs[0]! + xs.at(-1)!) / 2;
  return (
    xs.map((x) => blade(x, closed(state)) + line(`M${x - 5} 40h10`)).join('') +
    dashed(`M${xs[0]! - 9} 62H${xs.at(-1)! - 9}`) +
    path(
      `M${xs[0]! - 14} 104a8 8 0 0 1 8-8H${xs.at(-1)! + 6}a8 8 0 0 1 0 16H${xs[0]! - 6}a8 8 0 0 1-8-8z`,
      's-line',
    ) +
    label(middle, 80, 'IΔn') +
    label(middle, 93, '30 mA') +
    act('toggle', 6, 30, xs.length * 60 - 12, 42) +
    act('test', 6, 76, xs.length * 60 - 12, 40)
  );
}

const lampAt = (x: number, y: number, lit: boolean, r = 18) => {
  const d = r * 0.707;
  return (
    circle(x, y, r, lit ? 's-box s-lit' : 's-box') +
    line(`M${x - d} ${y - d}L${x + d} ${y + d}M${x + d} ${y - d}L${x - d} ${y + d}`)
  );
};

const earth = (x: number, y: number) =>
  line(`M${x} ${y}V${y + 8}M${x - 10} ${y + 8}h20M${x - 6} ${y + 13}h12M${x - 3} ${y + 18}h6`);

type Symbol = (part: Part, look: Look) => string;

const SYMBOLS: Record<Part['type'], Symbol> = {
  supply1: (_, { state }) =>
    label(80, 18, state.tripped ? '230 V !' : '230 V 50 Hz') +
    line('M30 80V34M80 80V34M130 80V34') +
    line('M24 40l6-8 6 8M74 40l6-8 6 8M124 40l6-8 6 8') +
    (state.tripped ? act('toggle', 10, 4, 140, 40) : ''),
  supply3: (_, { state }) =>
    label(130, 18, state.tripped ? '230/400 V !' : '230/400 V 50 Hz') +
    [30, 80, 130, 180, 230].map((x) => line(`M${x} 80V34M${x - 6} 40l6-8 6 8`)).join('') +
    (state.tripped ? act('toggle', 10, 4, 240, 40) : ''),
  isolator: (_, { state }) =>
    [30, 90]
      .map((x) => blade(x, closed(state)) + line(`M${x - 8} 34h16`) + circle(x, 39, 4.5, 's-ring'))
      .join('') +
    dashed('M21 62H81') +
    act('toggle', 6, 30, 108, 70),
  mcb: (part, { state }) => breaker(part, state),
  mcb3: (part, { state }) => breaker(part, state),
  motorSwitch: (part, { state }) => breaker(part, state),
  fuse: (part, { state }) =>
    line('M30 0V130') +
    rect(20, 44, 20, 42, 's-box s-clear') +
    (closed(state) ? line('M30 44V86') : path('M22 58l16 14', 's-line')) +
    label(44, 70, `${numberParam(part, 'rating')} A`, 'start') +
    act('toggle', 6, 36, 48, 60),
  rcd2: (part, { state }) => residual(part, state),
  rcd4: (part, { state }) => residual(part, state),
  busN: () => path('M10 20H230', 's-bar') + busDrops(6) + label(236, 14, 'N', 'end'),
  busPE: () => path('M10 20H230', 's-bar') + busDrops(6) + label(236, 14, 'PE', 'end'),
  rail: () => dashed('M0 65H600'),
  joint: (part) => {
    const ways = numberParam(part, 'ways');
    return line(`M20 20H${ways * 40 - 20}`) + busDrops(ways, 50);
  },
  switch1: (_, { state }) => flat(20, 70, state.on === true) + act('toggle', 4, 14, 82, 60),
  switch2: (_, { state }) =>
    line('M20 110V26M60 110V70M66 26H100V110') +
    dot(20, 26) +
    dot(20, 70) +
    ring(62, 26) +
    ring(60, 70) +
    line(state.on ? 'M20 70H57' : 'M20 70L52 50') +
    line(state.on2 ? 'M20 26H59' : 'M20 26L54 6') +
    act('toggle', 4, 48, 64, 34) +
    act('toggle2', 4, 2, 100, 40),
  switchTwoWay: (_, { state }) =>
    line('M20 110V48M60 110V74M64 22H100V110') +
    dot(20, 48) +
    ring(60, 22) +
    ring(60, 70) +
    line(state.on ? 'M20 48L57 24' : 'M20 48L57 68') +
    act('toggle', 4, 8, 112, 78),
  switchInter: (_, { state }) =>
    line('M20 110V26H46M60 110V74H46M100 110V74H112M140 110V26H112') +
    dot(46, 26) +
    dot(46, 74) +
    ring(110, 26) +
    ring(110, 74) +
    line(state.on ? 'M46 26H107M46 74H107' : 'M46 26L107 72M46 74L107 28') +
    act('toggle', 4, 8, 152, 84),
  push: (_, { state }) =>
    flat(20, 70, state.pressed === true) + line('M44 12V38M37 12h14') + act('press', 4, 6, 82, 68),
  dimmer: (part, { state }) =>
    flat(20, 70, state.on === true) +
    line('M34 66L60 22M60 22l-9 5M60 22l1 10') +
    label(45, 90, `${numberParam(part, 'level')}%`) +
    act('toggle', 4, 14, 82, 62),
  motion: (_, { state }) => {
    const on = (state.motionUntil ?? 0) > 0 && state.energised === true;
    return (
      rect(8, 6, 104, 80, 's-box') +
      line('M20 110V32M68 32H100V110M20 54H38M60 110V66') +
      dot(20, 32) +
      dot(20, 54) +
      ring(64, 32) +
      line(on ? 'M20 32H61' : 'M20 32L58 12') +
      rect(38, 44, 44, 22, 's-box') +
      label(60, 60, 'PIR') +
      act('motion', 8, 6, 104, 80)
    );
  },
  socket: (part, { reading }) =>
    [20, 60, 110]
      .map(
        (x) =>
          line(`M${x} 140V66`) +
          path(`M${x - 13} 53a13 13 0 0 0 26 0`, 's-line') +
          (reading?.works && x !== 60 ? dot(x, 53) : ''),
      )
      .join('') +
    line('M60 96H78V102M68 102h20M72 107h12M76 112h4') +
    dot(60, 96) +
    (param(part, 'fault') === 'none' ? '' : line('M36 96l10-8-4 14 12-8')),
  meter: () =>
    line('M30 0V34M150 0V34M30 96V130M150 96V130') +
    rect(12, 34, 156, 62, 's-box') +
    line('M12 50H168') +
    label(90, 79, 'kWh'),
  spd: () =>
    [30, 90]
      .map(
        (x) =>
          line(`M${x} 0V56M${x} 72V104`) +
          rect(x - 11, 32, 22, 56, 's-box') +
          line(`M${x} 32V56M${x} 72V88`) +
          path(`M${x - 6} 56h12l-6 16z`, 's-dot'),
      )
      .join('') +
    line('M30 104H90M60 104V130') +
    dot(60, 104),
  phaseLamps: (_, { reading }) =>
    [30, 90, 150]
      .map(
        (x, i) =>
          line(`M${x} 0V40M${x} 72V100`) +
          lampAt(x, 56, Boolean((reading?.level ?? 0) & (2 ** i)), 16),
      )
      .join('') +
    line('M30 100H150M90 100V130') +
    dot(90, 100),
  lamp: (part, { reading }) =>
    line('M20 0V70H47M110 0V70H83') +
    lampAt(65, 70, Boolean(reading?.works)) +
    line('M60 0V18') +
    earth(60, 18) +
    label(65, 112, `${numberParam(part, 'watts')} W`),
  chandelier: (_, { reading }) => {
    const level = reading?.level ?? 0;
    return (
      line('M20 0V60H27M60 0V104H77M160 0V104H113M63 60H160') +
      lampAt(45, 60, level === 1 || level === 3) +
      lampAt(95, 104, level >= 2) +
      line('M110 0V16') +
      earth(110, 16)
    );
  },
  heater: (part, { reading }) =>
    line('M20 150V60H40M130 150V60H110M70 150V112') +
    rect(40, 48, 70, 24, reading?.works ? 's-box s-lit' : 's-box') +
    line('M57 48V72M75 48V72M92 48V72') +
    rect(28, 28, 94, 84, 's-dash') +
    label(75, 98, `${numberParam(part, 'watts')} W`),
  motor: (_, { reading }) =>
    line('M20 0V60H61M70 0V32M120 0V46L108 54') +
    circle(85, 66, 34, reading?.works ? 's-box s-lit' : 's-box') +
    text(85, 64, 'M', reading?.works ? 's-text s-on-lit' : 's-text') +
    text(85, 82, '3~', reading?.works ? 's-text s-on-lit' : 's-text') +
    line('M170 0V66H119'),
  motor6: (part, { reading }) => {
    const on = reading?.works;
    const links = param(part, 'links');
    const columns = [30, 80, 130];
    return (
      columns.map((x) => line(`M${x} 0V44M${x} 106V150`)).join('') +
      rect(14, 44, 132, 62, on ? 's-box s-lit' : 's-box') +
      text(55, 82, 'M', on ? 's-text s-on-lit' : 's-text') +
      text(105, 82, '3~', on ? 's-text s-on-lit' : 's-text') +
      (links === 'star' ? line('M30 24H130') + columns.map((x) => dot(x, 24)).join('') : '') +
      (links === 'delta'
        ? columns.map((x) => dashed(`M${x} 44V106`) + dot(x, 34) + dot(x, 116)).join('')
        : '') +
      line('M200 150V75H146') +
      label(196, 60, `${param(part, 'plate')} V`)
    );
  },
  relay: (_, { state }) => {
    const on = Boolean(state.energised);
    return (
      coil(30, on) +
      dashed('M50 65H96') +
      line('M90 0V40M90 130V92H78V80M150 130V80') +
      dot(90, 40) +
      circle(78, 80, 3.5, 's-ring') +
      circle(150, 80, 3.5, 's-ring') +
      line(on ? 'M90 40L147 78' : 'M90 40L79 77')
    );
  },
  stairTimer: (part, { state }) =>
    rect(10, 34, 100, 62, 's-box') +
    line('M30 0V34M90 0V34M30 130V96M90 130V96') +
    circle(36, 62, 13, 's-ring') +
    line('M36 53v9l6 4') +
    line('M62 74h8M86 74h10M70 74') +
    line((state.runUntil ?? 0) > 0 && state.energised ? 'M68 74H88' : 'M68 74L85 60') +
    label(60, 90, `${numberParam(part, 'time')} s`),
  stepRelay: (_, { state }) =>
    coil(30, Boolean(state.energised)) +
    line('M24 72V60H30V54H38') +
    dashed('M50 65H82') +
    blade(90, state.on === true),
  contactor: (_, { state }) => {
    const on = Boolean(state.energised);
    return (
      coil(30, on) +
      dashed('M50 65H332') +
      [90, 150, 210, 270].map((x) => blade(x, on)).join('') +
      restBlade(330, !on) +
      [90, 150, 210].map((x) => path(`M${x - 5} 40a5 5 0 0 1 10 0`, 's-line')).join('')
    );
  },
  bellTransformer: () =>
    line('M30 0V38M90 0V24H58V38M30 130V104M90 130V118H58V104') +
    path('M30 38q9 4 0 8q9 4 0 8q9 4 0 8', 's-line') +
    path('M58 38q-9 4 0 8q-9 4 0 8q-9 4 0 8', 's-line') +
    line('M30 62H58') +
    line('M20 70H70M20 75H70') +
    path('M30 104q9-4 0-8q9-4 0-8M58 104q-9-4 0-8q-9-4 0-8', 's-line') +
    line('M30 88H58') +
    label(76, 78, '230/8 V', 'start'),
  bell: (_, { reading }) =>
    line('M30 0V60M80 0V60') +
    path('M20 60a35 35 0 0 1 70 0z', reading?.works ? 's-box s-lit' : 's-box') +
    line('M55 60V72'),
  battery: (part) =>
    line('M30 0V48H58M100 0V48H72') +
    line('M58 28V68') +
    path('M72 38V58', 's-bar') +
    label(65, 86, `${numberParam(part, 'volts')} V`),
  resistor: (part) =>
    line('M0 20H25M95 20H120') +
    rect(25, 9, 70, 22, 's-box') +
    label(60, 25, ohms(numberParam(part, 'ohms'))),
  led: (_, { reading }) =>
    line('M20 100V46H26M60 100V46H50') +
    path('M26 30V62L50 46Z', reading?.works ? 's-box s-lit' : 's-box') +
    line('M50 30V62') +
    line('M44 24l10-12M54 12l-7 2M54 12l-1 7M56 28l10-12M66 16l-7 2M66 16l-1 7'),
  button: (_, { state }) =>
    flat(20, 80, state.pressed === true, 36, 70) +
    line('M46 4V24M38 4h16') +
    act('press', 6, 0, 88, 56),
  buzzer: (_, { reading }) =>
    line('M20 0V44M70 0V44') +
    path('M10 44H80a35 35 0 0 1-70 0z', reading?.works ? 's-box s-lit' : 's-box'),
};

function busDrops(count: number, base = 40): string {
  return Array.from(
    { length: count },
    (_, i) => line(`M${20 + i * 40} 20V${base}`) + dot(20 + i * 40, 20),
  ).join('');
}

export const ohms = (value: number): string =>
  value >= 1000 ? `${String(value / 1000)} kΩ` : `${value} Ω`;

export function symbol(part: Part, look: Look = { state: {} }): string {
  return SYMBOLS[part.type](part, look);
}
