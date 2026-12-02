// Sunny Patch v3 — crop, season and economy tuning.
// Every number the game balances on lives here, in one place.

export const SEASON_LENGTH = 28;
export const BED_COUNT = 12;
export const MOISTURE_TO_GROW = 25;
export const WATER_GAIN = 45;
export const RAIN_GAIN = 35;
export const STORM_GAIN = 100;
export const SNOW_GAIN = 20;

export const SEASONS = [
  { name: 'Spring', firstDay: 1, lastDay: 7, colour: '#7ec850', sky: ['#bfe8ff', '#e8f7d9'] },
  { name: 'Summer', firstDay: 8, lastDay: 14, colour: '#f2b705', sky: ['#8fd0ff', '#fff3c4'] },
  { name: 'Autumn', firstDay: 15, lastDay: 21, colour: '#e07b39', sky: ['#cfd8e6', '#ffe8c9'] },
  { name: 'Winter', firstDay: 22, lastDay: 28, colour: '#7fb3d5', sky: ['#dfe9f2', '#ffffff'] },
];

export function seasonOf(day) {
  for (const s of SEASONS) if (day >= s.firstDay && day <= s.lastDay) return s;
  return SEASONS[3];
}

// days: days of watered growth to ripen. yieldBase: crops per harvest.
// season: the season that favours this crop (1.5x growth, +1 yield).
// hardy: keeps growing in winter. unlock: level needed to buy its seeds.
export const CROPS = {
  lettuce:    { name: 'Lettuce',    days: 3, seedCost: 2, sellPrice: 3,  season: 'Spring', hardy: false, unlock: 1, leaf: '#69b34c', fruit: '#a8d94e', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  strawberry: { name: 'Strawberry', days: 4, seedCost: 4, sellPrice: 6,  season: 'Spring', hardy: false, unlock: 1, leaf: '#3e8e41', fruit: '#e63946', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  blueberry:  { name: 'Blueberry',  days: 5, seedCost: 8, sellPrice: 10, season: 'Spring', hardy: false, unlock: 3, leaf: '#2f6b3a', fruit: '#4361ee', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  carrot:     { name: 'Carrot',     days: 4, seedCost: 3, sellPrice: 5,  season: 'Autumn', hardy: true,  unlock: 1, leaf: '#4c9a2a', fruit: '#f4842b', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  tomato:     { name: 'Tomato',     days: 5, seedCost: 5, sellPrice: 8,  season: 'Summer', hardy: false, unlock: 1, leaf: '#2e7d32', fruit: '#d62828', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  sunflower:  { name: 'Sunflower',  days: 4, seedCost: 4, sellPrice: 6,  season: 'Summer', hardy: false, unlock: 1, leaf: '#558b2f', fruit: '#ffb703', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  corn:       { name: 'Corn',       days: 6, seedCost: 5, sellPrice: 9,  season: 'Summer', hardy: false, unlock: 2, leaf: '#6a9e3f', fruit: '#ffd60a', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
  pumpkin:    { name: 'Pumpkin',    days: 7, seedCost: 6, sellPrice: 12, season: 'Autumn', hardy: true,  unlock: 1, leaf: '#3d7a33', fruit: '#f77f00', stages: ['seed', 'sprout', 'young', 'growing', 'ripe'] },
};

export const CROP_ORDER = ['lettuce', 'strawberry', 'blueberry', 'carrot', 'tomato', 'sunflower', 'corn', 'pumpkin'];

// XP: 10 per bed harvested, +5 when the crop is in season. Level gates.
export const XP_PER_HARVEST = 10;
export const XP_SEASON_BONUS = 5;
export const LEVEL_XP = [0, 60, 150, 300];
export const LEVEL_UP_COINS = 20;

// A deterministic daily goal: harvest N of a season-favoured crop.
export const GOAL_REWARD_PER_CROP = 5;
export const GOAL_BASE_REWARD = 10;

export const STARTING_COINS = 30;
export const STARTING_COMPOST = 2;
export const STARTING_SEEDS = {
  lettuce: 3, strawberry: 2, blueberry: 0, carrot: 2,
  tomato: 2, sunflower: 2, corn: 0, pumpkin: 1,
};

export const PEST_DAMAGE = 15; // growth points a pest eats each night
export const COMPOST_GROWTH_MULT = 1.5;
export const SEASON_GROWTH_MULT = 1.5;
