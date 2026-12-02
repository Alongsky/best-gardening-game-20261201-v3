// Sunny Patch v3 — everything the player sees, drawn on one canvas.
// Layout (1280x720): top bar, 28-day calendar, 12 beds, message strip,
// then seed shop, tools and harvest basket. The beds are the hero.

import { CROPS, CROP_ORDER, SEASONS, seasonOf } from './config.js';
import { stageOf, isRipe, isDry } from './state.js';
import { soilColour, moistureLabel } from './soil.js';
import { WEATHER_INFO, weatherForDay } from './weather.js';
import { isInSeason } from './plants.js';
import { xpIntoLevel, isUnlocked } from './progress.js';

export const W = 1280;
export const H = 720;

const BED_W = 303;
const BED_H = 120;
const BED_GAP = 12;
const GARDEN_X = 16;
const GARDEN_Y = 112;

export function layout() {
  const beds = [];
  for (let i = 0; i < 12; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    beds.push({
      x: GARDEN_X + col * (BED_W + BED_GAP),
      y: GARDEN_Y + row * (BED_H + BED_GAP),
      w: BED_W,
      h: BED_H,
    });
  }
  const packets = CROP_ORDER.map((key, i) => ({
    key,
    x: 28 + i * 66,
    y: 566,
    w: 60,
    h: 76,
  }));
  return {
    beds,
    packets,
    buyButton: { x: 28, y: 652, w: 200, h: 34 },
    sellButton: { x: 1044, y: 652, w: 216, h: 34 },
    tools: {
      can: { x: 584, y: 566, w: 92, h: 44 },
      compost: { x: 684, y: 566, w: 92, h: 44 },
      harvest: { x: 784, y: 566, w: 92, h: 44 },
    },
    endDay: { x: 584, y: 622, w: 292, h: 64 },
    calendar: { x: 16, y: 58, w: 1248, h: 46 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, state, t) {
  const season = seasonOf(state.day);
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, season.sky[0]);
  g.addColorStop(1, season.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 520);
  // Rain / storm streaks
  if (state.weather === 'rain' || state.weather === 'storm') {
    ctx.strokeStyle = state.weather === 'storm' ? 'rgba(70,90,160,0.75)' : 'rgba(90,120,200,0.55)';
    ctx.lineWidth = 2;
    const count = state.weather === 'storm' ? 70 : 42;
    for (let i = 0; i < count; i++) {
      const rx = (i * 97 + t * 260) % 1320 - 20;
      const ry = (i * 61 + t * 520) % 520;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
  // Snow in winter
  if (state.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 50; i++) {
      const sx = (i * 113 + t * 30) % 1300 - 10;
      const sy = (i * 77 + t * 60) % 520;
      ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(30,60,30,0.85)';
  roundRect(ctx, 12, 8, 1256, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunny Patch', 24, 38);
  const season = seasonOf(state.day);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Day ${state.day} / 28 — ${season.name}`, 260, 37);
  const w = WEATHER_INFO[state.weather];
  ctx.fillText(`${w.icon} ${w.label}`, 480, 37);
  ctx.fillText(`🪙 ${state.coins}`, 640, 37);
  ctx.fillText(`🌿 ${state.compost}`, 740, 37);
  const xp = xpIntoLevel(state.xp);
  ctx.fillText(`⭐ Lv ${state.level}`, 840, 37);
  // XP bar
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, 950, 22, 110, 14, 7); ctx.fill();
  if (xp.needed) {
    ctx.fillStyle = '#ffd60a';
    roundRect(ctx, 950, 22, 110 * (xp.into / xp.needed), 14, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#ffd60a';
    roundRect(ctx, 950, 22, 110, 14, 7); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'right';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`🎯 ${state.goal.target}× ${CROPS[state.goal.crop].name} +${state.goal.reward}🪙${state.goalDone ? ' ✓' : ''}`, 1248, 37);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, state) {
  const { x, y, w, h } = layout().calendar;
  const cellW = (w - 27 * 2) / 28;
  ctx.font = 'bold 13px sans-serif';
  for (let d = 1; d <= 28; d++) {
    const s = seasonOf(d);
    const cx = x + (d - 1) * (cellW + 2);
    ctx.fillStyle = s.colour;
    ctx.globalAlpha = d === state.day ? 1 : 0.45;
    roundRect(ctx, cx, y, cellW, h, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), cx + cellW / 2, y + 16);
    ctx.font = '13px sans-serif';
    ctx.fillText(weatherIconFor(d), cx + cellW / 2, y + 34);
    ctx.font = 'bold 13px sans-serif';
    if (d === state.day) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      roundRect(ctx, cx - 1, y - 1, cellW + 2, h + 2, 7); ctx.stroke();
    }
  }
  ctx.textAlign = 'left';
}

function weatherIconFor(day) {
  return WEATHER_INFO[weatherForDay(day)].icon;
}

function drawPlant(ctx, cropKey, stage, cx, baseY, scale) {
  const crop = CROPS[cropKey];
  const h = [8, 20, 36, 54, 68][stage] * scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#5b3a1a';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -3, 3.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    return;
  }
  if (cropKey === 'lettuce') {
    ctx.fillStyle = stage >= 4 ? '#8fd14f' : crop.leaf;
    for (const [dx, dy, r] of [[-12, -h * 0.4, 13], [12, -h * 0.4, 13], [0, -h * 0.6, 16], [-6, -h * 0.25, 11], [7, -h * 0.25, 11]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropKey === 'carrot') {
    // Feathery tops; ripe carrots show orange shoulders.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.moveTo(dx, 0); ctx.quadraticCurveTo(dx + 4, -h * 0.6, dx - 2, -h); ctx.stroke();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(-6, -4, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -3, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropKey === 'sunflower' || cropKey === 'corn') {
    // Tall stalk with leaves.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-12, -h * 0.45, 13, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -h * 0.6, 13, 6, 0.5, 0, Math.PI * 2); ctx.fill();
    if (cropKey === 'sunflower') {
      if (stage >= 3) {
        ctx.fillStyle = '#ffb703';
        ctx.beginPath(); ctx.arc(0, -h - 6, stage >= 4 ? 17 : 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7a4a12';
        ctx.beginPath(); ctx.arc(0, -h - 6, stage >= 4 ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (stage >= 3) {
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath(); ctx.ellipse(8, -h * 0.55, 6, 14, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.ellipse(8, -h * 0.55, 3, 11, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropKey === 'pumpkin') {
    // Sprawling vine; ripe pumpkins are big and orange.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, -2); ctx.quadraticCurveTo(0, -h * 0.5, 22, -4); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy] of [[-14, -h * 0.35], [4, -h * 0.5], [16, -h * 0.3]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(0, -10, stage >= 4 ? 20 : 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c25e00'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -22); ctx.stroke();
    }
  } else {
    // Bushy fruit crops: strawberry, blueberry, tomato.
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-13, -h * 0.35, 12], [13, -h * 0.35, 12], [0, -h * 0.55, 15], [-7, -h * 0.2, 10], [8, -h * 0.2, 10]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 3) {
      const dots = stage >= 4
        ? [[-14, -h * 0.4], [10, -h * 0.5], [0, -h * 0.3], [16, -h * 0.25], [-4, -h * 0.6]]
        : [[-8, -h * 0.4], [8, -h * 0.5]];
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of dots) { ctx.beginPath(); ctx.arc(dx, dy, stage >= 4 ? 5.5 : 3.5, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, bed, rect, index) {
  const { x, y, w, h } = rect;
  // Ripe beds glow gold.
  if (isRipe(bed)) {
    ctx.save();
    ctx.shadowColor = '#ffd60a'; ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffe9a8';
    roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 12); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = soilColour(bed.moisture);
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,10,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  // Soil furrows
  ctx.strokeStyle = 'rgba(60,35,10,0.25)';
  ctx.lineWidth = 1;
  for (const fy of [y + 34, y + 62, y + 90]) {
    ctx.beginPath(); ctx.moveTo(x + 10, fy); ctx.lineTo(x + w - 10, fy); ctx.stroke();
  }
  if (bed.crop) {
    const stage = stageOf(bed);
    drawPlant(ctx, bed.crop, stage, x + w / 2, y + h - 26, 1);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(CROPS[bed.crop].name, x + 10, y + 18);
    // In-season badge
    if (isInSeason(bed.crop, state.day)) {
      ctx.fillStyle = 'rgba(20,60,20,0.85)';
      const label = 'in season!';
      const tw = ctx.measureText(label).width;
      roundRect(ctx, x + w - tw - 18, y + 6, tw + 12, 18, 9); ctx.fill();
      ctx.fillStyle = '#c8f7a5';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(label, x + w - tw - 12, y + 19);
      ctx.font = 'bold 15px sans-serif';
    }
    if (bed.composted) {
      ctx.fillStyle = '#e8f5d0';
      ctx.fillText('🌿', x + w - 30, y + 40);
    }
    // Moisture bar
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, x + 10, y + h - 16, 110, 8, 4); ctx.fill();
    ctx.fillStyle = bed.moisture < 25 ? '#ff5252' : '#4fc3f7';
    roundRect(ctx, x + 10, y + h - 16, 110 * (bed.moisture / 100), 8, 4); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${Math.round(bed.moisture)}% ${moistureLabel(bed.moisture)}`, x + 126, y + h - 8);
    // Status callouts, on a dark pill so they read over any plant.
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    const status = isRipe(bed) ? '✦ RIPE! Click to harvest ✦' : isDry(bed) ? '💧 DRY — water me!' : null;
    if (status) {
      const sw = ctx.measureText(status).width;
      ctx.fillStyle = 'rgba(20,30,15,0.55)';
      roundRect(ctx, x + w / 2 - sw / 2 - 8, y + h - 40, sw + 16, 20, 10);
      ctx.fill();
      ctx.fillStyle = isRipe(bed) ? '#c8f7a5' : '#ffebee';
      ctx.fillText(status, x + w / 2, y + h - 25);
    }
    ctx.textAlign = 'left';
    // Pest
    if (bed.pest) {
      ctx.font = '34px sans-serif';
      ctx.fillText('🐛', x + w - 52, y + 52);
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#b71c1c';
      roundRect(ctx, x + w - 78, y + 56, 72, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#ffebee';
      ctx.fillText('PEST!', x + w - 72, y + 69);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Bed ${index + 1} — empty`, x + w / 2, y + h / 2 + 5);
    ctx.textAlign = 'left';
  }
}

function drawSeedShop(ctx, state) {
  const L = layout();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 16, 538, 548, 174, 12); ctx.fill();
  ctx.fillStyle = '#2e4a1e';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🌱 Seed inventory — click a packet to plant it', 28, 560);
  for (const p of L.packets) {
    const crop = CROPS[p.key];
    const locked = !isUnlocked(state, p.key);
    const selected = state.tool === `seed:${p.key}`;
    ctx.fillStyle = locked ? '#cfd8dc' : crop.leaf;
    roundRect(ctx, p.x, p.y, p.w, p.h, 8); ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4;
      roundRect(ctx, p.x - 2, p.y - 2, p.w + 4, p.h + 4, 10); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.name.slice(0, 9), p.x + p.w / 2, p.y + 15);
    ctx.font = '22px sans-serif';
    ctx.fillText(locked ? '🔒' : '🌱', p.x + p.w / 2, p.y + 42);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(locked ? `Lv${crop.unlock}` : `×${state.seeds[p.key]}`, p.x + p.w / 2, p.y + 62);
    ctx.font = '11px sans-serif';
    ctx.fillText(`${crop.seedCost}🪙`, p.x + p.w / 2, p.y + 73);
    ctx.textAlign = 'left';
  }
  const sel = CROPS[state.selectedSeed];
  ctx.fillStyle = state.coins >= sel.seedCost ? '#2e7d32' : '#9e9e9e';
  roundRect(ctx, L.buyButton.x, L.buyButton.y, L.buyButton.w, L.buyButton.h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`BUY 1 ${sel.name} seed — ${sel.seedCost} 🪙`, L.buyButton.x + 10, L.buyButton.y + 22);
  ctx.fillStyle = '#5d4037';
  ctx.font = '12px sans-serif';
  ctx.fillText('1–8 seeds · W can · C compost · H harvest', 240, L.buyButton.y + 22);
}

function drawTools(ctx, state) {
  const L = layout();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 572, 538, 316, 174, 12); ctx.fill();
  ctx.fillStyle = '#2e4a1e';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🧰 Tools in hand', 584, 560);
  const tools = [
    ['can', '💧 Can', state.tool === 'can'],
    ['compost', '🌿 Compost', state.tool === 'compost'],
    ['harvest', '🧺 Harvest', state.tool === 'harvest'],
  ];
  for (const [key, label, active] of tools) {
    const r = L.tools[key];
    ctx.fillStyle = active ? '#ffb703' : '#eceff1';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (active) { ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 3; roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke(); }
    ctx.fillStyle = active ? '#4e342e' : '#37474f';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, r.x + r.w / 2, r.y + 28);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = state.seasonDone ? '#9e9e9e' : '#1565c0';
  roundRect(ctx, L.endDay.x, L.endDay.y, L.endDay.w, L.endDay.h, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.seasonDone ? '☀ Season done!' : '🌙 END DAY  (Space)', L.endDay.x + L.endDay.w / 2, L.endDay.y + 41);
  ctx.textAlign = 'left';
}

function drawBasket(ctx, state) {
  const L = layout();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 900, 538, 364, 174, 12); ctx.fill();
  ctx.fillStyle = '#2e4a1e';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🧺 Harvest basket', 912, 560);
  let total = 0;
  let count = 0;
  const shortName = { lettuce: 'Lettuce', strawberry: 'Strawb.', blueberry: 'Blueb.', carrot: 'Carrot', tomato: 'Tomato', sunflower: 'Sunfl.', corn: 'Corn', pumpkin: 'Pumpkin' };
  CROP_ORDER.forEach((key, i) => {
    const n = state.harvest[key];
    total += n * CROPS[key].sellPrice;
    count += n;
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 908 + col * 87;
    const y = 570 + row * 36;
    ctx.fillStyle = n > 0 ? CROPS[key].fruit : '#bdbdbd';
    ctx.beginPath(); ctx.arc(x + 12, y + 12, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#37474f';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${shortName[key]} ×${n}`, x + 28, y + 16);
  });
  ctx.fillStyle = count > 0 ? '#2e7d32' : '#9e9e9e';
  roundRect(ctx, L.sellButton.x, L.sellButton.y, L.sellButton.w, L.sellButton.h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`SELL ALL · ${total} 🪙  (${count} crops)`, L.sellButton.x + 10, L.sellButton.y + 22);
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,20,0.9)';
  roundRect(ctx, 16, 506, 1248, 26, 8); ctx.fill();
  ctx.fillStyle = '#fffde7';
  ctx.font = '15px sans-serif';
  ctx.fillText(state.message, 28, 524);
}

function drawHand(ctx, state) {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  ctx.save();
  ctx.translate(x + 14, y - 10);
  if (state.tool === 'can') {
    // Watering can in hand, tilted, pouring.
    ctx.fillStyle = '#78909c';
    roundRect(ctx, -6, -8, 26, 20, 5); ctx.fill();
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(18, -4, 16, 5);
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-16, -12); ctx.lineTo(-14, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4fc3f7';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(34 + i * 3, 8 + i * 7, 2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.tool.startsWith('seed:')) {
    const crop = CROPS[state.selectedSeed];
    ctx.fillStyle = crop.leaf;
    roundRect(ctx, -12, -16, 24, 30, 4); ctx.fill();
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌱', 0, 6);
    ctx.fillStyle = 'rgba(20,40,20,0.85)';
    const label = crop.name;
    const tw = ctx.measureText(label).width;
    roundRect(ctx, -tw / 2 - 6, 18, tw + 12, 18, 9); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(label, 0, 31);
    ctx.textAlign = 'left';
  } else if (state.tool === 'compost') {
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8d6e63';
    ctx.font = '15px sans-serif';
    ctx.fillText('🌿', -8, 5);
  }
  ctx.restore();
}

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, state, t);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  const L = layout();
  state.beds.forEach((bed, i) => drawBed(ctx, state, bed, L.beds[i], i));
  drawMessage(ctx, state);
  drawSeedShop(ctx, state);
  drawTools(ctx, state);
  drawBasket(ctx, state);
  drawHand(ctx, state);
  if (state.seasonDone) {
    ctx.fillStyle = 'rgba(20,40,20,0.75)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻 Season Complete! 🌻', W / 2, 300);
    ctx.font = '24px sans-serif';
    ctx.fillText(`Harvested ${state.stats.harvested} crops · Level ${state.level} · ${state.coins} coins · ${state.stats.pestsShooed} pests shooed`, W / 2, 350);
    ctx.fillText('Press R to plant a new season', W / 2, 395);
    ctx.textAlign = 'left';
  }
}
