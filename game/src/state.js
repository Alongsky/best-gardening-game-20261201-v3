// Sunny Patch v3 — the game's state: one plain object, built fresh here.
// Beds hold a crop (or nothing), growth 0..100, moisture 0..100, compost
// and pest flags. The HUD reads coins, compost, xp, level, goal and weather.

import { BED_COUNT, STARTING_COINS, STARTING_COMPOST, STARTING_SEEDS } from './config.js';
import { weatherForDay } from './weather.js';
import { goalForDay } from './progress.js';

export function emptyBed() {
  return { crop: null, growth: 0, moisture: 55, composted: false, pest: false };
}

export function newGame() {
  const state = {
    day: 1,
    coins: STARTING_COINS,
    compost: STARTING_COMPOST,
    xp: 0,
    level: 1,
    seeds: { ...STARTING_SEEDS },
    harvest: { lettuce: 0, strawberry: 0, blueberry: 0, carrot: 0, tomato: 0, sunflower: 0, corn: 0, pumpkin: 0 },
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    tool: 'can',
    selectedSeed: 'lettuce',
    weather: weatherForDay(1),
    message: 'Welcome to Sunny Patch! Plant seeds, water them, harvest at ripe.',
    goal: goalForDay(1),
    goalDone: false,
    harvestedToday: 0,
    seasonDone: false,
    stats: { planted: 0, watered: 0, harvested: 0, pestsShooed: 0 },
    mouse: { x: 640, y: 300, inside: false },
  };
  return state;
}

// Growth stage 0..4 from growth percent (ripe at 100).
export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (bed.growth >= 100) return 4;
  return Math.min(3, Math.floor(bed.growth / 25));
}

export function isRipe(bed) {
  return bed.crop !== null && bed.growth >= 100;
}

export function isDry(bed) {
  return bed.crop !== null && bed.moisture < 25;
}
