// SUNPATCH ACRE — screenshot staging. With ?shot=<scene> the game
// builds one frozen, fully-populated garden instead of starting the
// loop, so the maker's screenshots are real renders of the game's own
// code:
//   spring   — Spring day 9: beds at every growth stage, can in hand
//   harvest  — Summer day 17: ripe vines ready, basket filling up
//   autumn   — Autumn day 21: pumpkins ripe under an amber sky
// Each scene ends by setting document.title to "shot-ready:<scene>".

import { CROPS } from './config.js';

export function shotScene() {
  const params = new URLSearchParams(location.search);
  return params.get('shot');
}

function plant(garden, index, kind, growth, watered) {
  garden.beds[index].crop = { kind, growth, watered };
}

/** Fill a fresh garden with the named scene's year. */
export function stageScene(garden, scene) {
  if (scene === 'spring') {
    garden.day = 9;
    garden.seasonIndex = 0;
    garden.coins = 63;
    garden.weather = 'sunny';
    garden.tool = 'water';
    plant(garden, 0, 'carrot', 0.1, true);
    plant(garden, 1, 'carrot', 0.45, true);
    plant(garden, 2, 'tomato', 0.3, false);
    plant(garden, 4, 'carrot', 1, true);
    plant(garden, 5, 'tomato', 0.75, true);
    plant(garden, 6, 'sunflower', 0.15, false);
    plant(garden, 9, 'tomato', 0.55, true);
    plant(garden, 10, 'carrot', 0.8, false);
    garden.seeds = { carrot: 2, tomato: 3, pumpkin: 0, sunflower: 1, melon: 0, chili: 0 };
    garden.basket = { carrot: 2, tomato: 0, pumpkin: 0, sunflower: 0, melon: 0, chili: 0 };
    garden.harvestedValue = 18;
    garden.message = 'Day 9 of Spring: the first carrots are ripe — the tomatoes want water.';
    garden.canAt = { x: 700, y: 330 };
  } else if (scene === 'harvest') {
    garden.day = 17;
    garden.seasonIndex = 1;
    garden.coins = 148;
    garden.weather = 'sunny';
    garden.tool = 'harvest';
    plant(garden, 0, 'tomato', 1, true);
    plant(garden, 1, 'tomato', 1, true);
    plant(garden, 2, 'sunflower', 1, true);
    plant(garden, 3, 'chili', 0.7, true);
    plant(garden, 4, 'melon', 0.5, true);
    plant(garden, 5, 'pumpkin', 0.35, false);
    plant(garden, 6, 'tomato', 0.85, true);
    plant(garden, 8, 'sunflower', 0.6, true);
    plant(garden, 9, 'chili', 1, true);
    garden.seeds = { carrot: 0, tomato: 1, pumpkin: 2, sunflower: 0, melon: 1, chili: 2 };
    garden.basket = { carrot: 2, tomato: 4, pumpkin: 0, sunflower: 1, melon: 0, chili: 0 };
    garden.harvestedValue = 96;
    garden.message = 'Day 17 of Summer: tomatoes and sunflowers ripe — bring the basket!';
  } else if (scene === 'autumn') {
    garden.day = 21;
    garden.seasonIndex = 2;
    garden.coins = 342;
    garden.weather = 'cloudy';
    garden.tool = 'seed';
    garden.selectedSeed = 'pumpkin';
    plant(garden, 0, 'pumpkin', 1, true);
    plant(garden, 1, 'pumpkin', 1, true);
    plant(garden, 2, 'chili', 1, true);
    plant(garden, 4, 'carrot', 0.65, true);
    plant(garden, 5, 'pumpkin', 0.8, true);
    plant(garden, 6, 'carrot', 0.3, false);
    plant(garden, 9, 'chili', 0.5, true);
    plant(garden, 10, 'pumpkin', 0.45, true);
    garden.seeds = { carrot: 3, tomato: 0, pumpkin: 1, sunflower: 0, melon: 0, chili: 1 };
    garden.basket = { carrot: 5, tomato: 6, pumpkin: 2, sunflower: 3, melon: 1, chili: 2 };
    garden.harvestedValue = 388;
    garden.message = 'Day 21 of Autumn: pumpkin season — the festival is six weeks away.';
  }
}
