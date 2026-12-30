/*
 * Mixes a list the same way on the server and in the browser, from a seed,
 * so nothing on the page jumps when the script wakes up.
 */
export function mixed<T>(list: readonly T[], seed: string): T[] {
  let n = [...seed].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    n = (n * 1103515245 + 12345) >>> 0;
    const j = (n >>> 8) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
