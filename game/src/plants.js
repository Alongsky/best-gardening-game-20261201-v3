// Sunny Patch v3 — how a crop grows. One watered day adds a share of the
// crop's ripening time; the season's favourite grows faster, compost faster
// still. Dry soil stalls, winter freezes every crop but the hardy ones.

import { CROPS, MOISTURE_TO_GROW, SEASON_GROWTH_MULT, COMPOST_GROWTH_MULT, seasonOf } from './config.js';
import { pestBite } from './pests.js';
import { overnightMoisture } from './weather.js';

export function isInSeason(cropKey, day) {
  return CROPS[cropKey].season === seasonOf(day).name;
}

export function growthPerDay(state, bed) {
  if (!bed.crop) return 0;
  if (bed.moisture < MOISTURE_TO_GROW) return 0;
  const season = seasonOf(state.day);
  if (season.name === 'Winter' && !CROPS[bed.crop].hardy) return 0;
  let rate = 100 / CROPS[bed.crop].days;
  if (isInSeason(bed.crop, state.day)) rate *= SEASON_GROWTH_MULT;
  if (bed.composted) rate *= COMPOST_GROWTH_MULT;
  return rate;
}

// How many crops one harvest of this bed yields.
export function harvestYield(state, bed) {
  let n = 2;
  if (isInSeason(bed.crop, state.day)) n += 1;
  if (bed.composted) n += 1;
  return n;
}

// One night passes for a bed: grow, let the pest nibble, dry the soil.
export function growOvernight(state, bed) {
  if (!bed.crop) {
    bed.moisture = overnightMoisture(bed.moisture, state.weather);
    return;
  }
  bed.growth = Math.min(100, bed.growth + growthPerDay(state, bed));
  pestBite(bed);
  bed.moisture = overnightMoisture(bed.moisture, state.weather);
  if (bed.growth >= 100) bed.growth = 100;
}
