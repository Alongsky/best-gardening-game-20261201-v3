// Sunny Patch v3 — every thing the player can do: plant, water, feed
// compost, harvest, buy seeds, sell the harvest, and end the day.
// Each action answers at once with a message on the board.

import { CROPS, SEASON_LENGTH } from './config.js';
import { emptyBed, isRipe } from './state.js';
import { waterBed } from './soil.js';
import { weatherForDay } from './weather.js';
import { growOvernight, harvestYield, isInSeason } from './plants.js';
import { awardHarvestXp, checkGoal, goalForDay, isUnlocked } from './progress.js';
import { spawnPest, shooPest } from './pests.js';

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const crop = state.selectedSeed;
  if (bed.crop) { state.message = 'That bed is already planted.'; return false; }
  if (!isUnlocked(state, crop)) { state.message = `${CROPS[crop].name} seeds unlock at level ${CROPS[crop].unlock}.`; return false; }
  if (state.seeds[crop] <= 0) { state.message = `No ${CROPS[crop].name} seeds left — buy more below.`; return false; }
  state.seeds[crop] -= 1;
  bed.crop = crop;
  bed.growth = 0;
  bed.composted = false;
  bed.pest = false;
  state.stats.planted += 1;
  state.message = `Planted ${CROPS[crop].name}. Water it to help it grow!`;
  return true;
}

export function water(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) { state.message = 'Nothing planted here to water.'; return false; }
  waterBed(bed);
  state.stats.watered += 1;
  state.message = `Watered the ${CROPS[bed.crop].name} — soil ${Math.round(bed.moisture)}% moist.`;
  return true;
}

export function feedCompost(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) { state.message = 'Compost feeds a planted bed.'; return false; }
  if (bed.composted) { state.message = 'This bed already has compost.'; return false; }
  if (state.compost <= 0) { state.message = 'Out of compost — harvest crops to make more.'; return false; }
  state.compost -= 1;
  bed.composted = true;
  state.message = `Composted the ${CROPS[bed.crop].name} — it grows 1.5× faster and yields +1.`;
  return true;
}

export function harvest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) { state.message = 'Nothing to harvest here.'; return false; }
  if (!isRipe(bed)) { state.message = `${CROPS[bed.crop].name} is not ripe yet — keep watering!`; return false; }
  const crop = bed.crop;
  const n = harvestYield(state, bed);
  state.harvest[crop] += n;
  state.compost += 1; // harvesting leaves compost behind
  state.stats.harvested += n;
  const inSeason = isInSeason(crop, state.day);
  awardHarvestXp(state, crop, inSeason);
  checkGoal(state, crop);
  state.beds[bedIndex] = emptyBed();
  state.beds[bedIndex].moisture = bed.moisture;
  if (!state.goalDone) state.message = `Harvested ${n} ${CROPS[crop].name}! (+1 compost)`;
  return true;
}

export function buySeed(state, crop) {
  const cost = CROPS[crop].seedCost;
  if (!isUnlocked(state, crop)) { state.message = `${CROPS[crop].name} seeds unlock at level ${CROPS[crop].unlock}.`; return false; }
  if (state.coins < cost) { state.message = `Not enough coins for ${CROPS[crop].name} seeds (${cost} coins).`; return false; }
  state.coins -= cost;
  state.seeds[crop] += 1;
  state.message = `Bought 1 ${CROPS[crop].name} seed for ${cost} coins.`;
  return true;
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const key of Object.keys(state.harvest)) {
    const n = state.harvest[key];
    if (n > 0) { total += n * CROPS[key].sellPrice; count += n; state.harvest[key] = 0; }
  }
  if (count === 0) { state.message = 'Harvest basket is empty — nothing to sell.'; return false; }
  state.coins += total;
  state.message = `Sold ${count} crops for ${total} coins!`;
  return true;
}

// Clicking a bed does the right thing for the tool in hand.
export function clickBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.pest) return shooPest(state, bedIndex);
  if (state.tool === 'can') return water(state, bedIndex);
  if (state.tool === 'compost') return feedCompost(state, bedIndex);
  if (state.tool.startsWith('seed:')) return plantSeed(state, bedIndex);
  if (state.tool === 'harvest') return harvest(state, bedIndex);
  return false;
}

export function endDay(state) {
  if (state.seasonDone) return false;
  const weatherToday = state.weather;
  for (const bed of state.beds) growOvernight(state, bed);
  if (weatherToday === 'storm') {
    state.compost += 1;
    state.message = 'The storm soaked every bed and blew in +1 compost!';
  } else if (weatherToday === 'rain') {
    state.message = 'Rain watered every bed for free!';
  }
  state.harvestedToday = 0;
  if (state.day >= SEASON_LENGTH) {
    state.seasonDone = true;
    state.message = `Season complete! You harvested ${state.stats.harvested} crops, reached level ${state.level} and hold ${state.coins} coins. Press R to play again.`;
    return true;
  }
  state.day += 1;
  state.weather = weatherForDay(state.day);
  state.goal = goalForDay(state.day, state.level);
  state.goalDone = false;
  const pestAt = spawnPest(state);
  if (pestAt !== null && !state.message.startsWith('The storm')) {
    state.message = `Day ${state.day} — ${state.weather} in ${stateDaySeason(state)}. A pest appeared! Click it to shoo it away.`;
  } else if (!state.message.startsWith('The storm') && !state.message.startsWith('Rain')) {
    state.message = `Day ${state.day} — ${state.weather} in ${stateDaySeason(state)}. ${state.goal.text} for +${state.goal.reward} coins.`;
  }
  return true;
}

function stateDaySeason(state) {
  return state.day <= 7 ? 'Spring' : state.day <= 14 ? 'Summer' : state.day <= 21 ? 'Autumn' : 'Winter';
}
