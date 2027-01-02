/*
 * Pictorial drawings of the parts, in the manner of a maker's catalogue: pale
 * plastic, one ink outline, colour only where the real part has it. A drawing
 * shows the state of its part (lever, rocker, light, trip flag). Regions that
 * can be pressed carry data-act, which the bench listens to.
 *
 * State is never told by colour alone: levers move and carry I and O, a lit
 * lamp gets rays, a tripped breaker gets a flag, a sounding bell gets arcs.
 */
import { CATALOG, DEVICE_WATTS, numberParam, param } from '../sim/catalog.ts';
import { closestBands } from '../resistor.ts';
import type { Part, PartState, Reading } from '../sim/types.ts';
import { circle, group, path, rect, text } from './svg.ts';

export interface Look {
  state: PartState;
  reading?: Reading;
}

const act = (name: string, inner: string) => group(inner, `data-act="${name}" class="act"`);

const rays = (x: number, y: number, from: number, to: number, count = 8, start = 0) =>
  path(
    Array.from({ length: count }, (_, i) => {
      const a = start + (i * 2 * Math.PI) / count;
      const p = (r: number) =>
        `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
      return `M${p(from)}L${p(to)}`;
    }).join(''),
    'a-ray',
  );

const arcs = (x: number, y: number, r: number, side: 1 | -1) =>
  path(
    [0, 8, 16]
      .map((d) => {
        const q = r + d;
        const dx = q * 0.8 * side;
        const dy = q * 0.6;
        return `M${x + dx} ${y - dy}A${q} ${q} 0 0 ${side > 0 ? 1 : 0} ${x + dx} ${y + dy}`;
      })
      .join(''),
    'a-ray',
  );

const bolt = (x: number, y: number) =>
  path(`M${x + 4} ${y - 14}L${x - 6} ${y + 2}h6l-3 12 11-17h-7z`, 'a-warn');

const cross = (x: number, y: number, r: number) =>
  path(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 'a-broken');

function module(w: number, inner: string): string {
  return (
    rect(1, 1, w - 2, 128, 'a-body', 4) +
    rect(1, 34, w - 2, 62, 'a-raised', 2) +
    path(`M1 34H${w - 1}M1 96H${w - 1}`, 'a-line') +
    inner
  );
}

function lever(x: number, w: number, on: boolean, tripped: boolean): string {
  const up = on && !tripped;
  const y = tripped ? 56 : up ? 47 : 63;
  return act(
    'toggle',
    rect(x - w / 2 - 6, 38, w + 12, 54, 'a-hit') +
      rect(x - w / 2, 45, w, 38, 'a-slot', 2) +
      rect(x - w / 2 + 2, y, w - 4, 18, up ? 'a-lever' : 'a-lever a-lever-off', 2) +
      text(x, y + 13, up ? 'I' : tripped ? '!' : 'O', 'a-lever-mark'),
  );
}

const indicator = (x: number, y: number, on: boolean) =>
  circle(x, y, 5, on ? 'a-lamp-on' : 'a-lamp-off') + (on ? rays(x, y, 8, 12, 6) : '');

function plate(w: number, inner: string): string {
  return (
    rect(8, 84, w - 16, 25, 'a-back', 3) +
    rect(1, 1, w - 2, 88, 'a-body', 6) +
    rect(9, 9, w - 18, 72, 'a-raised', 3) +
    inner
  );
}

function rocker(x: number, w: number, on: boolean, name = 'toggle'): string {
  return act(
    name,
    rect(x, 13, w, 64, 'a-rocker', 3) +
      (on ? rect(x, 13, w, 14, 'a-shade', 3) : rect(x, 63, w, 14, 'a-shade', 3)) +
      text(x + w / 2, 50, on ? 'I' : 'O', 'a-print'),
  );
}

const small = (x: number, y: number, value: string) => text(x, y, value, 'a-small');

type Drawing = (part: Part, look: Look) => string;

const breaker =
  (poles: number): Drawing =>
  (part, { state }) => {
    const w = poles * 60;
    const curve = part.type === 'fuse' ? 'gG ' : String(param(part, 'curve'));
    const mark = `${curve}${numberParam(part, 'rating')}`;
    const levers = Array.from({ length: poles }, (_, i) =>
      lever(30 + i * 60, 22, state.on === true, Boolean(state.tripped)),
    ).join('');
    const split = Array.from({ length: poles - 1 }, (_, i) =>
      path(`M${(i + 1) * 60} 1V129`, 'a-line'),
    ).join('');
    return module(w, split + levers + text(w / 2, 111, mark, 'a-print'));
  };

const PICTURES: Record<Part['type'], Drawing> = {
  supply1: (_, { state }) =>
    rect(1, 1, 158, 78, 'a-body', 5) +
    path('M20 26c6-14 14-14 20 0s14 14 20 0', 'a-line a-bold') +
    text(100, 32, '230 V', 'a-print') +
    (state.tripped ? act('toggle', rect(56, 38, 48, 14, 'a-flag', 2) + small(80, 49, '!')) : ''),
  supply3: (_, { state }) =>
    rect(1, 1, 258, 78, 'a-body', 5) +
    path(
      'M20 26c6-14 14-14 20 0s14 14 20 0M32 26c6-14 14-14 20 0s14 14 20 0M44 26c6-14 14-14 20 0s14 14 20 0',
      'a-line a-bold',
    ) +
    text(172, 32, '230/400 V', 'a-print') +
    (state.tripped ? act('toggle', rect(106, 38, 48, 14, 'a-flag', 2) + small(130, 49, '!')) : ''),
  isolator: (_, { state }) =>
    module(120, lever(60, 58, state.on === true, false) + text(60, 111, '40 A', 'a-print')),
  mcb: breaker(1),
  mcb3: breaker(3),
  motorSwitch: (part, { state }) => {
    const options = CATALOG.motorSwitch.params.setting!.options;
    const setting = numberParam(part, 'setting');
    const index = Math.max(0, options.indexOf(setting));
    const turn = (i: number) => ((-210 + (i / (options.length - 1)) * 240) * Math.PI) / 180;
    const at = (a: number, r: number) =>
      `${(46 + Math.cos(a) * r).toFixed(1)} ${(65 + Math.sin(a) * r).toFixed(1)}`;
    const angle = turn(index);
    const ticks = options.map((_, i) => `M${at(turn(i), 23)}L${at(turn(i), 27)}`).join('');
    const on = state.on === true && !state.tripped;
    const tripped = Boolean(state.tripped);
    return module(
      180,
      path(ticks, 'a-line') +
        circle(46, 65, 21, 'a-button') +
        circle(46, 65, 4, 'a-recess') +
        path(`M${at(angle, -6)}L${at(angle, 16)}`, 'a-line a-bold') +
        act(
          'toggle',
          rect(86, 38, 86, 56, 'a-hit') +
            rect(92, 42, 34, 32, !on && !tripped ? 'a-lever a-lever-off' : 'a-button', 3) +
            text(109, 63, 'O', !on && !tripped ? 'a-lever-mark' : 'a-print') +
            rect(132, 42, 34, 32, on ? 'a-lever' : 'a-button', 3) +
            text(149, 63, 'I', on ? 'a-lever-mark' : 'a-print') +
            (tripped ? rect(108, 78, 42, 14, 'a-flag', 2) + small(129, 89, '!') : ''),
        ) +
        text(90, 111, `${setting} A`, 'a-print'),
    );
  },
  fuse: (part, { state }) =>
    module(
      60,
      act(
        'toggle',
        rect(8, 38, 44, 54, 'a-raised', 3) +
          rect(20, 44, 20, 42, 'a-ceramic', 8) +
          (state.tripped
            ? path('M30 50v9M30 71v9M25 62l10 6', 'a-broken')
            : path('M30 50v30', 'a-line')) +
          (state.on ? '' : path('M12 88L48 42', 'a-broken')),
      ) + text(30, 111, `gG ${numberParam(part, 'rating')}`, 'a-print'),
    ),
  rcd2: (part, { state }) =>
    module(
      120,
      lever(36, 34, state.on === true, Boolean(state.tripped)) +
        act(
          'test',
          rect(68, 38, 46, 26, 'a-hit') + rect(76, 42, 30, 20, 'a-test', 3) + small(91, 56, 'T'),
        ) +
        small(91, 76, 'IΔn') +
        small(91, 90, '30 mA') +
        text(60, 111, `RCD ${param(part, 'type')}`, 'a-print'),
    ),
  rcd4: (part, { state }) =>
    module(
      240,
      lever(70, 74, state.on === true, Boolean(state.tripped)) +
        act(
          'test',
          rect(150, 38, 60, 26, 'a-hit') + rect(162, 42, 34, 20, 'a-test', 3) + small(179, 56, 'T'),
        ) +
        small(179, 76, 'IΔn') +
        small(179, 90, '30 mA') +
        text(120, 111, `RCD ${param(part, 'type')}`, 'a-print'),
    ),
  meter: (_, { reading }) =>
    module(
      180,
      rect(20, 40, 140, 34, 'a-slot', 3) +
        text(
          90,
          63,
          `${((reading?.power ?? 0) / 1000).toFixed(3).replace('.', ',')} kW`,
          'a-lever-mark a-digits',
        ) +
        indicator(34, 85, reading?.works === true) +
        small(110, 89, '1000 imp/kWh') +
        text(90, 111, 'kWh', 'a-print'),
    ),
  spd: () =>
    module(
      120,
      [30, 90]
        .map(
          (x) =>
            rect(x - 22, 38, 44, 54, 'a-button', 3) +
            rect(x - 9, 44, 18, 11, 'a-window', 1.5) +
            path(`M${x + 3} 60l-8 12h7l-3 12 9-14h-7z`, 'a-warn'),
        )
        .join('') + text(60, 111, 'SPD T2', 'a-print'),
    ),
  phaseLamps: (_, { reading }) =>
    module(
      180,
      [0, 1, 2]
        .map((i) => {
          const lit = Boolean((reading?.level ?? 0) & (2 ** i));
          const x = 30 + i * 60;
          return (
            circle(x, 62, 11, lit ? 'a-lamp-on' : 'a-lamp-off') +
            (lit ? rays(x, 62, 14, 20, 8) : '') +
            small(x, 91, `L${i + 1}`)
          );
        })
        .join('') + text(90, 111, '3 × 230 V', 'a-print'),
    ),
  busN: () => rect(1, 6, 238, 28, 'a-bus a-bus-n', 3) + bars('n'),
  busPE: () => rect(1, 6, 238, 28, 'a-bus a-bus-pe', 3) + bars('pe'),
  rail: () =>
    rect(0, 46, 600, 38, 'a-metal', 1) +
    path('M0 53H600M0 77H600', 'a-line') +
    Array.from({ length: 12 }, (_, i) => rect(14 + i * 50, 61, 22, 8, 'a-slot', 4)).join(''),
  joint: (part) => connector(numberParam(part, 'ways')),
  switch1: (_, { state }) => plate(90, rocker(13, 64, state.on === true)),
  switch2: (_, { state }) =>
    plate(120, rocker(13, 46, state.on === true) + rocker(61, 46, state.on2 === true, 'toggle2')),
  switchTwoWay: (_, { state }) =>
    plate(
      120,
      rocker(13, 94, state.on === true) + path('M52 24l-6 6 6 6M68 24l6 6-6 6M46 30h28', 'a-line'),
    ),
  switchInter: (_, { state }) =>
    plate(160, rocker(13, 134, state.on === true) + path('M64 22l32 12M96 22L64 34', 'a-line')),
  push: (_, { state }) =>
    plate(
      90,
      act(
        'press',
        rect(13, 13, 64, 64, 'a-rocker', 3) +
          circle(
            45,
            45,
            state.pressed ? 20 : 23,
            state.pressed ? 'a-button a-pressed' : 'a-button',
          ) +
          path('M37 52c0-12 2-16 8-16s8 4 8 16zM42 55h6', 'a-line'),
      ),
    ),
  dimmer: (part, { state }) => {
    const level = numberParam(part, 'level');
    const a = ((-225 + (level / 100) * 270) * Math.PI) / 180;
    return plate(
      90,
      act(
        'toggle',
        rect(13, 13, 64, 64, 'a-hit') +
          circle(45, 45, 25, 'a-button') +
          path(
            `M${45 + Math.cos(a) * 10} ${45 + Math.sin(a) * 10}L${45 + Math.cos(a) * 22} ${45 + Math.sin(a) * 22}`,
            'a-line a-bold',
          ) +
          text(45, 50, state.on ? 'I' : 'O', 'a-print'),
      ) + small(72, 78, `${level}%`),
    );
  },
  motion: (_, { state }) =>
    rect(12, 84, 96, 25, 'a-back', 3) +
    rect(18, 1, 84, 88, 'a-body', 8) +
    act(
      'motion',
      rect(18, 1, 84, 88, 'a-hit') +
        path('M30 38a30 30 0 0 1 60 0v10H30z', 'a-dome') +
        path('M44 20v27M60 12v35M76 20v27', 'a-line') +
        path('M54 62a5 5 0 1 1 10 0a5 5 0 1 1-10 0M52 84l4-14h8l4 14', 'a-line'),
    ) +
    ((state.motionUntil ?? 0) > 0 && state.energised
      ? indicator(90, 70, true)
      : indicator(90, 70, false)),
  socket: (part, { state }) => {
    const watts = DEVICE_WATTS[String(param(part, 'device'))] ?? 0;
    const face =
      circle(65, 55, 44, 'a-recess') +
      circle(65, 27, 5, 'a-pin') +
      circle(46, 58, 5, 'a-hole') +
      circle(84, 58, 5, 'a-hole');
    const plug =
      circle(65, 55, 38, 'a-plug') +
      path('M65 55V6', 'a-cord') +
      text(65, 66, `${watts} W`, 'a-plug-mark');
    return (
      rect(8, 104, 114, 35, 'a-back', 3) +
      rect(1, 1, 128, 110, 'a-body', 8) +
      face +
      (watts > 0 ? plug : '') +
      (param(part, 'fault') === 'none' ? '' : bolt(108, 92)) +
      (state.touched ? hand(20, 90) : '')
    );
  },
  lamp: (part, look) =>
    rect(6, 2, 118, 22, 'a-body', 3) +
    path('M65 24V56', 'a-cord') +
    bulb(65, 98, look) +
    path('M36 88L52 56H78L94 88Z', 'a-shade-metal') +
    text(65, 80, `${numberParam(part, 'watts')} W`, 'a-small'),
  chandelier: (_, { state, reading }) => {
    const level = reading?.level ?? 0;
    const one = level === 1 || level === 3;
    const two = level >= 2;
    const arm = (x: number, lit: boolean, mark: string) =>
      circle(x, 116, 13, lit ? 'a-bulb a-lit' : 'a-bulb') +
      (lit ? rays(x, 116, 18, 27, 5, 0.3) : '') +
      path(`M${x - 18} 104l8-22h20l8 22z`, 'a-shade-metal') +
      small(x, 100, mark);
    return (
      rect(6, 2, 168, 22, 'a-body', 3) +
      path('M90 24V62M45 84V72q0-10 10-10h70q10 0 10 10v12', 'a-cord') +
      arm(45, one, '1') +
      arm(135, two, '2') +
      (state.damaged ? cross(90, 116, 12) : '')
    );
  },
  heater: (part, { state, reading }) =>
    rect(20, 1, 110, 124, 'a-metal-body', 14) +
    path('M36 30H114M36 96H114', 'a-line') +
    path('M64 40q22 22 0 42M80 40q22 22 0 42', reading?.works ? 'a-heat a-heat-on' : 'a-heat') +
    indicator(44, 112, Boolean(reading?.works)) +
    text(84, 117, `${numberParam(part, 'watts')} W`, 'a-small') +
    rect(12, 124, 126, 25, 'a-back', 3) +
    (param(part, 'fault') === 'none' ? '' : bolt(112, 62)) +
    (state.touched ? hand(6, 60) : '') +
    (state.damaged ? cross(75, 62, 18) : ''),
  motor: (part, { reading }) => {
    const turning = Boolean(reading?.works);
    return (
      rect(8, 2, 174, 24, 'a-body', 3) +
      rect(30, 34, 116, 72, 'a-metal-body', 10) +
      path('M44 48H132M44 60H132M44 80H132M44 92H132', 'a-line') +
      rect(146, 62, 30, 14, 'a-metal') +
      rect(42, 106, 24, 12, 'a-metal') +
      rect(110, 106, 24, 12, 'a-metal') +
      rect(64, 63, 50, 15, 'a-raised', 2) +
      text(89, 75, `${numberParam(part, 'watts')} W`, 'a-small') +
      (turning ? path('M160 46a24 24 0 0 1 24 24l-6-5M184 70l5-6', 'a-ray') : '')
    );
  },
  motor6: (part, { state, reading }) => {
    const turning = Boolean(reading?.works);
    const links = param(part, 'links');
    const columns = [30, 80, 130];
    const plate = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, 'a-copper', 6);
    const stud = (x: number, y: number) =>
      circle(x, y, 7, 'a-metal') + path(`M${x - 4} ${y}h8`, 'a-line');
    return (
      columns.map((x) => path(`M${x} 0V40M${x} 150V108`, 'a-lead')).join('') +
      path('M200 150V100', 'a-lead') +
      rect(8, 14, 144, 122, 'a-metal-body', 8) +
      rect(16, 22, 128, 106, 'a-recess', 4) +
      (links === 'star' ? plate(20, 34, 120, 16) : '') +
      (links === 'delta' ? columns.map((x) => plate(x - 8, 34, 16, 82)).join('') : '') +
      columns.map((x) => stud(x, 42) + stud(x, 108)).join('') +
      circle(198, 56, 32, 'a-metal-body') +
      path(
        'M198 24v11M198 77v11M166 56h11M219 56h11M175 33l8 8M213 71l8 8M175 79l8-8M213 41l8-8',
        'a-line',
      ) +
      circle(198, 56, 9, 'a-metal') +
      rect(158, 98, 80, 34, 'a-raised', 2) +
      text(198, 112, `${numberParam(part, 'watts')} W`, 'a-small') +
      text(198, 126, `${param(part, 'plate')} V`, 'a-small') +
      (turning ? path('M172 24a42 42 0 0 1 58 6M230 30l-9 0M230 30l1-9', 'a-ray') : '') +
      (state.damaged ? cross(80, 75, 24) : '')
    );
  },
  relay: (_, { state }) =>
    module(
      180,
      indicator(24, 64, Boolean(state.energised)) +
        rect(44, 42, 34, 46, 'a-raised', 2) +
        path('M52 65h18M61 56v18', 'a-line') +
        path(
          state.energised
            ? 'M120 48v10L140 76M100 82V76M140 82V76'
            : 'M120 48v10L100 76M100 82V76M140 82V76',
          'a-line a-bold',
        ) +
        text(90, 111, '230 V~', 'a-print'),
    ),
  stairTimer: (part, { state }) =>
    module(
      120,
      indicator(22, 50, (state.runUntil ?? 0) > 0 && state.energised === true) +
        circle(64, 64, 22, 'a-button') +
        path('M64 48v16l11 7M64 40v3M88 64h-3M43 64h-3', 'a-line') +
        text(60, 111, `${numberParam(part, 'time')} s`, 'a-print'),
    ),
  stepRelay: (_, { state }) =>
    module(
      120,
      indicator(22, 50, state.on === true) +
        rect(44, 42, 44, 46, 'a-raised', 3) +
        rect(52, state.on ? 46 : 66, 28, 18, 'a-lever', 2) +
        text(102, 60, 'I', 'a-print') +
        text(102, 84, 'O', 'a-print') +
        text(60, 111, '230 V~', 'a-print'),
    ),
  contactor: (_, { state }) =>
    module(
      360,
      rect(120, 40, 120, 50, 'a-raised', 3) +
        rect(150, 50, 60, state.energised ? 14 : 24, 'a-lever', 2) +
        indicator(40, 64, Boolean(state.energised)) +
        text(278, 70, state.energised ? 'I' : 'O', 'a-print') +
        text(180, 111, '230 V~', 'a-print'),
    ),
  bellTransformer: (_, { state }) =>
    module(
      120,
      path(
        'M38 44q14 5 0 10q14 5 0 10q14 5 0 10q14 5 0 10M82 44q-14 5 0 10q-14 5 0 10q-14 5 0 10q-14 5 0 10',
        'a-line a-bold',
      ) +
        path('M56 42V88M64 42V88', 'a-line') +
        indicator(104, 48, Boolean(state.emf && Math.hypot(...state.emf) > 5)) +
        text(60, 111, '230/8 V', 'a-print'),
    ),
  bell: (_, { state, reading }) =>
    rect(6, 2, 98, 20, 'a-body', 3) +
    circle(55, 62, 34, 'a-metal-body') +
    circle(55, 62, 6, 'a-pin') +
    path('M55 96v8M49 104h12', 'a-line a-bold') +
    (reading?.works ? arcs(55, 62, 38, 1) + arcs(55, 62, 38, -1) : '') +
    (state.damaged ? cross(55, 62, 20) : ''),
  battery: (part) =>
    rect(18, 0, 24, 14, 'a-metal', 3) +
    rect(88, 0, 24, 14, 'a-metal', 3) +
    rect(1, 12, 128, 77, 'a-battery', 5) +
    rect(1, 12, 128, 24, 'a-battery-top', 5) +
    text(65, 70, `${String(numberParam(part, 'volts'))} V`, 'a-battery-mark'),
  resistor: (part) => {
    const bands = closestBands(numberParam(part, 'ohms'));
    return (
      path('M0 20H22M98 20H120', 'a-lead') +
      path(
        'M22 10q0-6 8-6 6 0 10 4h40q4-4 10-4 8 0 8 6v20q0 6-8 6-6 0-10-4H40q-4 4-10 4-8 0-8-6z',
        'a-resistor',
      ) +
      bands.map((band, i) => rect(30 + i * 15, 9, 7, 22, `band-${band}`)).join('')
    );
  },
  led: (part, { state, reading }) => {
    const lit = Boolean(reading?.works);
    return (
      path('M20 100V62M60 100V70H48V62', 'a-lead') +
      path(
        'M18 62V34a22 22 0 0 1 44 0v28z',
        `a-led led-${param(part, 'colour')}${lit ? ' a-led-lit' : ''}`,
      ) +
      rect(14, 56, 52, 8, 'a-body', 2) +
      (lit ? rays(40, 30, 28, 38, 9, Math.PI) : '') +
      (state.damaged ? cross(40, 38, 14) : '')
    );
  },
  button: (_, { state }) =>
    rect(1, 1, 98, 58, 'a-body', 5) +
    path('M20 59V70M80 59V70', 'a-lead') +
    act(
      'press',
      rect(20, 1, 60, 58, 'a-hit') +
        circle(50, 30, state.pressed ? 17 : 21, state.pressed ? 'a-button a-pressed' : 'a-button'),
    ),
  buzzer: (_, { state, reading }) =>
    path('M20 0V20M70 0V20', 'a-lead') +
    circle(45, 48, 36, 'a-buzzer') +
    circle(45, 48, 7, 'a-hole') +
    (reading?.works ? arcs(45, 48, 40, 1) + arcs(45, 48, 40, -1) : '') +
    (state.damaged ? cross(45, 48, 20) : ''),
};

function bars(kind: 'n' | 'pe'): string {
  return kind === 'pe'
    ? path(Array.from({ length: 12 }, (_, i) => `M${8 + i * 20} 34l12-28`).join(''), 'a-pe-stripe')
    : '';
}

function connector(count: number): string {
  const w = count * 40;
  return (
    rect(1, 1, w - 2, 48, 'a-clear', 5) +
    path(`M12 14H${w - 12}`, 'a-copper') +
    Array.from({ length: count }, (_, i) => rect(8 + i * 40, 22, 24, 24, 'a-clamp', 2)).join('')
  );
}

function bulb(x: number, y: number, { state, reading }: Look): string {
  const level = reading?.works ? reading.level : 0;
  const long = 8 + 12 * Math.min(1, level);
  return (
    circle(x, y - 4, 17, level > 0 ? 'a-bulb a-lit' : 'a-bulb') +
    (level > 0 ? rays(x, y - 4, 21, 21 + long, 7, 0) : '') +
    (state.damaged ? cross(x, y - 2, 11) : '')
  );
}

function hand(x: number, y: number): string {
  return path(`M${x} ${y + 22}v-14q0-5 5-5h12l-2-6q0-4 4-3l9 13v9q0 8-8 8h-12q-8 0-8-2z`, 'a-hand');
}

export function picture(part: Part, look: Look = { state: {} }): string {
  return PICTURES[part.type](part, look);
}

export const sizeOf = (type: Part['type']) => ({ w: CATALOG[type].w, h: CATALOG[type].h });
