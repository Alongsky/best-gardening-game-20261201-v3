// Sunny Patch v3 — XP, levels and the daily harvest goal.
// Harvesting earns XP; levelling up unlocks new seed types and pays coins.
// Each morning sets one goal: harvest N of a crop the season favours.

import { CROPS, CROP_ORDER, LEVEL_XP, LEVEL_UP_COINS, XP_PER_HARVEST, XP_SEASON_BONUS, GOAL_BASE_REWARD, GOAL_REWARD_PER_CROP, seasonOf } from './config.js';
import { dayRoll } from './rng.js';

export function levelForXp(xp) {
  let level = 1;
  for (let i = 1; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) level = i + 1;
  }
  return level;
}

export function xpIntoLevel(xp) {
  const level = levelForXp(xp);
  const base = LEVEL_XP[level - 1];
  const next = LEVEL_XP[level] ?? null;
  return { level, into: xp - base, needed: next === null ? null : next - base };
}

export function isUnlocked(state, cropKey) {
  return state.level >= CROPS[cropKey].unlock;
}

// Crops the current season favours, in menu order. Winter favours no
// season, so its goal falls back to the hardy crops that still grow.
export function favouredCrops(day) {
  const season = seasonOf(day).name;
  const favoured = CROP_ORDER.filter((k) => CROPS[k].season === season);
  if (favoured.length > 0) return favoured;
  return CROP_ORDER.filter((k) => CROPS[k].hardy);
}

export function goalForDay(day, level = 1) {
  // Only crops the player can actually plant: a locked seed can never be
  // the day's goal.
  const unlocked = favouredCrops(day).filter((k) => CROPS[k].unlock <= level);
  const pool = unlocked.length > 0 ? unlocked : CROP_ORDER.filter((k) => CROPS[k].unlock <= level);
  const crop = pool[Math.floor(dayRoll(day, 41) * pool.length)];
  const target = 2 + Math.floor(dayRoll(day, 43) * 3); // 2..4
  return {
    crop,
    target,
    count: 0,
    reward: GOAL_BASE_REWARD + GOAL_REWARD_PER_CROP * target,
    text: `Harvest ${target} ${CROPS[crop].name} today`,
  };
}

// Award XP for one harvested bed; returns true when a level was gained.
export function awardHarvestXp(state, cropKey, inSeason) {
  state.xp += XP_PER_HARVEST + (inSeason ? XP_SEASON_BONUS : 0);
  const newLevel = levelForXp(state.xp);
  if (newLevel > state.level) {
    state.level = newLevel;
    state.coins += LEVEL_UP_COINS;
    const unlocked = CROP_ORDER.filter((k) => CROPS[k].unlock === newLevel)
      .map((k) => CROPS[k].name).join(', ');
    state.message = `LEVEL UP! You are now level ${newLevel} (+${LEVEL_UP_COINS} coins)` +
      (unlocked ? ` — ${unlocked} seeds unlocked!` : '');
    return true;
  }
  return false;
}

export function checkGoal(state, cropKey) {
  if (state.goalDone || cropKey !== state.goal.crop) return;
  state.goal.count += 1;
  if (state.goal.count >= state.goal.target) {
    state.goalDone = true;
    state.coins += state.goal.reward;
    state.message = `Daily goal done! +${state.goal.reward} coins for harvesting ${state.goal.target} ${CROPS[cropKey].name}.`;
  }
}
