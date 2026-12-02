// Sunny Patch v3 — soil moisture. Water stays in the soil between days:
// a bed watered today is still damp tomorrow, and a dry bed stalls growth
// until it is watered again. The renderer colours soil by this number.

import { WATER_GAIN } from './config.js';

export function waterBed(bed) {
  bed.moisture = Math.min(100, bed.moisture + WATER_GAIN);
  return bed.moisture;
}

export function moistureLabel(moisture) {
  if (moisture < 25) return 'DRY';
  if (moisture < 50) return 'damp';
  if (moisture < 80) return 'moist';
  return 'soaked';
}

// Soil colour shifts from pale cracked tan when dry to dark brown when wet.
export function soilColour(moisture) {
  const t = moisture / 100;
  const r = Math.round(198 - 110 * t);
  const g = Math.round(164 - 92 * t);
  const b = Math.round(120 - 62 * t);
  return `rgb(${r},${g},${b})`;
}
