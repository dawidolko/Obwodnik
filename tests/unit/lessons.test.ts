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
