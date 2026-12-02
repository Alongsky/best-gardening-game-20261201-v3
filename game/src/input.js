// Sunny Patch v3 — mouse and keyboard. Clicks land on beds, seed packets,
// the buy/sell buttons, the tool buttons or END DAY; keys do the same.

import { CROP_ORDER } from './config.js';
import { layout } from './render.js';
import { clickBed, buySeed, sellAll, endDay } from './actions.js';
import { newGame } from './state.js';

function inside(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function handleClick(state, px, py) {
  const L = layout();
  for (let i = 0; i < L.beds.length; i++) {
    if (inside(px, py, L.beds[i])) { clickBed(state, i); return `bed ${i + 1}`; }
  }
  for (const p of L.packets) {
    if (inside(px, py, p)) {
      state.selectedSeed = p.key;
      state.tool = `seed:${p.key}`;
      state.message = `Holding ${p.key} seeds — click an empty bed to plant.`;
      return `seed ${p.key}`;
    }
  }
  if (inside(px, py, L.buyButton)) { buySeed(state, state.selectedSeed); return 'buy'; }
  if (inside(px, py, L.sellButton)) { sellAll(state); return 'sell'; }
  if (inside(px, py, L.tools.can)) { state.tool = 'can'; state.message = 'Watering can in hand — click a bed to water it.'; return 'tool can'; }
  if (inside(px, py, L.tools.compost)) { state.tool = 'compost'; state.message = 'Compost in hand — click a planted bed to feed it.'; return 'tool compost'; }
  if (inside(px, py, L.tools.harvest)) { state.tool = 'harvest'; state.message = 'Harvest basket in hand — click a ripe bed to gather it.'; return 'tool harvest'; }
  if (inside(px, py, L.endDay)) { endDay(state); return 'end day'; }
  return null;
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '8') {
    const crop = CROP_ORDER[Number(k) - 1];
    state.selectedSeed = crop;
    state.tool = `seed:${crop}`;
    state.message = `Holding ${crop} seeds — click an empty bed to plant.`;
    return `seed ${crop}`;
  }
  if (k === 'w') { state.tool = 'can'; return 'tool can'; }
  if (k === 'c') { state.tool = 'compost'; return 'tool compost'; }
  if (k === 'h') { state.tool = 'harvest'; return 'tool harvest'; }
  if (k === ' ') { endDay(state); return 'end day'; }
  if (k === 'r' && state.seasonDone) {
    const fresh = newGame();
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, fresh);
    return 'restart';
  }
  return null;
}

export function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 1280,
    y: ((clientY - rect.top) / rect.height) * 720,
  };
}
