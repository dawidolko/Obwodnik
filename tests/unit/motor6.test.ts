/*
 * The motor with six terminals: what star and delta give each winding, which
 * connections burn it or leave it humming, and the starter that changes over.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { autoColour } from '../../src/lib/edit.ts';
import { lessonById, runChecks, solvedCircuit, wires } from '../../src/lib/lessons.ts';
import { pack, unpack } from '../../src/lib/share.ts';
import { type Circuit, defaultParams, diagnose, simulate } from '../../src/lib/sim/index.ts';

const LINES = 'X1.L1 M1.U1 brown; X1.L2 M1.V1 black; X1.L3 M1.W1 grey; X1.PE M1.PE gy';
const motor = (params: Record<string, string | number>, text = LINES): Circuit => ({
  parts: [
    { id: 'X1', type: 'supply3', x: 0, y: 0, params: defaultParams('supply3') },
    { id: 'M1', type: 'motor6', x: 0, y: 300, params: { ...defaultParams('motor6'), ...params } },
  ],
  wires: wires(text, 2.5),
});
const look = (circuit: Circuit) => {
  const result = simulate(circuit);
  return {
    reading: result.solution.readings.M1!,
    damaged: result.state.parts.M1?.damaged === true,
    codes: diagnose(circuit, result).map((item) => item.code),
  };
};
const near = (value: number, wanted: number, part = 0.02) =>
  assert.ok(Math.abs(value - wanted) < wanted * part, `${value} is not about ${wanted}`);

test('a 400/690 V motor has full power in delta and a third of it in star', () => {
  const delta = look(motor({ links: 'delta' }));
  const star = look(motor({ links: 'star' }));
  assert.ok(delta.reading.works && star.reading.works);
  near(delta.reading.voltage, 398);
  near(star.reading.voltage, 230);
  near(delta.reading.power, 1500, 0.03);
  near(delta.reading.power / star.reading.power, 3);
  near(delta.reading.current / star.reading.current, 3);
  assert.deepEqual(delta.codes, []);
  assert.deepEqual(star.codes, ['motorStarred']);
});

test('a 230/400 V motor runs in star and burns out in delta', () => {
  const star = look(motor({ plate: '230/400', links: 'star' }));
  near(star.reading.power, 1500, 0.03);
  assert.deepEqual(star.codes, []);
  const delta = look(motor({ plate: '230/400', links: 'delta' }));
  assert.equal(delta.damaged, true);
  assert.equal(delta.reading.works, false);
  assert.deepEqual(delta.codes, ['motorBurnt']);
});

test('without links the motor stands still and the reason is named', () => {
  const { reading, codes } = look(motor({}));
  assert.equal(reading.works, false);
  assert.deepEqual(codes, ['motorOpen']);
});

test('a missing line is named', () => {
  const { reading, codes } = look(motor({ links: 'star' }, LINES.replace(/X1.L3[^;]+;/, '')));
  assert.equal(reading.works, false);
  assert.deepEqual(codes, ['motorPhases']);
});

test('one winding turned round makes the motor hum', () => {
  const reversed = 'X1.L1 M1.U2 brown; X1.L2 M1.V1 black; X1.L3 M1.W1 grey; X1.PE M1.PE gy';
  const star = `${reversed}; M1.U1 M1.V2 black; M1.V2 M1.W2 black`;
  const { reading, codes } = look(motor({}, star));
  assert.equal(reading.works, false);
  assert.ok(reading.current > 0.05);
  assert.deepEqual(codes, ['motorWindings']);
});

test('the links can be replaced by wires', () => {
  const delta = `${LINES}; M1.U1 M1.W2 brown; M1.V1 M1.U2 black; M1.W1 M1.V2 grey`;
  near(look(motor({}, delta)).reading.power, 1500, 0.03);
});

test('a link carries the plate and the links, and a wire gets the colour of its line', () => {
  const circuit = motor({ plate: '230/400', links: 'star' });
  const back = unpack(JSON.parse(JSON.stringify(pack(circuit))))!;
  assert.deepEqual(back.parts[1]!.params, circuit.parts[1]!.params);
  assert.equal(autoColour(circuit, 'X1.L2', 'M1.V1'), 'black');
  assert.equal(autoColour(circuit, 'M1.W1', 'M1.V2'), 'grey');
});

const passed = (id: string, change: (circuit: Circuit) => Circuit) => {
  const lesson = lessonById(id)!;
  const results = runChecks(lesson, change(solvedCircuit(lesson)));
  return Object.fromEntries(lesson.checks.map((item, i) => [item.id, results[i]]));
};

test('star or delta: the other way round one motor burns and one is weak', () => {
  const swapped = passed('starOrDelta', (circuit) => ({
    ...circuit,
    parts: circuit.parts.map((part) =>
      part.type === 'motor6'
        ? { ...part, params: { ...part.params, links: part.id === 'M1' ? 'star' : 'delta' } }
        : part,
    ),
  }));
  assert.equal(swapped.bothFull, false);
  assert.equal(swapped.clean, false);
});

test('starter: without the contacts 21-22 it runs, but the interlock check fails', () => {
  const bare = passed('starDeltaStart', (circuit) => ({
    ...circuit,
    wires: [
      ...circuit.wires.filter((wire) => !/K[23]\.2[12]/.test(`${wire.a} ${wire.b}`)),
      ...wires('S2.1 K2.A1 black 1.5; S2.2 K3.A1 black 1.5').map((wire, i) => ({
        ...wire,
        id: `x${i}`,
      })),
    ],
  }));
  assert.equal(bare.startsStar, true);
  assert.equal(bare.runsDelta, true);
  assert.equal(bare.neverBoth, false);
});
