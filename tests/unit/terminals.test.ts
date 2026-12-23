/*
 * Every terminal of the catalogue has a name and a wire in both languages, and
 * nothing is described that the catalogue does not have.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TERMINALS } from '../../src/lib/content/terminals.ts';
import { PART_TYPES, specOf } from '../../src/lib/sim/index.ts';
import type { Params } from '../../src/lib/sim/types.ts';

test('terminals have words in both languages', () => {
  for (const type of PART_TYPES) {
    /* The connector is described in its largest size. */
    const params: Params = type === 'joint' ? { ways: 8 } : {};
    const ids = specOf({ type, params })
      .terminals.map((terminal) => terminal.id)
      .sort();
    assert.deepEqual(Object.keys(TERMINALS[type]).sort(), ids, type);
    for (const id of ids)
      for (const lang of ['pl', 'en'] as const)
        for (const text of TERMINALS[type][id]![lang])
          assert.ok(text.length > 1 && !text.endsWith('.'), `${type} ${id} ${lang}`);
  }
});
