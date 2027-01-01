/*
 * The motor protection switch: normal running, overload above the setting
 * without breaker rules, instantaneous short-circuit tripping from 11 times
 * the setting, phase-loss tripping, resetting, sharing and diagnostics.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { autoColour } from '../../src/lib/edit.ts';
import { wires } from '../../src/lib/lessons.ts';
import { pack, unpack } from '../../src/lib/share.ts';
import {
  act,
  advance,
  type Circuit,
  defaultParams,
  diagnose,
  isWaiting,
  MODEL,
  simulate,
} from '../../src/lib/sim/index.ts';

const LINES =
  'X1.L1 Q1.i1 brown; X1.L2 Q1.i2 black; X1.L3 Q1.i3 grey; Q1.o1 M1.U brown; Q1.o2 M1.V black; Q1.o3 M1.W grey; X1.PE M1.PE gy';

const drive = (setting: number, watts: number, text = LINES, mm2 = 2.5): Circuit => ({
  parts: [
    { id: 'X1', type: 'supply3', x: 0, y: 0, params: defaultParams('supply3') },
    { id: 'Q1', type: 'motorSwitch', x: 0, y: 140, params: { setting } },
    { id: 'M1', type: 'motor', x: 0, y: 320, params: { watts } },
  ],
  wires: wires(text, mm2),
});

const singleLoad = (setting: number, ohms: number): Circuit => ({
  parts: [
    { id: 'X1', type: 'supply1', x: 0, y: 0, params: defaultParams('supply1') },
    { id: 'Q1', type: 'motorSwitch', x: 0, y: 140, params: { setting } },
    { id: 'R1', type: 'resistor', x: 0, y: 320, params: { ohms } },
  ],
  wires: wires(
    'X1.L Q1.i1 brown; Q1.o1 Q1.i2 brown; Q1.o2 Q1.i3 brown; Q1.o3 R1.1 brown; R1.2 X1.N blue',
    2.5,
  ),
});

const codesOf = (circuit: Circuit, result: ReturnType<typeof simulate>) =>
  diagnose(circuit, result).map((item) => item.code);

test('a 1500 W motor on setting 2.2 A keeps running after time advances', () => {
  const circuit = drive(2.2, 1500);
  const start = simulate(circuit);
  assert.equal(start.solution.readings.M1?.works, true);
  assert.equal(start.state.parts.Q1?.tripped, undefined);
  assert.equal(isWaiting(circuit, start), false);
  assert.deepEqual(codesOf(circuit, start), []);
  const later = advance(circuit, start.state, MODEL.overloadSeconds + 2);
  assert.equal(later.state.parts.Q1?.tripped, undefined);
  assert.equal(later.solution.readings.M1?.works, true);
  assert.deepEqual(codesOf(circuit, later), []);
});

test('a 3000 W motor on setting 2.2 A trips on overload only once the time is up', () => {
  const circuit = drive(2.2, 3000);
  const start = simulate(circuit);
  const amps = Math.round(start.solution.readings.Q1!.current * 10) / 10;
  assert.equal(start.state.parts.Q1?.tripped, undefined);
  assert.equal(isWaiting(circuit, start), true);
  const heating = diagnose(circuit, start).find((item) => item.code === 'motorOverload');
  assert.deepEqual(heating?.values, { amps, rating: 2.2 });
  assert.ok(!codesOf(circuit, start).includes('overload'));
  const before = advance(circuit, start.state, MODEL.overloadSeconds - 1);
  assert.equal(before.state.parts.Q1?.tripped, undefined);
  assert.ok((before.state.parts.Q1?.heat ?? 0) > 0);
  assert.equal(before.solution.readings.M1?.works, true);
  const after = advance(circuit, before.state, 1);
  assert.equal(after.state.parts.Q1?.tripped, 'overload');
  assert.equal(after.solution.readings.M1?.works, false);
  assert.equal(isWaiting(circuit, after), false);
  assert.ok(
    after.events.some(
      (event) => event.kind === 'trip' && event.part === 'Q1' && event.cause === 'overload',
    ),
  );
  const tripped = diagnose(circuit, after).find((item) => item.code === 'tripMotorOverload');
  assert.deepEqual(tripped?.values, { amps });
  assert.ok(!codesOf(circuit, after).includes('tripOverload'));
});

test('between 1.13 and 1.45 times the setting no circuit-breaker rule applies', () => {
  const circuit = drive(3.4, 3000);
  const start = simulate(circuit);
  const amps = start.solution.readings.Q1!.current;
  assert.ok(amps > 3.4 * MODEL.noTripFactor && amps < 3.4 * MODEL.tripFactor);
  const codes = codesOf(circuit, start);
  assert.ok(codes.includes('motorOverload'));
  assert.ok(!codes.includes('overload'));
  assert.ok(!codes.includes('overloadEdge'));
  assert.equal(isWaiting(circuit, start), true);
  const after = advance(circuit, start.state, MODEL.overloadSeconds);
  assert.equal(after.state.parts.Q1?.tripped, 'overload');
  assert.ok(codesOf(circuit, after).includes('tripMotorOverload'));
  assert.ok(!codesOf(circuit, after).includes('tripOverload'));
});

test('a short circuit trips at once with cause short and is named in diagnostics', () => {
  const circuit = drive(3.4, 1500, `${LINES}; Q1.o1 Q1.o2 brown`);
  const result = simulate(circuit);
  assert.equal(result.state.parts.Q1?.tripped, 'short');
  assert.equal(result.solution.readings.M1?.works, false);
  assert.ok(
    result.events.some(
      (event) => event.kind === 'trip' && event.part === 'Q1' && event.cause === 'short',
    ),
  );
  assert.ok(codesOf(circuit, result).includes('shortLL'));
});

test('just below 11 times the setting does not trip at once, above it does', () => {
  const below = singleLoad(1.1, 19);
  const held = simulate(below);
  const amps = held.solution.readings.Q1!.current;
  assert.ok(amps > 1.1 * 10 && amps < 1.1 * MODEL.motorInstantFactor);
  assert.equal(held.state.parts.Q1?.tripped, undefined);
  const tripped = advance(below, held.state, MODEL.overloadSeconds);
  assert.equal(tripped.state.parts.Q1?.tripped, 'overload');
  const finding = diagnose(below, tripped).find((item) => item.code === 'tripMotorOverload');
  assert.deepEqual(finding?.values, { amps: Math.round(amps * 10) / 10 });

  const above = singleLoad(1.1, 18);
  const instant = simulate(above);
  assert.equal(instant.state.parts.Q1?.tripped, 'short');
  assert.ok(codesOf(above, instant).includes('shortLN'));
});

test('losing one phase heats the switch, waits and trips with cause phaseLoss', () => {
  const missing = LINES.replace(/X1\.L3[^;]+;/, '');
  const circuit = drive(2.2, 1500, missing);
  const start = simulate(circuit);
  assert.equal(start.state.parts.Q1?.tripped, undefined);
  assert.equal(isWaiting(circuit, start), true);
  const before = advance(circuit, start.state, MODEL.overloadSeconds - 1);
  assert.equal(before.state.parts.Q1?.tripped, undefined);
  assert.ok((before.state.parts.Q1?.heat ?? 0) > 0);
  const after = advance(circuit, before.state, 1);
  assert.equal(after.state.parts.Q1?.tripped, 'phaseLoss');
  assert.equal(isWaiting(circuit, after), false);
  assert.ok(
    after.events.some(
      (event) => event.kind === 'trip' && event.part === 'Q1' && event.cause === 'phaseLoss',
    ),
  );
  assert.ok(codesOf(circuit, after).includes('tripPhaseLoss'));

  const idle = drive(2.2, 1500, 'X1.L1 Q1.i1 brown; X1.L2 Q1.i2 black; X1.L3 Q1.i3 grey');
  const still = simulate(idle);
  assert.equal(isWaiting(idle, still), false);
  const idleLater = advance(idle, still.state, MODEL.overloadSeconds);
  assert.equal(idleLater.state.parts.Q1?.tripped, undefined);
});

test('a tripped switch resets by toggle and restores the motor', () => {
  const overloaded = drive(2.2, 3000);
  const tripped = advance(overloaded, simulate(overloaded).state, MODEL.overloadSeconds);
  assert.equal(tripped.state.parts.Q1?.tripped, 'overload');

  const normal = drive(2.2, 1500);
  const reset = act(normal, tripped.state, { kind: 'toggle', part: 'Q1' });
  assert.equal(reset.state.parts.Q1?.tripped, undefined);
  assert.equal(reset.state.parts.Q1?.on, true);
  assert.equal(reset.solution.readings.M1?.works, true);

  const off = act(normal, reset.state, { kind: 'toggle', part: 'Q1' });
  assert.equal(off.state.parts.Q1?.on, false);
  assert.equal(off.solution.readings.M1?.works, false);
});

test('a link carries the setting, wires get phase colours and thin cables are caught', () => {
  const circuit = drive(2.2, 1500);
  const packed = pack(circuit);
  const back = unpack(JSON.parse(JSON.stringify(packed)))!;
  assert.ok(back);
  assert.deepEqual(back.parts[1]!.params, { setting: 2.2 });
  assert.equal(autoColour(circuit, 'X1.L1', 'Q1.i1'), 'brown');
  assert.equal(autoColour(circuit, 'X1.L2', 'Q1.i2'), 'black');
  assert.equal(autoColour(circuit, 'X1.L3', 'Q1.i3'), 'grey');

  const bad = JSON.parse(JSON.stringify(packed));
  bad.p[1][4] = { setting: 99 };
  assert.equal(unpack(bad), null);

  const thin = drive(18, 1500, LINES, 1.5);
  const found = diagnose(thin, simulate(thin)).find((item) => item.code === 'cableTooThin');
  assert.ok(found);
  assert.equal(found.values?.rating, '18 A');
});

test('a circuit breaker still reports tripOverload with amps rounded to whole amperes', () => {
  const circuit: Circuit = {
    parts: [
      { id: 'X1', type: 'supply1', x: 0, y: 0, params: defaultParams('supply1') },
      { id: 'F1', type: 'mcb', x: 0, y: 140, params: { curve: 'B', rating: 6 } },
      { id: 'XS1', type: 'socket', x: 0, y: 320, params: { device: 'kettle', fault: 'none' } },
    ],
    wires: wires('X1.L F1.i1 brown; F1.o1 XS1.L brown; X1.N XS1.N blue; X1.PE XS1.PE gy', 2.5),
  };
  const start = simulate(circuit);
  assert.ok(codesOf(circuit, start).includes('overload'));
  const after = advance(circuit, start.state, MODEL.overloadSeconds);
  const tripped = diagnose(circuit, after).find((item) => item.code === 'tripOverload');
  assert.ok(tripped);
  assert.equal(tripped.values?.amps, Math.round(start.solution.readings.F1!.current));
});
