/*
 * The question bank and its calendar: ids are unique, every question has a
 * subject and explained answers, and the gaps between repeats grow.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUESTIONS, SUBJECTS } from '../../src/lib/content/questions.ts';
import { answered, cardsFrom, counts, dayOf, GAPS, session } from '../../src/lib/repeat.ts';
import { parseBackup } from '../../src/lib/storage.ts';

test('every question has an id of its own, a subject and explained answers', () => {
  assert.equal(new Set(QUESTIONS.map(({ id }) => id)).size, QUESTIONS.length);
  for (const { id, subject, ask } of QUESTIONS) {
    assert.ok(SUBJECTS.includes(subject), id);
    assert.ok(ask.options.length >= 2, id);
    for (const { text, say } of ask.options) assert.ok(text[0] && text[1] && say[0] && say[1], id);
  }
  for (const subject of SUBJECTS)
    assert.ok(QUESTIONS.filter((item) => item.subject === subject).length >= 5, subject);
});

test('good answers push a question further away, a bad one brings it back today', () => {
  let card = answered(undefined, true, 100);
  assert.deepEqual(card, [1, 101]);
  for (const gap of GAPS.slice(2)) {
    card = answered(card, true, 200);
    assert.equal(card[1], 200 + gap);
  }
  assert.deepEqual(answered(card, true, 300), [5, 360]);
  assert.deepEqual(answered(card, false, 300), [0, 300]);
});

test('a session asks the oldest due questions first and then new ones', () => {
  const cards = { a: [2, 9], b: [1, 5], c: [1, 20] } as const;
  assert.deepEqual(session(['a', 'b', 'c', 'd', 'e'], cards, 10, 3), ['b', 'a', 'd']);
  assert.deepEqual(counts(['a', 'b', 'c', 'd'], cards, 10), { all: 4, due: 2, fresh: 1, known: 0 });
});

test('a day is counted on the clock of the visitor', () => {
  const evening = new Date(2026, 11, 30, 23, 30);
  const morning = new Date(2026, 11, 31, 0, 30);
  assert.equal(dayOf(morning) - dayOf(evening), 1);
});

test('broken cards and foreign files are refused', () => {
  assert.deepEqual(cardsFrom({ a: [9, 1], b: 'x', c: [1, 2] }), { c: [1, 2] });
  assert.equal(parseBackup('{"app":"other","data":{}}'), null);
  assert.equal(parseBackup('nonsense'), null);
  const file = parseBackup(
    '{"app":"obwodnik","day":"2026-12-30","data":{"obwodnik:done":"[]","evil":"1","obwodnik:x":2}}',
  );
  assert.deepEqual(file!.data, { 'obwodnik:done': '[]' });
});
