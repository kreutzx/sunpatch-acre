// SUNPATCH ACRE — the garden simulation: beds, planting, watering,
// growth, harvest, weather and the turning year. Pure state and rules;
// render.js draws what this module decides, main.js feeds it clicks.

import { CROPS, DAYS_PER_SEASON, DAY_SECONDS, GRID, SEASONS, START_COINS, WEATHER } from './config.js';

export function makeBed(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    index,
    x: GRID.left + col * (GRID.bedW + GRID.gapX),
    y: GRID.top + row * (GRID.bedH + GRID.gapY),
    crop: null, // { kind, growth 0..1, watered }
  };
}

export function makeGarden(seed) {
  const beds = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i++) beds.push(makeBed(i));
  return {
    beds,
    coins: START_COINS,
    day: 1, // day of the current season, 1..28
    seasonIndex: 0,
    dayTime: 0, // seconds into the current day
    weather: 'sunny',
    seeds: { carrot: 4, tomato: 2, pumpkin: 0, sunflower: 2, melon: 0, chili: 0 },
    basket: { carrot: 0, tomato: 0, pumpkin: 0, sunflower: 0, melon: 0, chili: 0 },
    harvestedValue: 0, // lifetime coins earned from the basket
    rng: seed >>> 0,
    tool: 'seed', // seed | water | harvest
    selectedSeed: 'carrot',
    message: 'Spring is here. Plant your first beds!',
    yearOver: false,
  };
}

function rand(garden) {
  garden.rng = (garden.rng * 1664525 + 1013904223) >>> 0;
  return garden.rng / 4294967296;
}

export function seasonOf(garden) {
  return SEASONS[garden.seasonIndex];
}

export function stageOf(crop) {
  if (!crop) return null;
  if (crop.growth >= 1) return 'ripe';
  if (crop.growth >= 0.62) return 'growing';
  if (crop.growth >= 0.25) return 'sprout';
  return 'seed';
}

/** Click a bed with the current tool. Returns a sound key or null. */
export function tendBed(garden, bed) {
  if (garden.tool === 'seed') {
    if (bed.crop) { garden.message = 'That bed is taken — harvest or wait for it to ripen.'; return null; }
    const kind = garden.selectedSeed;
    const spec = CROPS[kind];
    if (!spec.seasons.includes(seasonOf(garden))) {
      garden.message = `${spec.name} will not grow in ${seasonOf(garden)}. Pick a crop for this season.`;
      return null;
    }
    if (garden.seeds[kind] <= 0) {
      if (garden.coins < spec.seedCost) { garden.message = `No ${spec.name} seeds left, and not enough coins to buy one.`; return null; }
      garden.coins -= spec.seedCost; // the dock shop restocks at seed price
    } else {
      garden.seeds[kind] -= 1;
    }
    bed.crop = { kind, growth: 0, watered: false };
    garden.message = `${spec.name} planted. It needs water to grow.`;
    return 'plant';
  }
  if (garden.tool === 'water') {
    if (!bed.crop) { garden.message = 'Nothing grows there yet — plant a seed first.'; return null; }
    if (bed.crop.watered) { garden.message = 'Already watered today. It will drink overnight.'; return null; }
    bed.crop.watered = true;
    garden.message = 'Watered. Growth happens while the crop is watered.';
    return 'water';
  }
  // harvest tool
  if (!bed.crop) { garden.message = 'An empty bed. Plant something with a seed.'; return null; }
  if (stageOf(bed.crop) !== 'ripe') { garden.message = 'Not ripe yet — give it water and time.'; return null; }
  const kind = bed.crop.kind;
  garden.basket[kind] += 1;
  garden.coins += CROPS[kind].sellPrice;
  garden.harvestedValue += CROPS[kind].sellPrice;
  garden.message = `Harvested a ${CROPS[kind].name}: +${CROPS[kind].sellPrice} coins into the basket.`;
  bed.crop = null;
  return 'harvest';
}

/** Advance the simulation dt seconds: growth, then the day's turning. */
export function stepGarden(garden, dt) {
  if (garden.yearOver) return null;
  for (const bed of garden.beds) {
    if (bed.crop && bed.crop.watered && bed.crop.growth < 1) {
      bed.crop.growth = Math.min(1, bed.crop.growth + dt / CROPS[bed.crop.kind].growSeconds);
    }
  }
  garden.dayTime += dt;
  if (garden.dayTime < DAY_SECONDS) return null;
  garden.dayTime = 0;
  return advanceDay(garden);
}

/** One day passes: crops drink their water, weather rolls, calendar turns. */
export function advanceDay(garden) {
  for (const bed of garden.beds) if (bed.crop) bed.crop.watered = false;
  garden.day += 1;
  if (garden.day > DAYS_PER_SEASON) {
    garden.day = 1;
    garden.seasonIndex += 1;
    if (garden.seasonIndex >= SEASONS.length) {
      garden.yearOver = true;
      return 'festival';
    }
  }
  garden.weather = WEATHER[Math.floor(rand(garden) * WEATHER.length)];
  if (garden.weather === 'rain') {
    for (const bed of garden.beds) if (bed.crop) bed.crop.watered = true;
    garden.message = `Day ${garden.day} of ${seasonOf(garden)}: rain! Every bed is watered for free.`;
    return 'rain';
  }
  garden.message = `Day ${garden.day} of ${seasonOf(garden)}: ${garden.weather}. Tend your beds.`;
  return 'newDay';
}
