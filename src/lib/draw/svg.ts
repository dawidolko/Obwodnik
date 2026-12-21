/*
 * Small helpers that build SVG markup as text. The drawings are strings, so
 * the same function serves the bench, the static pages, the exported file and
 * the brand images. Only numbers and values from the parts catalogue go in;
 * free text passes through escapeText.
 */
export const escapeText = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export const rect = (x: number, y: number, w: number, h: number, cls: string, r = 0): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;

export const circle = (x: number, y: number, r: number, cls: string): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;

export const path = (d: string, cls: string): string => `<path d="${d}" class="${cls}"/>`;

export const text = (
  x: number,
  y: number,
  value: string,
  cls: string,
  anchor: 'start' | 'middle' | 'end' = 'middle',
): string =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${escapeText(value)}</text>`;

export const group = (inner: string, attributes = ''): string => `<g ${attributes}>${inner}</g>`;
