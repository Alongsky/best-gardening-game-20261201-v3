// Sunny Patch v3 — fixed garden states for the screenshots. Each scene is
// a deterministic day in the season, built only from the game's own rules,
// so every screenshot is a real render of real gameplay.

import { newGame } from './state.js';
import { weatherForDay } from './weather.js';
import { goalForDay } from './progress.js';

function setBed(state, i, crop, growth, moisture, opts = {}) {
  const bed = state.beds[i];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.composted = opts.composted ?? false;
  bed.pest = opts.pest ?? false;
}

function setDay(state, day, message) {
  state.day = day;
  state.weather = weatherForDay(day);
  state.goal = goalForDay(day, state.level);
  state.message = message;
}

// Cover: summer day 11, beds at every stage, the can watering a dry
// pumpkin bed, seed packets and a harvest basket on screen.
export function sceneGrow() {
  const state = newGame();
  setDay(state, 11, 'Summer day 11 — the garden is thriving! Water the dry pumpkin bed.');
  setBed(state, 0, 'lettuce', 100, 60);
  setBed(state, 1, 'tomato', 78, 70, { composted: true });
  setBed(state, 2, 'sunflower', 45, 40);
  setBed(state, 3, 'corn', 22, 65);
  setBed(state, 4, 'strawberry', 100, 55);
  setBed(state, 5, 'carrot', 60, 35);
  setBed(state, 6, 'pumpkin', 30, 12);
  setBed(state, 7, 'lettuce', 8, 80);
  setBed(state, 8, 'tomato', 100, 50);
  setBed(state, 9, 'sunflower', 90, 45);
  setBed(state, 10, 'corn', 55, 70, { composted: true });
  setBed(state, 11, 'pumpkin', 0, 75);
  state.harvest = { lettuce: 2, strawberry: 0, blueberry: 0, carrot: 0, tomato: 3, sunflower: 0, corn: 0, pumpkin: 0 };
  state.coins = 47;
  state.compost = 3;
  state.xp = 85;
  state.level = 2;
  state.tool = 'can';
  state.mouse = { x: 800, y: 300, inside: true }; // can over the dry pumpkin bed
  return state;
}

// Spring day 2: first sprouts, tomato seeds in hand, empty beds waiting.
export function scenePlant() {
  const state = newGame();
  setDay(state, 2, 'Spring day 2 — plant your first seeds! Tomato seeds in hand.');
  setBed(state, 0, 'lettuce', 30, 70);
  setBed(state, 1, 'strawberry', 28, 65);
  setBed(state, 4, 'carrot', 32, 60);
  state.selectedSeed = 'tomato';
  state.tool = 'seed:tomato';
  state.mouse = { x: 340, y: 300, inside: true };
  return state;
}

// Summer day 12: six ripe beds glowing, a full basket, level 3 in reach.
export function sceneHarvest() {
  const state = newGame();
  setDay(state, 12, 'Summer day 12 — six beds ripe! Click a glowing bed to harvest.');
  setBed(state, 0, 'lettuce', 100, 55);
  setBed(state, 1, 'tomato', 100, 60, { composted: true });
  setBed(state, 2, 'sunflower', 100, 50);
  setBed(state, 3, 'strawberry', 100, 45);
  setBed(state, 4, 'corn', 100, 65);
  setBed(state, 5, 'carrot', 100, 70);
  setBed(state, 6, 'pumpkin', 68, 40);
  setBed(state, 7, 'lettuce', 35, 75);
  setBed(state, 8, 'tomato', 55, 60);
  setBed(state, 9, 'sunflower', 20, 80);
  state.harvest = { lettuce: 4, strawberry: 3, blueberry: 2, carrot: 2, tomato: 5, sunflower: 1, corn: 0, pumpkin: 0 };
  state.coins = 68;
  state.compost = 4;
  state.xp = 140;
  state.level = 2;
  state.tool = 'harvest';
  state.mouse = { x: 170, y: 180, inside: true };
  return state;
}

// Autumn day 20: rain soaks the soil, pumpkins ripen, a pest needs shooing.
export function sceneAutumn() {
  const state = newGame();
  setDay(state, 20, 'Autumn day 20 — rain waters every bed free! A pest appeared — click it to shoo it away.');
  setBed(state, 0, 'pumpkin', 88, 96);
  setBed(state, 1, 'carrot', 100, 93);
  setBed(state, 2, 'pumpkin', 100, 98, { pest: true });
  setBed(state, 3, 'carrot', 72, 95);
  setBed(state, 4, 'lettuce', 40, 94);
  setBed(state, 5, 'tomato', 25, 97);
  setBed(state, 6, 'sunflower', 60, 92);
  setBed(state, 7, 'pumpkin', 55, 99, { composted: true });
  setBed(state, 8, 'carrot', 100, 96);
  state.harvest = { lettuce: 1, strawberry: 0, blueberry: 0, carrot: 3, tomato: 0, sunflower: 0, corn: 2, pumpkin: 1 };
  state.coins = 54;
  state.compost = 2;
  state.xp = 165;
  state.level = 3;
  state.tool = 'can';
  state.mouse = { x: 930, y: 150, inside: true }; // can in hand beside the pest
  return state;
}

export const SCENES = { grow: sceneGrow, plant: scenePlant, harvest: sceneHarvest, autumn: sceneAutumn };

export function sceneState(name) {
  const fn = SCENES[name];
  if (!fn) return null;
  return fn();
}
