/*
 * The practice sheets: a sound circuit with an honest card gets every point,
 * an empty board gets nothing for the wiring, and the card is judged by what
 * was really built.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { POINTS, score, sheetLesson, SHEETS } from '../../src/lib/exam.ts';
import { solvedCircuit, startCircuit } from '../../src/lib/lessons.ts';

const calm = { late: false, shorts: 0 };
const all = (sheet: (typeof SHEETS)[number], answer: boolean) =>
  Object.fromEntries(sheet.card.map((row) => [row.id, answer]));

test('the points of the results add up to a hundred', () => {
  assert.equal(
    Object.values(POINTS).reduce((sum, value) => sum + value, 0),
    100,
  );
});

for (const sheet of SHEETS) {
  const solved = solvedCircuit(sheetLesson(sheet));
  test(`${sheet.id}: the solution with an honest card gets 100 points`, () => {
    const result = score(sheet, solved, all(sheet, true), calm);
    assert.deepEqual(
      result.wrong.map((item) => item.row.id),
      [],
    );
    assert.equal(result.total, 100);
  });
  test(`${sheet.id}: being late and causing a short cost the course of work`, () => {
    const result = score(sheet, solved, all(sheet, true), { late: true, shorts: 1 });
    assert.equal(result.total, 100 - POINTS.course);
  });
  test(`${sheet.id}: an empty board gets points for an honest card only`, () => {
    const empty = startCircuit(sheetLesson(sheet));
    const result = score(sheet, empty, all(sheet, false), calm);
    assert.equal(result.total, POINTS.paper);
    assert.equal(score(sheet, empty, all(sheet, true), calm).total, 0);
  });
  test(`${sheet.id}: without PE at one load the card has to say so`, () => {
    const load = sheet.card.find((row) => row.id.startsWith('pe'))!.id.slice(2);
    const cut = {
      ...solved,
      wires: solved.wires.filter((wire) => ![wire.a, wire.b].includes(`${load}.PE`)),
    };
    const result = score(sheet, cut, all(sheet, true), calm);
    const wrong = result.wrong.map((item) => item.row.id);
    assert.ok(wrong.includes(`pe${load}`) && wrong.includes('fit'), wrong.join());
    assert.ok(result.failed.some((item) => item.id === 'earthed'));
  });
}
