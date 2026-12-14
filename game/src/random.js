// A tiny seeded random source (mulberry32) so a ?seed=N game and every
// screenshot scene replay exactly, while a plain visit is seeded by time.

export function createRandom(seed) {
  let a = seed >>> 0;
  function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pickWeighted(items, weightOf) {
      let total = 0;
      for (const item of items) total += weightOf(item);
      let roll = next() * total;
      for (const item of items) {
        roll -= weightOf(item);
        if (roll <= 0) return item;
      }
      return items[items.length - 1];
    },
  };
}
