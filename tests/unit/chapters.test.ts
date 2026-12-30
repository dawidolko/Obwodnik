/*
 * The pictures and questions beside the chapters: every heading they name is
 * in the chapter, every photograph and step exists, and cutting a text into
 * sections loses no block.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ARTICLES_EN } from '../../src/lib/content/articles.en.ts';
import { ARTICLES_PL } from '../../src/lib/content/articles.pl.ts';
import { asksOf, besideOf, BESIDE, rowsOf, termsOf } from '../../src/lib/content/chapters.ts';
import { ARTICLE_PHOTOS } from '../../src/lib/content/photos.ts';

for (const [lang, articles] of Object.entries({ pl: ARTICLES_PL, en: ARTICLES_EN }))
  for (const [id, article] of Object.entries(articles)) {
    test(`${lang} ${id}: pictures and questions fit the text`, () => {
      const headings = article.blocks.flatMap((block) => ('h' in block ? [block.id] : []));
      const cover = ARTICLE_PHOTOS[id]?.[0]?.id;
      for (const heading of Object.keys(BESIDE[id] ?? {})) {
        assert.ok(headings.includes(heading), `no heading ${heading}`);
        const photo = besideOf(id, heading);
        assert.ok(photo, heading);
        assert.notEqual(photo.id, cover, `${heading} repeats the cover`);
      }
      assert.equal(new Set(asksOf(id).map(({ key }) => key)).size, 3);
    });
    test(`${lang} ${id}: no block is lost`, () => {
      const kept = rowsOf(article.blocks).flatMap(({ title, rows }) => [
        ...(title ? [title] : []),
        ...rows.flatMap((row) => ('full' in row ? [row.full] : [...row.said, ...row.look])),
      ]);
      assert.equal(kept.length, article.blocks.length);
      assert.deepEqual(new Set(kept), new Set(article.blocks));
    });
  }

test('only a list whose every item opens with a term becomes a list of terms', () => {
  assert.deepEqual(termsOf(['**B**, from 3', '**C**: from 5', '**D** trips']), [
    ['B', 'From 3'],
    ['C', 'From 5'],
    ['D', 'trips'],
  ]);
  assert.equal(termsOf(['**B**, from 3', 'plain']), undefined);
});
