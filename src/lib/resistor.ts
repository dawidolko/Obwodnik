/*
 * The resistor colour code: digits, multipliers and tolerance to a value and
 * back. Four bands: two digits, a multiplier, a tolerance. The colour values
 * follow the university chart named on the sources page.
 */
export const DIGIT_COLOURS = [
  'black',
  'brown',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'violet',
  'grey',
  'white',
] as const;
export type BandColour = (typeof DIGIT_COLOURS)[number] | 'gold' | 'silver';

export const MULTIPLIERS: Record<string, number> = {
  black: 1,
  brown: 10,
  red: 100,
  orange: 1000,
  yellow: 10_000,
  green: 100_000,
  blue: 1_000_000,
  gold: 0.1,
  silver: 0.01,
};
export const TOLERANCES: Record<string, number> = { brown: 1, red: 2, gold: 5, silver: 10 };

export function resistorValue(
  first: BandColour,
  second: BandColour,
  multiplier: BandColour,
): number {
  const digit = (colour: BandColour) => DIGIT_COLOURS.indexOf(colour as never);
  const value = (digit(first) * 10 + digit(second)) * (MULTIPLIERS[multiplier] ?? 1);
  return Number(value.toPrecision(6));
}

/* The four bands that name a value; 5 percent gold is taken as the tolerance. */
export function closestBands(ohms: number): BandColour[] {
  let exponent = 0;
  let digits = ohms;
  while (digits >= 100) {
    digits /= 10;
    exponent += 1;
  }
  while (digits < 10) {
    digits *= 10;
    exponent -= 1;
  }
  const value = Math.round(digits);
  const multiplier =
    exponent === -1 ? 'gold' : exponent === -2 ? 'silver' : (DIGIT_COLOURS[exponent] ?? 'black');
  return [DIGIT_COLOURS[Math.floor(value / 10)]!, DIGIT_COLOURS[value % 10]!, multiplier, 'gold'];
}
