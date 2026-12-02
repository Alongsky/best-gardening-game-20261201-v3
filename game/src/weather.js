// Sunny Patch v3 — one weather per day, fixed by the day number.
// Spring is changeable, summer mostly sunny, autumn wet, winter cold.
// Rain waters the beds for free; a storm soaks them and drops compost.

import { dayRoll } from './rng.js';
import { seasonOf } from './config.js';

const TABLES = {
  Spring: ['sunny', 'cloudy', 'rain', 'sunny', 'rain', 'cloudy', 'sunny'],
  Summer: ['sunny', 'sunny', 'cloudy', 'sunny', 'rain', 'sunny', 'cloudy'],
  Autumn: ['cloudy', 'rain', 'rain', 'cloudy', 'storm', 'rain', 'cloudy'],
  Winter: ['cloudy', 'sunny', 'snow', 'cloudy', 'snow', 'sunny', 'cloudy'],
};

export const WEATHER_INFO = {
  sunny:  { icon: '☀', label: 'Sunny',  dry: 20 },
  cloudy: { icon: '☁', label: 'Cloudy', dry: 10 },
  rain:   { icon: '🌧', label: 'Rain',   dry: 0 },
  storm:  { icon: '⛈', label: 'Storm',  dry: 0 },
  snow:   { icon: '❄', label: 'Snow',   dry: 5 },
};

export function weatherForDay(day) {
  const season = seasonOf(day).name;
  const table = TABLES[season];
  return table[Math.floor(dayRoll(day, 11) * table.length)];
}

// Overnight moisture change for one bed under today's weather.
export function overnightMoisture(moisture, weather) {
  if (weather === 'rain') return Math.min(100, moisture + 35);
  if (weather === 'storm') return 100;
  if (weather === 'snow') return Math.min(100, moisture + 20);
  const dry = WEATHER_INFO[weather].dry;
  return Math.max(0, moisture - dry);
}
