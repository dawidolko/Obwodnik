/*
 * Every task must be solvable by its own stored solution and must not count
 * as solved before the visitor has done anything. Typical wrong wirings must
 * fail the right check and be explained by the right finding.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  LESSONS,
  lessonById,
  runChecks,
  solvedCircuit,
  startCircuit,
  wires,
} from '../../src/lib/lessons.ts';
import { act, diagnose, simulate } from '../../src/lib/sim/index.ts';

for (const lesson of LESSONS) {
  test(`${lesson.id}: the stored solution passes every check`, () => {
    const circuit = solvedCircuit(lesson);
    const failed = lesson.checks.filter((_, i) => !runChecks(lesson, circuit)[i]).map((c) => c.id);
    const found = diagnose(circuit, simulate(circuit)).map((d) => `${d.code}(${d.parts})`);
    assert.deepEqual(failed, [], found.join(' '));
  });
  test(`${lesson.id}: the starting circuit is not already solved`, () => {
    assert.ok(runChecks(lesson, startCircuit(lesson)).some((ok) => !ok));
  });
  test(`${lesson.id}: an empty board passes no check`, () => {
    const empty = { ...startCircuit(lesson), wires: [] };
    assert.ok(runChecks(lesson, empty).every((ok) => !ok));
  });
}

const attempt = (id: string, text: string) => {
  const lesson = lessonById(id)!;
  const circuit = { ...startCircuit(lesson), wires: wires(text) };
  const passed = Object.fromEntries(
    lesson.checks.map((item, i) => [item.id, runChecks(lesson, circuit)[i]]),
  );
  const codes = diagnose(circuit, simulate(circuit)).map((item) => item.code);
  return { circuit, passed, codes };
};

test('two-way: common terminal used as a traveller is explained', () => {
  const { passed, codes } = attempt(
    'twoWay',
    'X1.L F1.i1 brown; F1.o1 S1.1 brown; S1.P S2.1 black; S1.2 S2.2 grey; S2.P E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
  );
  assert.equal(passed.everyFlip, false);
  assert.ok(codes.includes('twoWayCommon'));
});

test('two-way: swapped travellers still work, so they pass', () => {
  const { passed } = attempt(
    'twoWay',
    'X1.L F1.i1 brown; F1.o1 S1.P brown; S1.1 S2.2 black; S1.2 S2.1 grey; S2.P E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
  );
  assert.ok(Object.values(passed).every(Boolean));
});

test('switched neutral lights the lamp but fails and is explained', () => {
  const lesson = lessonById('neutral')!;
  const circuit = startCircuit(lesson);
  const off = simulate(circuit);
  assert.ok(diagnose(circuit, off).some((item) => item.code === 'neutralSwitched'));
  assert.equal(
    act(circuit, off.state, { kind: 'toggle', part: 'S1' }).solution.readings.E1?.works,
    true,
  );
});

test('two kettles on one B16 breaker are above its rating but may not trip it', () => {
  const circuit = startCircuit(lessonById('overload')!);
  const codes = diagnose(circuit, simulate(circuit)).map((item) => item.code);
  assert.ok(codes.includes('overloadEdge'));
});

test('bell wired straight to the mains is damaged and explained', () => {
  const lesson = lessonById('bell')!;
  const circuit = {
    ...startCircuit(lesson),
    wires: wires('X1.L F1.i1 brown; F1.o1 S1.1 brown; S1.2 P1.1 black; X1.N P1.2 blue'),
  };
  const rung = act(circuit, simulate(circuit).state, { kind: 'press', part: 'S1', down: true });
  assert.equal(rung.state.parts.P1?.damaged, true);
  assert.ok(diagnose(circuit, rung).some((item) => item.code === 'lowVoltageOnMains'));
});

test('neutral taken from before the residual device makes it trip', () => {
  const { codes, passed } = attempt(
    'residual',
    'X1.L F1.li brown 2.5; X1.N F1.ni blue 2.5; F1.lo F2.i1 brown 2.5; F2.o1 E1.L brown 2.5; X1.N E1.N blue 2.5; X1.PE E1.PE gy 2.5',
  );
  assert.ok(codes.includes('residualBypass'));
  assert.equal(passed.heats, false);
});

test('one breaker for both circuits does not pass as two', () => {
  const { passed } = attempt(
    'smallBoard',
    'X1.L Q1.li brown 6; X1.N Q1.ni blue 6; Q1.lo F1.li brown 6; Q1.no F1.ni blue 6; F1.lo F3.i1 brown 4; F1.no N1.1 blue 4; X1.PE PE1.1 gy 6; F3.o1 S1.L brown 1.5; S1.1 E1.L black 1.5; N1.2 E1.N blue 1.5; PE1.2 E1.PE gy 1.5; F3.o1 XS1.L brown 2.5; N1.3 XS1.N blue 2.5; PE1.3 XS1.PE gy 2.5',
  );
  assert.equal(passed.ownBreakers, false);
});

test('a surge device behind the residual-current device, or on a thin wire, fails', () => {
  const rest =
    'X1.L Q1.li brown 6; X1.N Q1.ni blue 6; X1.PE PE1.1 gy 6; Q1.lo F1.li brown 6; Q1.no F1.ni blue 6; F1.lo F2.i1 brown; F2.o1 XS1.L brown; F1.no XS1.N blue; PE1.3 XS1.PE gy;';
  const behind = attempt(
    'spdBoard',
    `${rest} F1.lo F9.L brown 6; F1.no F9.N blue 6; F9.PE PE1.2 gy 6`,
  );
  assert.equal(behind.passed.spdBeforeRcd, false);
  const thin = attempt(
    'spdBoard',
    `${rest} Q1.lo F9.L brown 6; Q1.no F9.N blue 6; F9.PE PE1.2 gy 2.5`,
  );
  assert.equal(thin.passed.spdEarth, false);
  const early = attempt(
    'spdBoard',
    `${rest} X1.L F9.L brown 6; X1.N F9.N blue 6; F9.PE PE1.2 gy 6`,
  );
  assert.equal(early.passed.spdBehindSwitch, false);
});

test('three buttons that feed the lamp directly do not hold it', () => {
  const { passed } = attempt(
    'impulse',
    'X1.L F1.i1 brown; F1.o1 S1.1 brown; S1.1 S2.1 brown; S2.1 S3.1 brown; S3.2 S2.2 black; S2.2 S1.2 black; S1.2 E1.L black; X1.N E1.N blue; X1.PE E1.PE gy',
  );
  assert.equal(passed.eachPress, false);
});

test('start buttons in series and stops in parallel fail', () => {
  const power =
    'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.2 M1.U brown; K1.4 M1.V black; K1.6 M1.W grey; X1.PE M1.PE gy; F1.i1 F2.i1 brown; X1.N K1.A2 blue; K1.14 K1.A1 black;';
  const { passed } = attempt(
    'twoPlaces',
    `${power} F2.o1 S3.L brown; F2.o1 S4.L brown; S3.1 S1.1 brown; S4.1 S1.1 brown; S1.2 S2.1 black; S2.2 K1.A1 black; S1.1 K1.13 brown`,
  );
  assert.equal(passed.eitherStarts, false);
  assert.equal(passed.eitherStops, false);
});

test('a reverser without the interlock shorts two lines and fails', () => {
  const { passed } = attempt(
    'reverse',
    'X1.L1 F1.i1 brown; X1.L2 F1.i2 black; X1.L3 F1.i3 grey; F1.o1 K1.1 brown; F1.o2 K1.3 black; F1.o3 K1.5 grey; K1.1 K2.5 brown; K1.3 K2.3 black; K1.5 K2.1 grey; K1.2 M1.U brown; K1.4 M1.V black; K1.6 M1.W grey; K2.2 K1.2 brown; K2.4 K1.4 black; K2.6 K1.6 grey; X1.PE M1.PE gy; F1.i1 F2.i1 brown; F2.o1 S0.L brown; S0.1 S1.1 brown; S1.1 S2.1 brown; S0.1 K1.13 brown; K1.13 K2.13 brown; S1.2 K1.A1 black; K1.14 K1.A1 black; S2.2 K2.A1 black; K2.14 K2.A1 black; X1.N K1.A2 blue; K1.A2 K2.A2 blue',
  );
  assert.equal(passed.bothWays, true);
  assert.equal(passed.interlock, false);
});

test('a reverser with the same order of lines on both contactors does not reverse', () => {
  const lesson = lessonById('reverse')!;
  const circuit = solvedCircuit(lesson);
  const straight = {
    ...circuit,
    wires: circuit.wires.map((wire) =>
      wire.b === 'K2.5'
        ? { ...wire, b: 'K2.1' }
        : wire.b === 'K2.1'
          ? { ...wire, b: 'K2.5' }
          : wire,
    ),
  };
  assert.equal(runChecks(lesson, straight)[0], false);
});

test('the exam sheets catch a shared breaker, a timer fed by its button and a lamp on the control breaker', () => {
  const stairs = attempt(
    'examStairs',
    'X1.L F1.li brown 4; X1.N F1.ni blue 4; X1.PE PE1.1 gy 4; F1.lo F3.i1 brown 4; F1.no N1.1 blue 4; F3.o1 S1.P brown; S1.1 S2.1 black; S1.2 S2.2 grey; S2.P E1.L black; N1.2 E1.N blue; PE1.2 E1.PE gy; F3.o1 XS1.L brown 2.5; N1.3 XS1.N blue 2.5; PE1.3 XS1.PE gy 2.5',
  );
  assert.equal(stairs.passed.ownBreakers, false);
  const timer = lessonById('examTimer')!;
  const fed = solvedCircuit(timer);
  const wrongTimer = {
    ...fed,
    wires: fed.wires.map((wire) => (wire.b === 'K1.L' ? { ...wire, a: 'S1.2' } : wire)),
  };
  assert.ok(runChecks(timer, wrongTimer).some((ok) => !ok));
  const motor = lessonById('examMotor')!;
  const good = solvedCircuit(motor);
  const shared = {
    ...good,
    wires: good.wires.map((wire) => (wire.a === 'F3.o1' ? { ...wire, a: 'F2.o1' } : wire)),
  };
  assert.equal(
    runChecks(motor, shared)[motor.checks.findIndex((x) => x.id === 'signalOwn')],
    false,
  );
});
