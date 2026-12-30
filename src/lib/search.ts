/*
 * Searching the site without a server: words are compared without accents
 * and without their Polish endings, every word of the question has to be
 * found, and a hit in a title counts more than one in the text.
 * Entry: n is the title, u the address, k the kind and x more words to look through.
 */
export const KINDS = [
  'page',
  'chapter',
  'step',
  'task',
  'part',
  'term',
  'fault',
  'sheet',
  'document',
] as const;
export type Kind = (typeof KINDS)[number];

export interface Entry {
  n: string;
  u: string;
  k: Kind;
  x: string;
}

export const plain = (text: string): string =>
  text.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '');

const wordsOf = (text: string): string[] =>
  plain(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

const stem = (word: string): string =>
  word.length >= 8 ? word.slice(0, -3) : word.length >= 6 ? word.slice(0, -2) : word;

const best = (words: string[], asked: string): number => {
  const root = stem(asked);
  let found = 0;
  for (const word of words) {
    if (word === asked) return 3;
    if (word.startsWith(asked)) found = Math.max(found, 2);
    else if (word.startsWith(root)) found = Math.max(found, 1);
  }
  return found;
};

export interface Ready extends Entry {
  title: string[];
  body: string[];
}
export const prepare = (entries: Entry[]): Ready[] =>
  entries.map((entry) => ({ ...entry, title: wordsOf(entry.n), body: wordsOf(entry.x) }));

export function search(entries: Ready[], question: string, limit = 40): Entry[] {
  const asked = wordsOf(question).filter((word) => word.length > 1 || /\d/.test(word));
  if (!asked.length) return [];
  const hits: { entry: Ready; score: number }[] = [];
  for (const entry of entries) {
    let score = 0;
    for (const word of asked) {
      const [title, body] = [best(entry.title, word), best(entry.body, word)];
      if (!title && !body) {
        score = 0;
        break;
      }
      score += title * 4 + body;
    }
    if (score) hits.push({ entry, score: score * 10 - Math.min(entry.title.length, 9) });
  }
  return hits
    .sort((a, b) => b.score - a.score || KINDS.indexOf(a.entry.k) - KINDS.indexOf(b.entry.k))
    .slice(0, limit)
    .map(({ entry }) => entry);
}
