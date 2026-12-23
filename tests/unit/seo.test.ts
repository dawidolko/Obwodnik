/*
 * The lengths of titles and descriptions, the shape of llms.txt, and the list
 * of search phrases that has to name every page as it is.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { clip, DESCRIPTION_MAX, llmsText, searchTitle, TITLE_MAX } from '../../src/lib/seo.ts';

test('a short title and description stay as written', () => {
  assert.equal(searchTitle('Stół | Obwodnik'), 'Stół | Obwodnik');
  assert.equal(clip('Krótki opis.'), 'Krótki opis.');
});

test('a long title loses the brand before any word', () => {
  const words = 'Wyłącznik nadprądowy 3-biegunowy: opis i podłączenie';
  assert.equal(searchTitle(`${words} | Obwodnik`), words);
  assert.ok(searchTitle('słowo '.repeat(20)).length <= TITLE_MAX);
});

test('a long description is cut at a sentence or a word', () => {
  const first = `${'a'.repeat(120)}.`;
  assert.equal(clip(`${first} ${'b'.repeat(60)}.`), first);
  const cut = clip('przewód ochronny, '.repeat(20));
  assert.ok(cut.length <= DESCRIPTION_MAX);
  assert.match(cut, /(przewód|ochronny)…$/);
});

test('llms.txt lists links under headings', () => {
  const text = llmsText('Obwodnik', 'Nauka.', [
    { heading: 'Strony', links: [{ name: 'Stół', url: 'https://x/bench/', note: 'układanie' }] },
  ]);
  assert.equal(
    text,
    '# Obwodnik\n\n> Nauka.\n\n## Strony\n- [Stół](https://x/bench/): układanie\n',
  );
});

test('every page fits a result page and stands in docs/seo.md as it is', () => {
  const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const plan = read('docs/seo.md');
  for (const lang of ['pl', 'en']) {
    const { pages } = JSON.parse(read(`lang/${lang}.json`)) as {
      pages: Record<string, { title: string; description: string }>;
    };
    for (const [id, page] of Object.entries(pages)) {
      assert.ok(page.title.length <= TITLE_MAX, `${lang} ${id} title`);
      assert.ok(page.description.length <= DESCRIPTION_MAX, `${lang} ${id} description`);
      assert.ok(plan.includes(page.title.replace('|', '·')), `${lang} ${id} title in the plan`);
      assert.ok(plan.includes(page.description), `${lang} ${id} description in the plan`);
    }
  }
});
