/* Lines do not break between a number and its unit or after a one-letter word. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { tie, tieAll } from '../../src/lib/tie.ts';

test('a number keeps its unit and a one-letter word its neighbour', () => {
  assert.equal(tie('2,5 mm² i 16 A'), '2,5\u00a0mm² i\u00a016\u00a0A');
  assert.equal(tie('3 lampy, 5 minut'), '3 lampy, 5 minut');
  assert.equal(tie('do 1 Ω w obwodzie'), 'do 1\u00a0Ω w\u00a0obwodzie');
});

test('lists and objects keep their shape', () => {
  assert.deepEqual(tieAll({ a: ['10 A'], b: 2 }), { a: ['10\u00a0A'], b: 2 });
});
