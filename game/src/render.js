// SUNPATCH ACRE — all drawing. Procedural canvas art, no image assets:
// tilled beds with furrows, each crop drawn at its growth stage (seed
// dots, sprouts, leafy growth, ripe fruit in the crop's own shape), a
// season-tinted sky band, the HUD with coins and the season calendar,
// and the bottom dock with the seed inventory, tools and harvest basket.

import { ARENA, CROPS, CROP_KEYS, DAYS_PER_SEASON, GRID, SEASONS, YEAR_GOAL } from './config.js';
import { seasonOf, stageOf } from './garden.js';

const FONT = '"Segoe UI", system-ui, sans-serif';

const SEASON_SKY = { Spring: '#a8d98a', Summer: '#8fd0e8', Autumn: '#e8b06a', Winter: '#cfd8e2' };
const SEASON_GRASS = { Spring: '#79a85b', Summer: '#6da352', Autumn: '#a8894a', Winter: '#b9c4bb' };

function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawBackdrop(ctx, garden) {
  const season = seasonOf(garden);
  ctx.fillStyle = SEASON_GRASS[season];
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.fillStyle = SEASON_SKY[season];
  ctx.fillRect(0, ARENA.hudHeight, ARENA.width, 30);
  // a fence line along the top of the plot
  ctx.fillStyle = '#8a6a44';
  for (let x = 20; x < ARENA.width - 20; x += 46) ctx.fillRect(x, ARENA.hudHeight + 8, 7, 22);
  ctx.fillRect(12, ARENA.hudHeight + 16, ARENA.width - 24, 5);
  if (garden.weather === 'rain') {
    ctx.strokeStyle = 'rgba(220, 240, 255, .55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      const x = (i * 89) % ARENA.width;
      const y = (i * 61 + 90) % 480 + 80;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  }
}

function drawCrop(ctx, bed) {
  const crop = bed.crop;
  const spec = CROPS[crop.kind];
  const stage = stageOf(crop);
  const cx = bed.x + GRID.bedW / 2;
  const cy = bed.y + GRID.bedH / 2 + 8;
  if (stage === 'seed') {
    ctx.fillStyle = '#3a2a18';
    for (const [dx, dy] of [[-52, -8], [0, 4], [52, -8], [-26, 16], [26, 16]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (stage === 'sprout') {
    ctx.strokeStyle = spec.leaf;
    ctx.lineWidth = 3;
    for (const dx of [-52, 0, 52]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, cy + 14); ctx.lineTo(cx + dx, cy - 8); ctx.stroke();
      ctx.fillStyle = spec.leaf;
      ctx.beginPath(); ctx.arc(cx + dx - 6, cy - 10, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + dx + 6, cy - 10, 6, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const ripe = stage === 'ripe';
  const h = ripe ? 46 : 30;
  // leafy body
  ctx.fillStyle = spec.leaf;
  for (const dx of [-58, -20, 20, 58]) {
    ctx.beginPath(); ctx.arc(cx + dx, cy + 6, ripe ? 24 : 17, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#35702e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy + 20 - h); ctx.stroke();
  if (!ripe) return;
  // ripe fruit, in the crop's own shape
  ctx.fillStyle = spec.fruit;
  if (spec.shape === 'root') {
    for (const dx of [-40, 0, 40]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx - 8, cy + 2);
      ctx.lineTo(cx + dx + 8, cy + 2);
      ctx.lineTo(cx + dx, cy + 26);
      ctx.closePath(); ctx.fill();
    }
  } else if (spec.shape === 'gourd') {
    ctx.beginPath(); ctx.arc(cx - 26, cy + 12, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 26, cy + 12, 17, 0, Math.PI * 2); ctx.fill();
  } else if (spec.shape === 'stalk') {
    ctx.beginPath(); ctx.arc(cx, cy - 34, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a1d';
    ctx.beginPath(); ctx.arc(cx, cy - 34, 7, 0, Math.PI * 2); ctx.fill();
  } else { // vine and bush: clusters of round fruit
    for (const [dx, dy] of [[-44, -6], [-8, -20], [28, -8], [48, 8], [-28, 10]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 9, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawBed(ctx, bed, hovered) {
  // soil
  ctx.fillStyle = bed.crop && bed.crop.watered ? '#5d4126' : '#7a5a36';
  ctx.beginPath();
  ctx.roundRect(bed.x, bed.y, GRID.bedW, GRID.bedH, 12);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffe9a8' : '#4a341e';
  ctx.lineWidth = hovered ? 4 : 2;
  ctx.stroke();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(bed.x + 12, bed.y + i * (GRID.bedH / 4));
    ctx.lineTo(bed.x + GRID.bedW - 12, bed.y + i * (GRID.bedH / 4));
    ctx.stroke();
  }
  if (bed.crop) {
    drawCrop(ctx, bed);
    // thirsty marker: a pale droplet outline over a dry growing crop
    if (!bed.crop.watered && stageOf(bed.crop) !== 'ripe') {
      text(ctx, '💧', bed.x + GRID.bedW - 24, bed.y + 22, 17, '#bcd8ff', 'center');
    }
    if (stageOf(bed.crop) === 'ripe') {
      text(ctx, 'RIPE', bed.x + GRID.bedW / 2, bed.y + 16, 13, '#ffe9a8', 'center', 800);
    }
  } else {
    text(ctx, 'empty bed', bed.x + GRID.bedW / 2, bed.y + GRID.bedH / 2, 14, 'rgba(255,255,255,.4)', 'center', 600);
  }
}

/** The HUD: coins and season at the left, the season calendar centre,
 *  the year's harvest goal at the right. */
export function drawHud(ctx, garden) {
  ctx.fillStyle = 'rgba(24, 36, 16, .92)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.hudHeight);
  text(ctx, `🪙 ${garden.coins}`, 26, 32, 25, '#ffd83d');
  text(ctx, `${seasonOf(garden)} · Day ${garden.day}/${DAYS_PER_SEASON}`, 170, 32, 21, '#ffffff');
  text(ctx, garden.weather === 'rain' ? '🌧 rain' : garden.weather === 'cloudy' ? '☁ cloudy' : '☀ sunny', 470, 32, 17, '#cfe4ff');
  // calendar: four season blocks, days filling in
  const calX = 640;
  const blockW = 26;
  SEASONS.forEach((name, i) => {
    const x = calX + i * (blockW * 3 + 16);
    ctx.fillStyle = i === garden.seasonIndex ? '#ffd83d' : 'rgba(255,255,255,.25)';
    ctx.fillRect(x, 14, blockW * 3, 10);
    if (i < garden.seasonIndex) ctx.fillRect(x, 14, blockW * 3, 10);
    if (i === garden.seasonIndex) {
      ctx.fillStyle = '#79a85b';
      ctx.fillRect(x, 14, (blockW * 3) * (garden.day / DAYS_PER_SEASON), 10);
    }
    text(ctx, name.slice(0, 3).toUpperCase(), x + blockW * 1.5, 40, 10, '#cfe4ff', 'center', 600);
  });
  text(ctx, `HARVESTED 🪙 ${garden.harvestedValue} / ${YEAR_GOAL}`, ARENA.width - 26, 32, 18, '#ffd83d', 'right');
}

/** The bottom dock: tools, the seed inventory with counts and prices,
 *  and the harvest basket with its counts. */
export function drawDock(ctx, garden) {
  const top = ARENA.height - ARENA.dockHeight;
  ctx.fillStyle = 'rgba(24, 36, 16, .94)';
  ctx.fillRect(0, top, ARENA.width, ARENA.dockHeight);
  // tools
  const tools = [
    { id: 'seed', label: '🌱 Plant', x: 26 },
    { id: 'water', label: '💧 Water (W)', x: 150 },
    { id: 'harvest', label: '🧺 Harvest (H)', x: 292 },
  ];
  for (const tool of tools) {
    const active = garden.tool === tool.id;
    ctx.fillStyle = active ? '#ffd83d' : 'rgba(255,255,255,.14)';
    ctx.beginPath(); ctx.roundRect(tool.x, top + 14, 116, 36, 8); ctx.fill();
    text(ctx, tool.label, tool.x + 58, top + 32, 14, active ? '#243014' : '#ffffff', 'center', 700);
  }
  // seed inventory: one chip per crop — name, seeds in hand, price, key
  CROP_KEYS.forEach((kind, i) => {
    const spec = CROPS[kind];
    const x = 440 + i * 104;
    const active = garden.tool === 'seed' && garden.selectedSeed === kind;
    const inSeason = spec.seasons.includes(seasonOf(garden));
    ctx.fillStyle = active ? '#ffd83d' : 'rgba(255,255,255,.10)';
    ctx.beginPath(); ctx.roundRect(x, top + 10, 96, 50, 8); ctx.fill();
    ctx.fillStyle = spec.fruit;
    ctx.beginPath(); ctx.arc(x + 14, top + 24, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, spec.name, x + 26, top + 24, 12.5, active ? '#243014' : '#ffffff', 'left', 700);
    text(ctx, `×${garden.seeds[kind]} · 🪙${spec.seedCost}${inSeason ? '' : ' ✕'}`, x + 8, top + 46, 11, active ? '#243014' : '#cfe4ff', 'left', 600);
    text(ctx, `${i + 1}`, x + 88, top + 24, 10, active ? '#243014' : '#8fa8d8', 'center', 600);
  });
  // basket counts, right side, second row
  const basketLine = CROP_KEYS.map((k) => `${CROPS[k].name} ${garden.basket[k]}`).join(' · ');
  text(ctx, `🧺 ${basketLine}`, ARENA.width - 26, top + 78, 13, '#ffd83d', 'right', 600);
  text(ctx, garden.message, 26, top + 78, 14.5, '#e8f5d8', 'left', 600);
}

/** The watering can that rides the pointer while the water tool is up. */
export function drawCanInHand(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7ad0ff';
  ctx.beginPath(); ctx.roundRect(-6, -20, 30, 22, 5); ctx.fill();
  ctx.strokeStyle = '#7ad0ff';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(22, -12); ctx.lineTo(38, 2); ctx.stroke();
  ctx.fillStyle = '#bcd8ff';
  for (const [dx, dy] of [[36, 10], [42, 16], [30, 16]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawTitle(ctx, garden) {
  ctx.fillStyle = 'rgba(20, 32, 12, .55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  text(ctx, 'SUNPATCH ACRE', ARENA.width / 2, 226, 84, '#ffd83d', 'center', 800);
  text(ctx, 'A year in a small garden: sow, water, harvest — chase a golden year of 600 coins.', ARENA.width / 2, 300, 20, '#ffffff', 'center', 500);
  text(ctx, 'Click a bed to plant · W waters · H harvests · Space skips to tomorrow', ARENA.width / 2, 356, 18, '#e8f5d8', 'center', 500);
  text(ctx, 'Crops only grow while watered, and each has its season — rain waters everything free.', ARENA.width / 2, 388, 18, '#e8f5d8', 'center', 500);
  if (Math.floor(garden.dayTime * 2) % 2 === 0) {
    text(ctx, 'CLICK TO START GARDENING', ARENA.width / 2, 480, 26, '#6ef0c8', 'center', 800);
  }
}

export function drawFestival(ctx, garden) {
  ctx.fillStyle = 'rgba(20, 32, 12, .72)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  const golden = garden.harvestedValue >= YEAR_GOAL;
  text(ctx, golden ? '🌻 A GOLDEN YEAR! 🌻' : 'THE HARVEST FESTIVAL', ARENA.width / 2, 216, 54, '#ffd83d', 'center', 800);
  text(ctx, `Your basket earned 🪙 ${garden.harvestedValue} this year`, ARENA.width / 2, 292, 30, '#ffffff', 'center', 800);
  const line = CROP_KEYS.map((k) => `${CROPS[k].name} ×${garden.basket[k]}`).join('   ');
  text(ctx, line, ARENA.width / 2, 348, 20, '#e8f5d8', 'center', 600);
  text(ctx, golden ? 'The acre has never looked better. The village eats well this winter.' : `Short of the ${YEAR_GOAL}-coin golden year — plant earlier, water daily, chase the dear crops.`, ARENA.width / 2, 398, 18, '#cfe4ff', 'center', 500);
  text(ctx, 'CLICK TO GARDEN ANOTHER YEAR', ARENA.width / 2, 480, 22, '#6ef0c8', 'center', 800);
}
