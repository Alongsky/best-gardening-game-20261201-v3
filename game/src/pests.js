// Sunny Patch v3 — garden pests. On some mornings a bug settles on a
// planted bed and nibbles its growth each night until clicked away.
// Pests never appear on day 1 or 2, so a new garden gets a fair start.

import { dayRoll } from './rng.js';
import { PEST_DAMAGE } from './config.js';

export function pestDay(day) {
  if (day <= 2) return false;
  return dayRoll(day, 23) < 0.34;
}

// Pick the bed a pest lands on: a planted, not-yet-ripe bed, chosen by day.
export function pestBedIndex(state) {
  const candidates = [];
  state.beds.forEach((bed, i) => {
    if (bed.crop && bed.growth < 100 && !bed.pest) candidates.push(i);
  });
  if (candidates.length === 0) return -1;
  return candidates[Math.floor(dayRoll(state.day, 31) * candidates.length)];
}

export function spawnPest(state) {
  if (!pestDay(state.day)) return null;
  const i = pestBedIndex(state);
  if (i < 0) return null;
  state.beds[i].pest = true;
  return i;
}

export function pestBite(bed) {
  if (!bed.pest) return 0;
  const eaten = Math.min(bed.growth, PEST_DAMAGE);
  bed.growth -= eaten;
  return eaten;
}

export function shooPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.pest) return false;
  bed.pest = false;
  state.stats.pestsShooed += 1;
  state.message = 'Shooed the pest away! The bed is safe tonight.';
  return true;
}
