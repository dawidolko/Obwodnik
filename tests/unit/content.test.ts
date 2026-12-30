/*
 * The two languages stay in step: the same keys and placeholders, the same
 * blocks with the same ids and sources in every chapter, and no reference to
 * a source, lesson or drawing that does not exist. Every source is used.
 * BY_TOOLS: Sources behind the calculators and the drawings rather than a sentence.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ARTICLES_EN } from '../../src/lib/content/articles.en.ts';
import { ARTICLES_PL } from '../../src/lib/content/articles.pl.ts';
import { GUIDES_EN } from '../../src/lib/content/guides.en.ts';
import { GUIDES_PL } from '../../src/lib/content/guides.pl.ts';
import { SHEETS } from '../../src/lib/content/cheat-sheets.ts';
import { MODULES } from '../../src/lib/content/course/index.ts';
import { DOCS } from '../../src/lib/content/documents.ts';
import { SAFETY_SOURCES } from '../../src/lib/content/safety.ts';
import { TERMS } from '../../src/lib/content/glossary.ts';
import { ABOUT, ACCESSIBILITY } from '../../src/lib/content/pages.ts';
import { PART_GUIDES } from '../../src/lib/content/parts.ts';
import { SOURCES } from '../../src/lib/content/sources.ts';
import type { Article } from '../../src/lib/content/types.ts';
import { figure, FIGURE_IDS } from '../../src/lib/draw/figures.ts';
import { lessonById, LESSONS } from '../../src/lib/lessons.ts';
import { RULES } from '../../src/lib/project/rules.ts';
import { PART_TYPES } from '../../src/lib/sim/index.ts';

type Json = string | Json[] | { [key: string]: Json };
const load = (name: string): Json =>
  JSON.parse(readFileSync(new URL(`../../lang/${name}.json`, import.meta.url), 'utf8'));

function flat(value: Json, path = ''): Map<string, string> {
  if (typeof value === 'string') return new Map([[path, value]]);
  return new Map(
    Object.entries(value).flatMap(([key, item]) => [...flat(item as Json, `${path}/${key}`)]),
  );
}
const holes = (text: string) => [...text.matchAll(/\{\w+\}/g)].map((match) => match[0]).sort();

for (const [pl, en] of [
  ['pl', 'en'],
  ['lessons.pl', 'lessons.en'],
])
  test(`${pl}.json and ${en}.json have the same keys and placeholders`, () => {
    const [a, b] = [flat(load(pl!)), flat(load(en!))];
    assert.deepEqual([...a.keys()], [...b.keys()]);
    for (const [key, text] of a) {
      assert.ok(text.trim() && b.get(key)!.trim(), `${key} is empty`);
      assert.deepEqual(holes(text), holes(b.get(key)!), key);
      assert.ok(!text.includes('—') && !b.get(key)!.includes('—'), `${key} has an em dash`);
    }
  });

const shape = (article: Article) =>
  article.blocks.map((block) => {
    const kind = Object.keys(block)[0]!;
    const cites = [
      ...new Set([...JSON.stringify(block).matchAll(/\[\^(\w+)\]/g)].map((m) => m[1])),
    ];
    const size =
      'list' in block
        ? block.list.length
        : 'steps' in block
          ? block.steps.length
          : 'table' in block
            ? block.table.rows.length
            : 0;
    const id = 'h' in block ? block.id : 'figure' in block ? block.figure : '';
    return `${kind} ${id} ${size} ${cites.sort().join()}`;
  });

const pairs: [string, Article, Article][] = [
  ...Object.keys(ARTICLES_PL).map((id): [string, Article, Article] => [
    id,
    ARTICLES_PL[id as keyof typeof ARTICLES_PL],
    ARTICLES_EN[id as keyof typeof ARTICLES_EN],
  ]),
  ...Object.keys(GUIDES_PL).map((id): [string, Article, Article] => [
    id,
    GUIDES_PL[id as keyof typeof GUIDES_PL],
    GUIDES_EN[id as keyof typeof GUIDES_EN],
  ]),
  ['about', ABOUT.pl, ABOUT.en],
  ['accessibility', ACCESSIBILITY.pl, ACCESSIBILITY.en],
];
for (const [id, pl, en] of pairs)
  test(`${id}: both languages have the same blocks, ids and sources`, () => {
    assert.deepEqual(shape(pl), shape(en));
    for (const article of [pl, en]) {
      const text = JSON.stringify(article);
      assert.ok(!text.includes('—'), 'an em dash');
      for (const [, source] of text.matchAll(/\[\^(\w+)\]/g))
        assert.ok(source! in SOURCES, `unknown source ${source}`);
      for (const block of article.blocks) {
        if ('lesson' in block) assert.ok(lessonById(block.lesson), block.lesson);
        if ('scene' in block) assert.ok(lessonById(block.scene), block.scene);
        if ('table' in block)
          for (const row of block.table.rows)
            assert.equal(row.length, block.table.head.length, block.table.caption);
      }
    }
  });

const BY_TOOLS = new Set(['resistors', 'eurostat']);
const byParts = new Set<string>([
  ...Object.values(PART_GUIDES.pl).flatMap((guide) => [...(guide.sources ?? [])] as string[]),
  ...Object.values(RULES).map((rule) => rule.source),
  ...SAFETY_SOURCES,
  ...SHEETS.flatMap((sheet) => sheet.sources),
]);

test('every source is an https address with its facts, and is used somewhere', () => {
  const all = JSON.stringify([pairs.map(([, pl]) => pl), MODULES]);
  const onShelf = new Set(DOCS.map((doc) => doc.url));
  for (const [id, source] of Object.entries(SOURCES)) {
    assert.match(source.url, /^https:\/\//, id);
    assert.ok(source.gives.pl && source.gives.en, id);
    assert.ok(
      all.includes(`[^${id}]`) || BY_TOOLS.has(id) || byParts.has(id) || onShelf.has(source.url),
      `${id} is not used`,
    );
  }
});

test('every lesson and every part has its words in both languages', () => {
  for (const lang of ['pl', 'en']) {
    const words = JSON.stringify(load(`lessons.${lang}`));
    for (const lesson of LESSONS) assert.ok(words.includes(`"${lesson.id}":`), lesson.id);
    const parts = (load(lang) as { parts: Record<string, { name: string }> }).parts;
    for (const type of PART_TYPES) assert.ok(parts[type]?.name, type);
  }
});

test('the glossary has unique ids and both languages', () => {
  assert.equal(new Set(TERMS.map((term) => term.id)).size, TERMS.length);
  for (const term of TERMS)
    assert.ok(term.term.pl && term.term.en && term.text.pl && term.text.en, term.id);
});

test('every part is described in step in both languages, with a name for each block', () => {
  for (const type of PART_TYPES) {
    const [pl, en] = [PART_GUIDES.pl[type], PART_GUIDES.en[type]];
    assert.deepEqual(Object.keys(pl), Object.keys(en), type);
    assert.deepEqual(pl.sources, en.sources, type);
    assert.equal(pl.more?.length, en.more?.length, type);
    assert.deepEqual(
      pl.figures?.map(({ id }) => id),
      en.figures?.map(({ id }) => id),
      type,
    );
    for (const guide of [pl, en])
      for (const text of [guide.uses, guide.wiring, guide.check, guide.mistake, guide.look])
        assert.ok(text.length > 20 && !text.includes('—'), type);
  }
});

test('the drawings have a description, no broken values and fit a phone', () => {
  for (const id of FIGURE_IDS)
    for (const lang of ['pl', 'en'] as const) {
      const drawing = figure(id, lang);
      assert.ok(drawing.label.length > 20, id);
      for (const { viewBox, inner } of drawing.panels ?? [drawing]) {
        assert.match(viewBox, /^-?\d+ -?\d+ \d+ \d+$/, id);
        assert.ok(!/undefined|NaN/.test(inner), id);
        if (id !== 'plan') assert.ok(Number(viewBox.split(' ')[2]) <= 440, `${id} is too wide`);
      }
    }
});
