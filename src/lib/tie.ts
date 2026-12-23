/*
 * Keeps a number with its unit and a one-letter word with the next one on the
 * same line, so no line ends with "2,5" and the next begins with "mm²".
 */
const UNIT =
  /(\d) (?=(?:V|A|mA|kA|W|kW|VA|kWh|Ω|kΩ|MΩ|mm²|mm|cm|m²|m|ms|s|min|h|Hz|°C|%|zł|lat|tys\.)(?![\p{L}\p{N}]))/gu;
const LETTER = /(?<![\p{L}\p{N}])([aiouwzAIOUWZ]) (?=\S)/gu;

export const tie = (text: string): string =>
  text.replace(UNIT, '$1\u00a0').replace(LETTER, '$1\u00a0');

export function tieAll<T>(value: T): T {
  if (typeof value === 'string') return tie(value) as T;
  if (Array.isArray(value)) return value.map(tieAll) as T;
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, tieAll(item)])) as T;
  return value;
}
