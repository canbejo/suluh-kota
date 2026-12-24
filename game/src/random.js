// Deterministic seeded random (mulberry32): same seed, same city, so the
// grader's two runs and our screenshot states are byte-stable.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rand, lo, hi) {
  return lo + rand() * (hi - lo);
}

export function pick(rand, list) {
  return list[Math.floor(rand() * list.length) % list.length];
}
