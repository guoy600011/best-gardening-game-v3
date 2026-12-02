// Meadowbrook Garden — hud: the top bar, the seed pouch, the basket.
// One clear job: everything the player reads — calendar, coins, inventories.

import {
  CROP_ORDER,
  CROPS,
  DAYS_PER_SEASON,
  HUD_H,
  LEFT_PANEL,
  RIGHT_PANEL,
  SEASON_GOAL,
  SEASONS,
} from './config.js';
import { basketValue, sellPrice } from './market.js';
import { seasonOf, seasonGoalMet, starCropOf } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, p, title) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.94)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, p.x + 14, p.y + 26);
}

// The season calendar: four season chips, each marked with the crop it
// boosts — the choice the season rewards, visible a season ahead — plus
// day pips under the current season.
export function drawCalendar(ctx, game) {
  const season = seasonOf(game);
  const cx = 430;
  const cy = 12;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, cx - 10, cy - 2, 500, 86, 12);
  ctx.fill();
  let x = cx;
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const current = i === game.seasonIndex;
    ctx.fillStyle = current ? s.accent : '#8a8a7a';
    roundRect(ctx, x, cy + 2, 108, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x + 54, cy + 19);
    // The crop this season boosts, star-marked under its chip; the current
    // season's star gets a gold pill so it reads at a glance.
    const star = CROPS[s.star];
    ctx.font = 'bold 11px sans-serif';
    if (current) {
      ctx.fillStyle = '#f2c14e';
      roundRect(ctx, x + 6, cy + 30, 96, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#7a5a00';
    } else {
      ctx.fillStyle = '#6a5a40';
    }
    ctx.fillText(`★ ${star.name} ×2`, x + 54, cy + 42);
    // Day pips under the current season.
    if (current) {
      for (let d = 0; d < DAYS_PER_SEASON; d++) {
        ctx.fillStyle = d < game.day ? '#ffe27a' : 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(x + 12 + d * 14, cy + 56, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    x += 118;
  }
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Year ${game.year} · Day ${game.day}/${DAYS_PER_SEASON}`, cx, cy + 78);
}

export function drawHud(ctx, game) {
  const season = seasonOf(game);
  // Top bar.
  ctx.fillStyle = '#2f4a2a';
  ctx.fillRect(0, 0, 1280, HUD_H);
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Meadowbrook Garden', 16, 28);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('plant · water · harvest', 16, 50);
  // Coins.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(296, 30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87c1f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7a5a00';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('C', 296, 35);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${game.coins}`, 316, 38);
  // Season goal progress.
  const goalW = 130;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 940, 22, goalW, 16, 8);
  ctx.fill();
  ctx.fillStyle = seasonGoalMet(game) ? '#7ed67a' : '#ffe27a';
  roundRect(ctx, 940, 22, Math.max(8, (goalW * Math.min(1, game.seasonEarned / SEASON_GOAL))), 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Goal ${game.seasonEarned}/${SEASON_GOAL}`, 940, 54);
  // Weather (right-aligned so nothing runs off the edge).
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(game.weather === 'rainy' ? 'Rain — free watering!' : 'Sunny today', 1264, 30);
  // Season bonus, as a gold pill the eye lands on: the star crop, its
  // doubled price, and the 2× — the season's reward, on the HUD.
  const star = starCropOf(game);
  ctx.fillStyle = '#f2c14e';
  roundRect(ctx, 1078, 38, 186, 24, 12);
  ctx.fill();
  ctx.strokeStyle = '#a87c1f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7a5a00';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`★ ${star.name} ×2 · ${sellPrice(game, star.id)}c`, 1171, 55);
  drawCalendar(ctx, game);
}

export function drawSeedPouch(ctx, game) {
  const p = LEFT_PANEL;
  panel(ctx, p, 'Seed Pouch  (keys 1–4)');
  let y = p.y + 52;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = game.selected === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, p.x + 10, y, p.w - 20, 62, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e9a13b' : '#d8c9a0';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    // Crop swatch.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(p.x + 32, y + 31, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(p.x + 32, y + 18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3520';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    // The season's star crop gets a gold star after its name.
    const price = sellPrice(game, id);
    const star = seasonOf(game).star === id;
    ctx.fillText(crop.name, p.x + 52, y + 24);
    if (star) {
      const nameW = ctx.measureText(crop.name).width;
      ctx.fillStyle = '#e9a13b';
      ctx.fillText('★', p.x + 52 + nameW + 3, y + 24);
    }
    // Payoff schedule, with the season's boost priced in: the star crop
    // shows its doubled sell price, gold and bold, so the choice between
    // a quick cheap crop and the season's rewarded one reads in the pouch.
    ctx.font = star ? 'bold 13px sans-serif' : '13px sans-serif';
    ctx.fillStyle = star ? '#a87c1f' : '#6a5a40';
    ctx.fillText(`${crop.days}d · sells ${price}c`, p.x + 52, y + 44);
    ctx.fillStyle = '#4a3520';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${game.seeds[id] ?? 0}`, p.x + p.w - 18, y + 24);
    // Buy button, bottom-right of the row.
    ctx.fillStyle = '#4c8a3f';
    roundRect(ctx, p.x + p.w - 76, y + 34, 62, 20, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`BUY ${crop.seedCost}c`, p.x + p.w - 45, y + 48);
    y += 70;
  }
  // Watering can level.
  const cy = y + 8;
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Watering Can  (Q)', p.x + 14, cy);
  ctx.fillStyle = '#d8e8f2';
  roundRect(ctx, p.x + 14, cy + 10, p.w - 28, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#3f8fb3';
  roundRect(ctx, p.x + 14, cy + 10, Math.max(8, ((p.w - 28) * game.water) / 100), 16, 8);
  ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.font = '13px sans-serif';
  ctx.fillText(`${game.water}% — click the pond to refill`, p.x + 14, cy + 44);
  // Soil moisture, in one line: dark soil is still wet from yesterday.
  ctx.fillStyle = '#3f6d8f';
  ctx.font = '12px sans-serif';
  ctx.fillText('Dark soil is moist till tomorrow.', p.x + 14, cy + 62);
  // Hints.
  ctx.fillStyle = '#6a5a40';
  ctx.font = '13px sans-serif';
  ctx.fillText('Click a seed, then a bed to plant.', p.x + 14, p.y + p.h - 64);
  ctx.fillText('Q takes the can. Space ends the day.', p.x + 14, p.y + p.h - 44);
  ctx.fillText('Arrows walk the gardener. M mutes.', p.x + 14, p.y + p.h - 24);
}

export function drawBasket(ctx, game) {
  const p = RIGHT_PANEL;
  panel(ctx, p, 'Harvest Basket');
  let y = p.y + 52;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const price = sellPrice(game, id);
    const star = seasonOf(game).star === id;
    ctx.fillStyle = '#fff';
    roundRect(ctx, p.x + 10, y, p.w - 20, 52, 10);
    ctx.fill();
    ctx.strokeStyle = '#d8c9a0';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(p.x + 30, y + 26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3520';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name + (star ? ' ★' : ''), p.x + 50, y + 22);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#6a5a40';
    ctx.fillText(`sells ${price}c each`, p.x + 50, y + 42);
    ctx.fillStyle = '#4a3520';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${game.harvest[id] ?? 0}`, p.x + p.w - 18, y + 32);
    y += 60;
  }
  // Sell all button.
  ctx.fillStyle = '#e9a13b';
  roundRect(ctx, p.x + 16, p.y + 496, p.w - 32, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Sell All  (${basketValue(game)}c)`, p.x + p.w / 2, p.y + 529);
  // End day button.
  ctx.fillStyle = '#4c8a3f';
  roundRect(ctx, p.x + 16, p.y + 556, p.w - 32, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('End Day  (Space)', p.x + p.w / 2, p.y + 589);
}

export function drawMessage(ctx, game) {
  ctx.fillStyle = 'rgba(40, 50, 30, 0.8)';
  roundRect(ctx, 240, 748, 800, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.message, 640, 772);
}
