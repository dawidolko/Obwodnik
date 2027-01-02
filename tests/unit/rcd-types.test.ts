/*
 * Residual-current device types AC, A and B with alternating and smooth
 * direct-current leaks (above and up to 6 mA), combined leaks, the test
 * button, old drawings without the type parameter, sharing, four-pole devices,
 * the 2D drawing and the diagnosis finding.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { picture } from '../../src/lib/draw/picture.ts';
import { wires } from '../../src/lib/lessons.ts';
import { pack, unpack } from '../../src/lib/share.ts';
import {
  act,
  type Circuit,
  defaultParams,
  diagnose,
  MODEL,
  type Params,
  simulate,
} from '../../src/lib/sim/index.ts';

type RcdType = 'AC' | 'A' | 'B';
type Fault = 'none' | 'leak' | 'short' | 'leakDc' | 'leakDcSmall';

const single = (rcdParams: Params, fault1: Fault, fault2: Fault = 'none'): Circuit => ({
  parts: [
    { id: 'X1', type: 'supply1', x: 0, y: 0, params: defaultParams('supply1') },
    { id: 'F1', type: 'rcd2', x: 0, y: 120, params: rcdParams },
    { id: 'F2', type: 'mcb', x: 140, y: 120, params: { curve: 'B', rating: 16 } },
    { id: 'XS1', type: 'socket', x: 0, y: 300, params: { device: 'lamp', fault: fault1 } },
    { id: 'XS2', type: 'socket', x: 160, y: 300, params: { device: 'lamp', fault: fault2 } },
  ],
  wires: wires(
    [
      'X1.L F1.li brown',
      'X1.N F1.ni blue',
      'F1.lo F2.i1 brown',
      'F2.o1 XS1.L brown',
      'F2.o1 XS2.L brown',
      'F1.no XS1.N blue',
      'F1.no XS2.N blue',
      'X1.PE XS1.PE gy',
      'X1.PE XS2.PE gy',
    ].join('; '),
    2.5,
  ),
});

const codesOf = (circuit: Circuit, result = simulate(circuit)) =>
  diagnose(circuit, result).map((item) => item.code);

const TYPES: RcdType[] = ['AC', 'A', 'B'];

test('without a leak none of the types trips and no finding appears', () => {
  for (const type of TYPES) {
    const circuit = single({ type }, 'none');
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, undefined, type);
    assert.equal(result.solution.readings.XS1?.works, true, type);
    assert.deepEqual(codesOf(circuit, result), [], type);
  }
});

test('every type trips on an alternating leak and reports residualLeak', () => {
  for (const type of TYPES) {
    const circuit = single({ type }, 'leak');
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, 'residual', type);
    const codes = codesOf(circuit, result);
    assert.ok(codes.includes('residualLeak'), type);
    assert.ok(!codes.includes('rcdDcLeak'), type);
  }
});

test('a direct leak above 6 mA trips only type B and produces the finding on AC and A', () => {
  for (const type of ['AC', 'A'] as const) {
    const circuit = single({ type }, 'leakDc');
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, undefined, type);
    assert.equal(result.solution.readings.XS1?.works, true, type);
    const findings = diagnose(circuit, result);
    const finding = findings.find((item) => item.code === 'rcdDcLeak');
    assert.ok(finding, type);
    assert.equal(finding.severity, 'danger', type);
    assert.deepEqual(finding.parts, ['F1'], type);
    assert.equal(finding.values?.type, type);
    assert.ok(Number(finding.values?.milliamps) > 6, type);
  }

  const circuitB = single({ type: 'B' }, 'leakDc');
  const resultB = simulate(circuitB);
  assert.equal(resultB.state.parts.F1?.tripped, 'residual');
  assert.equal(resultB.solution.readings.XS1?.works, false);
  const codesB = codesOf(circuitB, resultB);
  assert.ok(codesB.includes('residualLeak'));
  assert.ok(!codesB.includes('rcdDcLeak'));
});

test('a small direct leak stays below 6 mA, trips no type and warns only on type AC', () => {
  assert.ok(MODEL.volts / MODEL.smallDcLeakOhms < MODEL.dcLimitAmps);
  assert.ok(MODEL.volts / MODEL.smallDcLeakOhms > MODEL.dcLimitAmps * 0.9);

  const circuitAc = single({ type: 'AC' }, 'leakDcSmall');
  const resultAc = simulate(circuitAc);
  assert.equal(resultAc.state.parts.F1?.tripped, undefined);
  const findingAc = diagnose(circuitAc, resultAc).find((item) => item.code === 'rcdDcLeak');
  assert.ok(findingAc);
  assert.equal(findingAc.values?.type, 'AC');
  assert.ok(Number(findingAc.values?.milliamps) > 0 && Number(findingAc.values?.milliamps) <= 6);

  for (const type of ['A', 'B'] as const) {
    const circuit = single({ type }, 'leakDcSmall');
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, undefined, type);
    assert.deepEqual(codesOf(circuit, result), [], type);
  }
});

test('an alternating leak with a large direct leak trips only type B', () => {
  for (const type of ['AC', 'A'] as const) {
    const circuit = single({ type }, 'leak', 'leakDc');
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, undefined, type);
    const codes = codesOf(circuit, result);
    assert.ok(codes.includes('rcdDcLeak'), type);
    assert.ok(!codes.includes('residualLeak'), type);
  }

  const circuitB = single({ type: 'B' }, 'leak', 'leakDc');
  const resultB = simulate(circuitB);
  assert.equal(resultB.state.parts.F1?.tripped, 'residual');
  const codesB = codesOf(circuitB, resultB);
  assert.ok(codesB.includes('residualLeak'));
  assert.ok(!codesB.includes('rcdDcLeak'));
});

test('an alternating leak with a small direct leak trips types A and B, not type AC', () => {
  const circuitAc = single({ type: 'AC' }, 'leak', 'leakDcSmall');
  const resultAc = simulate(circuitAc);
  assert.equal(resultAc.state.parts.F1?.tripped, undefined);
  const codesAc = codesOf(circuitAc, resultAc);
  assert.ok(codesAc.includes('rcdDcLeak'));
  assert.ok(!codesAc.includes('residualLeak'));

  for (const type of ['A', 'B'] as const) {
    const circuit = single({ type }, 'leak', 'leakDcSmall');
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, 'residual', type);
    const codes = codesOf(circuit, result);
    assert.ok(codes.includes('residualLeak'), type);
    assert.ok(!codes.includes('rcdDcLeak'), type);
  }
});

test('a direct leak is not added to an alternating residual current below 30 mA', () => {
  for (const type of ['A', 'B'] as const) {
    const circuit: Circuit = {
      parts: [
        { id: 'X1', type: 'supply1', x: 0, y: 0, params: defaultParams('supply1') },
        { id: 'F1', type: 'rcd2', x: 0, y: 120, params: { type } },
        { id: 'R1', type: 'resistor', x: 140, y: 120, params: { ohms: 2200 } },
        { id: 'R2', type: 'resistor', x: 140, y: 180, params: { ohms: 2200 } },
        { id: 'R3', type: 'resistor', x: 140, y: 240, params: { ohms: 2200 } },
        { id: 'R4', type: 'resistor', x: 140, y: 300, params: { ohms: 2200 } },
        {
          id: 'XS1',
          type: 'socket',
          x: 0,
          y: 300,
          params: { device: 'lamp', fault: 'leakDcSmall' },
        },
      ],
      wires: wires(
        [
          'X1.L F1.li brown',
          'X1.N F1.ni blue',
          'F1.lo XS1.L brown',
          'F1.no XS1.N blue',
          'X1.PE XS1.PE gy',
          'F1.lo R1.1 brown',
          'R1.2 R2.1 brown',
          'R2.2 R3.1 brown',
          'R3.2 R4.1 brown',
          'R4.2 X1.PE gy',
        ].join('; '),
        2.5,
      ),
    };
    const result = simulate(circuit);
    assert.equal(result.state.parts.F1?.tripped, undefined, type);
  }
});

test('the test button trips every type, also with a direct leak present', () => {
  for (const type of TYPES) {
    const circuit = single({ type }, 'leakDc');
    const start = simulate(circuit);
    const tested = act(circuit, start.state, { kind: 'test', part: 'F1' });
    assert.equal(tested.state.parts.F1?.tripped, 'residual', type);
  }
});

test('an old drawing without type behaves as type A and unpacks with default A', () => {
  const onLeak = simulate(single({}, 'leak'));
  assert.equal(onLeak.state.parts.F1?.tripped, 'residual');

  const onCombinedSmall = simulate(single({}, 'leak', 'leakDcSmall'));
  assert.equal(onCombinedSmall.state.parts.F1?.tripped, 'residual');

  const dcCircuit = single({}, 'leakDc');
  const onDc = simulate(dcCircuit);
  assert.equal(onDc.state.parts.F1?.tripped, undefined);
  const finding = diagnose(dcCircuit, onDc).find((item) => item.code === 'rcdDcLeak');
  assert.equal(finding?.values?.type, 'A');

  const unpackedOld = unpack({ v: 1, p: [['F1', 6, 0, 0]], w: [] });
  assert.deepEqual(unpackedOld?.parts[0]?.params, { type: 'A' });

  const packedA = pack(single({ type: 'A' }, 'none'));
  assert.equal(packedA.p[1]?.length, 4);

  const circuitB = single({ type: 'B' }, 'leakDc', 'leakDcSmall');
  assert.deepEqual(unpack(JSON.parse(JSON.stringify(pack(circuitB)))), circuitB);

  const bad = JSON.parse(JSON.stringify(pack(circuitB)));
  bad.p[1][4] = { type: 'Z' };
  assert.equal(unpack(bad), null);
});

test('four-pole rcd4 and heaters follow the same rules and the 2D picture prints the type', () => {
  const threePhase = (type: RcdType, fault: Fault): Circuit => ({
    parts: [
      { id: 'X1', type: 'supply3', x: 0, y: 0, params: defaultParams('supply3') },
      { id: 'F1', type: 'rcd4', x: 0, y: 120, params: { type } },
      { id: 'F2', type: 'mcb', x: 260, y: 120, params: { curve: 'B', rating: 16 } },
      { id: 'E1', type: 'heater', x: 0, y: 300, params: { watts: 2000, fault } },
    ],
    wires: wires(
      [
        'X1.L1 F1.i1 brown',
        'X1.L2 F1.i2 black',
        'X1.L3 F1.i3 grey',
        'X1.N F1.ni blue',
        'F1.o1 F2.i1 brown',
        'F2.o1 E1.L brown',
        'F1.no E1.N blue',
        'X1.PE E1.PE gy',
      ].join('; '),
      2.5,
    ),
  });

  assert.equal(simulate(threePhase('AC', 'leakDc')).state.parts.F1?.tripped, undefined);
  assert.equal(simulate(threePhase('A', 'leakDc')).state.parts.F1?.tripped, undefined);
  assert.equal(simulate(threePhase('B', 'leakDc')).state.parts.F1?.tripped, 'residual');

  for (const type of TYPES) {
    const rcd2 = { id: 'F1', type: 'rcd2' as const, x: 0, y: 0, params: { type } };
    const rcd4 = { id: 'F2', type: 'rcd4' as const, x: 0, y: 0, params: { type } };
    assert.ok(picture(rcd2).includes(`RCD ${type}`), `rcd2 ${type}`);
    assert.ok(picture(rcd4).includes(`RCD ${type}`), `rcd4 ${type}`);
  }
});

test('a direct leak on another circuit does not blind a type AC device', () => {
  const circuit: Circuit = {
    parts: [
      { id: 'X1', type: 'supply1', x: 0, y: 0, params: defaultParams('supply1') },
      { id: 'F1', type: 'rcd2', x: 0, y: 120, params: { type: 'AC' } },
      { id: 'F2', type: 'mcb', x: 140, y: 120, params: { curve: 'B', rating: 16 } },
      { id: 'XS1', type: 'socket', x: 0, y: 300, params: { device: 'lamp', fault: 'leak' } },
      { id: 'F3', type: 'mcb', x: 240, y: 120, params: { curve: 'B', rating: 16 } },
      { id: 'XS2', type: 'socket', x: 240, y: 300, params: { device: 'lamp', fault: 'leakDc' } },
    ],
    wires: wires(
      [
        'X1.L F1.li brown',
        'X1.N F1.ni blue',
        'F1.lo F2.i1 brown',
        'F2.o1 XS1.L brown',
        'F1.no XS1.N blue',
        'X1.PE XS1.PE gy',
        'X1.L F3.i1 brown',
        'F3.o1 XS2.L brown',
        'X1.N XS2.N blue',
        'X1.PE XS2.PE gy',
      ].join('; '),
      2.5,
    ),
  };
  const result = simulate(circuit);
  assert.equal(result.state.parts.F1?.tripped, 'residual');
});
