/*
 * The virtual meter: every case of the tester tasks shows its fault at the
 * points its hint names, a sound circuit does not, and the meter itself keeps
 * to the way such tests work.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import en from '../../lang/en.json' with { type: 'json' };
import pl from '../../lang/pl.json' with { type: 'json' };
import { FIND_DRILLS } from '../../src/lib/drills/find.ts';
import { lessonById, solvedCircuit } from '../../src/lib/lessons.ts';
import { type Dial, type HiddenFault, measure, stateWith } from '../../src/lib/meter.ts';

test('the page says how many cases it has', () => {
  assert.equal(FIND_DRILLS.length, 12);
  assert.match(en.meterPage.cases, /^Twelve /);
  assert.match(pl.meterPage.cases, /^Dwanaście/);
});

const read = (
  lesson: string,
  on: string[],
  dial: Dial,
  a: string,
  b: string,
  fault: HiddenFault = {},
) => {
  const circuit = solvedCircuit(lessonById(lesson)!);
  return measure(circuit, stateWith(circuit, on), dial, a, b, fault);
};

/* Where each case shows itself. The last one is sound on purpose. */
const SIGNS: Record<string, [Dial, string, string] | null> = {
  'dead-lamp': ['volts', 'E1.L', 'E1.N'],
  'no-voltage-at-switch': ['volts', 'S1.L', 'X1.N'],
  'drilled-cable': ['volts', 'E1.L', 'E1.N'],
  'works-but-dangerous': ['continuity', 'X1.PE', 'E1.PE'],
  'half-of-the-sockets': ['volts', 'XS2.L', 'XS2.N'],
  'warm-socket': ['continuity', 'X1.N', 'XS1.N'],
  'stairs-half-working': ['continuity', 'S1.2', 'S2.2'],
  'both-circuits-dead': ['continuity', 'F1.no', 'N1.1'],
  'trips-when-damp': ['insulation', 'E1.L', 'E1.PE'],
  'weak-earth': ['loop', 'XS1.L', 'XS1.PE'],
  'slow-device': ['rcd', 'E1.L', 'E1.PE'],
  'handover-of-a-socket': null,
};

test('every case of the tester has a sign the meter can show', () => {
  assert.deepEqual(FIND_DRILLS.map((drill) => drill.id).sort(), Object.keys(SIGNS).sort());
  for (const { id, bench } of FIND_DRILLS) {
    const sign = SIGNS[id];
    const { lesson, on, fault, dials } = bench!;
    if (!sign) {
      assert.deepEqual(fault, {}, id);
      continue;
    }
    assert.ok(dials.includes(sign[0]), id);
    const [good, bad] = [read(lesson, on, ...sign), read(lesson, on, ...sign, fault)];
    assert.ok(
      (sign[0] === 'insulation' || !good.over) && !good.dead,
      `${id} is sound without its fault`,
    );
    assert.ok(
      bad.over !== good.over || Math.abs(bad.value - good.value) > Math.max(good.value * 0.2, 0.5),
      `${id}: ${good.value} and ${bad.value}`,
    );
  }
});

test('the loop goes through PE, so a poor contact there raises it', () => {
  const loop = (fault?: HiddenFault) =>
    read('smallBoard', [], 'loop', 'XS1.L', 'XS1.PE', fault).value;
  assert.ok(loop() < 1.9);
  assert.ok(loop({ ohms: { w15: 4 } }) > 1.9);
  assert.ok(read('smallBoard', [], 'loop', 'XS1.L', 'XS1.PE', { cut: ['w15'] }).over);
});

test('the bars join all their terminals for the meter as well', () => {
  assert.ok(read('smallBoard', [], 'continuity', 'PE1.1', 'XS1.PE').value < 1);
  assert.ok(read('smallBoard', ['S1'], 'volts', 'XS1.L', 'XS1.N').value > 207);
});

test('a residual-current device trips on current to PE only', () => {
  assert.equal(read('residual', [], 'rcd', 'E1.L', 'E1.PE').value, 28);
  assert.ok(read('residual', [], 'rcd', 'E1.L', 'E1.N').over);
  assert.ok(read('residual', [], 'rcd', 'E1.L', 'E1.PE', { cut: ['w6'] }).over);
});
