/*
 * The lengths of titles and descriptions and the shape of llms.txt.
 */
import assert from 'node:assert/strict';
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
