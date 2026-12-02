// Sunny Patch v3 — small deterministic random helpers.
// The game never uses Math.random for gameplay: every roll is seeded from
// the day number, so a given day always plays the same way.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A stable 0..1 roll for one (day, slot) pair — used for weather and pests.
export function dayRoll(day, slot) {
  return mulberry32(day * 2654435761 + slot * 40503 + 97)();
}

export function pickFrom(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
