/*
 * The safety page, the shelf of documents, the cheat sheets and the search:
 * both languages, addresses of their own, files that exist, and answers a
 * visitor would expect for the words people type.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { CAPACITY_TABLE, currentOf, dropOf } from '../../src/lib/calc.ts';
import { SHEETS } from '../../src/lib/content/cheat-sheets.ts';
import { DOCS, READ_WITH_US, SHELVES, STANDARDS } from '../../src/lib/content/documents.ts';
import { SHOTS } from '../../src/lib/content/photos.ts';
import { FIRE, FIVE, HAZARDS, SCALE, SHOCK, SIGNS } from '../../src/lib/content/safety.ts';
import { type Entry, plain, prepare, search } from '../../src/lib/search.ts';

const unique = (values: string[]) => assert.equal(new Set(values).size, values.length);

test('the texts of the new pages have both languages and no em dash', () => {
  const all = [FIVE, SHOCK, FIRE, SIGNS, SCALE, HAZARDS, DOCS, STANDARDS, READ_WITH_US, SHEETS];
  assert.ok(!JSON.stringify(all).includes('—'));
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      if (value.length === 2 && value.every((item) => typeof item === 'string'))
        assert.ok(value[0] && value[1]);
      else value.forEach(walk);
    } else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(all);
});

test('signs, hazards and documents point at files and addresses of their own', () => {
  for (const { id } of SIGNS)
    assert.ok(existsSync(new URL(`../../public/signs/${id.toLowerCase()}.svg`, import.meta.url)));
  unique(HAZARDS.map(({ id }) => id));
  for (const { photo } of HAZARDS) assert.ok(photo in SHOTS, photo);
  unique(DOCS.map(({ id }) => id));
  unique(DOCS.map(({ url }) => url));
  for (const doc of DOCS) {
    assert.match(doc.url, /^https:\/\//, doc.id);
    assert.ok(doc.look.length > 0, doc.id);
    if (doc.photo) assert.ok(doc.photo in SHOTS, doc.id);
  }
  for (const shelf of SHELVES)
    assert.ok(
      DOCS.some((doc) => doc.shelf === shelf),
      shelf,
    );
});

test('every row of a cheat sheet has a cell for each column', () => {
  unique(SHEETS.map(({ id }) => id));
  for (const sheet of SHEETS)
    for (const row of sheet.rows) assert.equal(row.length, sheet.head.length, sheet.id);
  const capacity = SHEETS.find(({ id }) => id === 'capacity')!;
  assert.equal(capacity.rows.length, CAPACITY_TABLE.wall.length);
  assert.deepEqual(capacity.rows[1]![2], ['23 A', '23 A']);
});

test('the examples beside the formulas are what the calculators say', () => {
  const examples = JSON.stringify(SHEETS.find(({ id }) => id === 'formulas'));
  assert.ok(examples.includes(`= ${currentOf(2200, 1, 1).toFixed(1)} A`));
  assert.ok(examples.includes(`: ${currentOf(11000, 3, 1).toFixed(1)} A`));
  assert.ok(examples.includes(`: ${dropOf(2200, 20, 2.5, 1).toFixed(1)} %`));
});

const entry = (n: string, x = '', k: Entry['k'] = 'chapter'): Entry => ({ n, x, k, u: `/${n}/` });
const list = prepare([
  entry('Gniazda i łączniki', 'Jak podłączyć gniazdo.'),
  entry('Wyłącznik różnicowoprądowy', 'Różnicówka wyłącza przy upływie.'),
  entry('Łazienka', 'Strefy i gniazda.'),
  entry('Rozdzielnica', 'Kolejność aparatów, przewód 2,5 mm².'),
]);
const names = (question: string) => search(list, question).map(({ n }) => n);

test('the search ignores accents and endings and puts titles first', () => {
  assert.equal(plain('Żółto-ŁĄKA'), 'zolto-laka');
  assert.deepEqual(names('gniazdko'), ['Gniazda i łączniki', 'Łazienka']);
  assert.deepEqual(names('lazience'), ['Łazienka']);
  assert.deepEqual(names('roznicowka'), ['Wyłącznik różnicowoprądowy']);
  assert.deepEqual(names('2,5 mm'), ['Rozdzielnica']);
});

test('every word of a question has to be found, and an empty one finds nothing', () => {
  assert.deepEqual(names('gniazda strefy'), ['Łazienka']);
  assert.deepEqual(names('gniazda pralka'), []);
  assert.deepEqual(names('  '), []);
});
