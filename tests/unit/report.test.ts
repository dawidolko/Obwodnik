/*
 * The stations of the measurement page: a sound one passes every row, a
 * hidden fault fails exactly the rows it names, and a reading only fits the
 * row it was taken for.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PASSES, readRow, rowOf, STATIONS } from '../../src/lib/report.ts';

for (const station of STATIONS)
  station.cases.forEach((hidden, i) =>
    test(`${station.id}: case ${i} fails the rows it names and no other`, () => {
      const failed = station.rows
        .filter((row) => !PASSES[row.limit](readRow(station, row, hidden.fault)))
        .map((row) => row.id);
      assert.deepEqual(failed.toSorted(), hidden.rows.toSorted());
    }),
  );

test('a reading fits its row with the leads either way round, and no other row', () => {
  const station = STATIONS[0]!;
  assert.equal(rowOf(station, 'continuity', 'E1.PE', 'X1.PE')?.id, 'pe');
  assert.equal(rowOf(station, 'continuity', 'E1.N', 'X1.PE'), undefined);
  assert.equal(rowOf(station, 'volts', 'E1.PE', 'X1.PE'), undefined);
});
