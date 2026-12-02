// SUNPATCH ACRE — the garden's registry: the plot grid, the six crops
// with their seasons, growth times and prices, and the year calendar.
// Balancing the game means editing this file; garden.js reads it all.

export const ARENA = { width: 1280, height: 720, hudHeight: 64, dockHeight: 96 };

export const GRID = { cols: 4, rows: 3, bedW: 218, bedH: 128, gapX: 26, gapY: 22, top: 108, left: 56 };

// The year: four seasons of 28 days; a day lasts DAY_SECONDS of play.
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 28;
export const DAY_SECONDS = 18;
export const START_COINS = 40;
export const YEAR_GOAL = 600; // coins of harvest value for a golden year

// Growth stages every crop walks: seed, sprout, growing, ripe.
export const STAGES = ['seed', 'sprout', 'growing', 'ripe'];

// The crop registry. growSeconds is the watered growing time from seed
// to ripe; a dry crop waits. Seasons list when a crop may be planted.
export const CROPS = {
  carrot: { name: 'Carrot', seedCost: 3, sellPrice: 9, growSeconds: 26, seasons: ['Spring', 'Autumn'], leaf: '#4d9b47', fruit: '#f08a2d', shape: 'root' },
  tomato: { name: 'Tomato', seedCost: 5, sellPrice: 16, growSeconds: 38, seasons: ['Spring', 'Summer'], leaf: '#3f8f3a', fruit: '#e23b2e', shape: 'vine' },
  pumpkin: { name: 'Pumpkin', seedCost: 7, sellPrice: 26, growSeconds: 52, seasons: ['Summer', 'Autumn'], leaf: '#5da24e', fruit: '#ef7d1a', shape: 'gourd' },
  sunflower: { name: 'Sunflower', seedCost: 4, sellPrice: 13, growSeconds: 34, seasons: ['Summer'], leaf: '#4d9b47', fruit: '#ffd83d', shape: 'stalk' },
  melon: { name: 'Melon', seedCost: 8, sellPrice: 30, growSeconds: 58, seasons: ['Summer'], leaf: '#67b25e', fruit: '#8fd45e', shape: 'gourd' },
  chili: { name: 'Chili', seedCost: 5, sellPrice: 18, growSeconds: 40, seasons: ['Summer', 'Autumn'], leaf: '#3f8f3a', fruit: '#d92626', shape: 'bush' },
};

export const CROP_KEYS = Object.keys(CROPS);

// Weather: most days are sunny; rain waters every bed for free.
export const WEATHER = ['sunny', 'sunny', 'sunny', 'cloudy', 'rain'];
