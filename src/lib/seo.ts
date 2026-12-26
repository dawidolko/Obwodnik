/*
 * What search results show: titles and descriptions cut to the length a result
 * page keeps, and the plain text of the llms.txt file.
 * searchTitle: The brand goes first when a title is too long: the words people search for stay.
 * clip: Whole sentences where they are long enough, otherwise whole words.
 */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

export function searchTitle(title: string, max = TITLE_MAX): string {
  if (title.length <= max) return title;
  const bare = title.replace(/\s*\|\s*Obwodnik$/, '');
  return bare.length <= max ? bare : clip(bare, max);
}

export function clip(text: string, max = DESCRIPTION_MAX): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max + 1);
  const sentence = head.slice(0, max).lastIndexOf('. ');
  if (sentence >= max * 0.65) return head.slice(0, sentence + 1);
  return `${head.slice(0, head.lastIndexOf(' ', max - 1)).replace(/[,;:\s]+$/, '')}…`;
}

export interface LlmsSection {
  heading: string;
  links: { name: string; url: string; note?: string }[];
}

export const llmsText = (name: string, summary: string, sections: LlmsSection[]): string =>
  [
    `# ${name}`,
    `> ${summary}`,
    ...sections.map((section) =>
      [
        `## ${section.heading}`,
        ...section.links.map(
          (item) => `- [${item.name}](${item.url})${item.note ? `: ${item.note}` : ''}`,
        ),
      ].join('\n'),
    ),
  ].join('\n\n') + '\n';
