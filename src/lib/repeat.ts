/*
 * Spaced repetition: a question answered well comes back after a longer and
 * longer time, one answered badly comes back at once.
 * GAPS: Days until the next look, by the number of good answers in a row.
 * Card: Good answers in a row and the day, counted from 1970, when it is due.
 * session: What to ask now: due ones first, the oldest in front, then new ones.
 */
export const GAPS = [0, 1, 3, 7, 21, 60] as const;
export const KNOWN = 3;
export type Card = readonly [streak: number, due: number];
export type Cards = Record<string, Card>;

export const dayOf = (date: Date): number =>
  Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000);

export function answered(card: Card | undefined, right: boolean, today: number): Card {
  if (!right) return [0, today];
  const streak = Math.min((card?.[0] ?? 0) + 1, GAPS.length - 1);
  return [streak, today + GAPS[streak]!];
}

export function session(ids: readonly string[], cards: Cards, today: number, size: number) {
  const due = ids
    .filter((id) => cards[id] && cards[id][1] <= today)
    .sort((a, b) => cards[a]![1] - cards[b]![1]);
  const fresh = ids.filter((id) => !cards[id]);
  return [...due, ...fresh].slice(0, size);
}

export function counts(ids: readonly string[], cards: Cards, today: number) {
  const seen = ids.filter((id) => cards[id]);
  return {
    all: ids.length,
    due: seen.filter((id) => cards[id]![1] <= today).length,
    fresh: ids.length - seen.length,
    known: seen.filter((id) => cards[id]![0] >= KNOWN).length,
  };
}

export function cardsFrom(value: unknown): Cards {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([id, card]) =>
      Array.isArray(card) &&
      Number.isInteger(card[0]) &&
      card[0] >= 0 &&
      card[0] < GAPS.length &&
      Number.isInteger(card[1])
        ? [[id, [card[0], card[1]] as const]]
        : [],
    ),
  );
}
