// A tiny seeded random source (mulberry32) so a screenshot seed always paints
// the same sky, the same fireflies and the same waves. Nothing here needs a
// cryptographic source; it only has to be steady from one run to the next.

/**
 * Build a random function from a 32-bit seed. Every call returns a number in
 * [0, 1), and the same seed always gives the same sequence.
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one entry of `list` with the random source `next`. */
export function pick(next, list) {
  return list[Math.floor(next() * list.length)];
}

/** A number in [min, max) from the random source `next`. */
export function range(next, min, max) {
  return min + next() * (max - min);
}
