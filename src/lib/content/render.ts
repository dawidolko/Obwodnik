/*
 * Turns the few inline marks of the long texts into markup. The texts are our
 * own files, and everything outside the marks is escaped all the same.
 */
import { escapeText } from '../draw/svg.ts';
import type { Block } from './types.ts';

export interface InlineContext {
  page: (id: string) => string;
  lesson: (id: string) => string;
  source: (id: string) => { number: number; title: string };
}

const MARK = /\*\*(.+?)\*\*|\[\^(\w+)\]|\[([^\]]+)\]\(([^)]+)\)/g;

export function inline(value: string, context: InlineContext): string {
  let out = '';
  let last = 0;
  for (const match of value.matchAll(MARK)) {
    const [whole, bold, source, words, target] = match;
    let before = value.slice(last, match.index);
    if (source) before = before.replace(/ $/, '\u00a0');
    out += escapeText(before);
    last = match.index + whole.length;
    if (bold) out += `<strong>${escapeText(bold)}</strong>`;
    else if (source) {
      const { number, title } = context.source(source);
      out += `<a class="ref" href="#source-${source}" title="${escapeText(title)}">[${number}]</a>`;
    } else if (words && target) {
      const [page = '', hash] = target.split('#');
      const href = target.startsWith('https://')
        ? target
        : target.startsWith('lesson:')
          ? context.lesson(target.slice(7))
          : context.page(page) + (hash ? `#${hash}` : '');
      out += `<a href="${escapeText(href)}">${escapeText(words)}</a>`;
    }
  }
  return out + escapeText(value.slice(last));
}

/* The sources a chapter refers to, in the order they first appear. */
export function sourcesIn(blocks: Block[]): string[] {
  const found = [...JSON.stringify(blocks).matchAll(/\[\^(\w+)\]/g)].map((match) => match[1]!);
  return [...new Set(found)];
}
