/*
 * The formulas behind the calculators. Tables and factors come from the
 * sources named on the sources page; nothing here rounds, the page does.
 */
export const COPPER = 56;
export const U1 = 230;
export const U3 = 400;
export const RATINGS = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63];
export const DROP_LIMIT = 3;

export type Phases = 1 | 3;
export type Method = 'conduit' | 'wall' | 'insulated';

/* Copper, PVC, two loaded cores, 30 degrees around: the Elpar catalogue. */
export const CAPACITY_TABLE: Record<Method, [mm2: number, amps: number][]> = {
  insulated: [
    [1.5, 14],
    [2.5, 18.5],
    [4, 25],
    [6, 32],
    [10, 43],
  ],
  conduit: [
    [1.5, 16.5],
    [2.5, 23],
    [4, 30],
    [6, 38],
    [10, 52],
  ],
  wall: [
    [1.5, 19.5],
    [2.5, 27],
    [4, 36],
    [6, 46],
    [10, 63],
  ],
};
export const AMBIENT: Record<number, number> = {
  30: 1,
  35: 0.94,
  40: 0.87,
  45: 0.79,
  50: 0.71,
  55: 0.61,
  60: 0.5,
};

export const currentOf = (watts: number, phases: Phases, cos: number): number =>
  phases === 1 ? watts / (U1 * cos) : watts / (Math.sqrt(3) * U3 * cos);

export const ratingFor = (amps: number): number | undefined =>
  RATINGS.find((rating) => rating >= amps);

/* Voltage drop in percent for a load of the given power at the end of a copper cable. */
export const dropOf = (watts: number, metres: number, mm2: number, phases: Phases): number =>
  phases === 1
    ? (200 * watts * metres) / (COPPER * mm2 * U1 ** 2)
    : (100 * watts * metres) / (COPPER * mm2 * U3 ** 2);

export interface Section {
  mm2: number;
  rating: number;
  amps: number;
  capacity: number;
  drop: number;
}

/* The smallest size where current, breaker and capacity stand in order and the drop fits. */
export function sectionFor(
  watts: number,
  metres: number,
  method: Method,
  ambient: number,
): Section | null {
  const amps = currentOf(watts, 1, 1);
  const rating = ratingFor(amps);
  if (rating === undefined) return null;
  for (const [mm2, table] of CAPACITY_TABLE[method]) {
    const capacity = table * (AMBIENT[ambient] ?? 1);
    const drop = dropOf(watts, metres, mm2, 1);
    if (rating <= capacity && drop <= DROP_LIMIT) return { mm2, rating, amps, capacity, drop };
  }
  return null;
}

export const yearlyCost = (watts: number, hours: number, days: number, price: number): number =>
  (watts / 1000) * hours * days * price;
