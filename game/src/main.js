// SUNPATCH ACRE — the game itself: the frame loop, click routing (beds,
// tools, seed chips), the day clock, and the screens (title, the garden,
// the harvest festival). Modules: config (the crop registry), input,
// audio (synth), garden (the simulation), render (all drawing), shots
// (screenshot staging for the maker).

import { ARENA, CROP_KEYS, GRID } from './config.js';
import { bindInput, input, wasPressed, clearFrame } from './input.js';
import { sfx } from './audio.js';
import { makeGarden, stepGarden, advanceDay, tendBed } from './garden.js';
import { drawBackdrop, drawBed, drawCanInHand, drawDock, drawFestival, drawHud, drawTitle } from './render.js';
import { shotScene, stageScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let garden = makeGarden(20261201);
let started = false;

function bedAt(x, y) {
  return garden.beds.find((b) => x >= b.x && x <= b.x + GRID.bedW && y >= b.y && y <= b.y + GRID.bedH) ?? null;
}

/** Route one click: dock tools and seed chips first, then the beds. */
function handleClick(x, y) {
  const dockTop = ARENA.height - ARENA.dockHeight;
  if (y >= dockTop) {
    if (y <= dockTop + 50) {
      const tools = [[26, 'seed'], [150, 'water'], [292, 'harvest']];
      for (const [tx, id] of tools) {
        if (x >= tx && x <= tx + 116) { garden.tool = id; return; }
      }
      CROP_KEYS.forEach((kind, i) => {
        const cx = 440 + i * 104;
        if (x >= cx && x <= cx + 96) {
          garden.tool = 'seed';
          garden.selectedSeed = kind;
        }
      });
    }
    return;
  }
  const bed = bedAt(x, y);
  if (bed) {
    const sound = tendBed(garden, bed);
    if (sound && sfx[sound]) sfx[sound]();
  }
}

function handleKeys() {
  CROP_KEYS.forEach((kind, i) => {
    if (wasPressed(`seed${i + 1}`)) {
      garden.tool = 'seed';
      garden.selectedSeed = kind;
    }
  });
  if (wasPressed('water')) garden.tool = 'water';
  if (wasPressed('harvest')) garden.tool = 'harvest';
  if (wasPressed('nextday')) {
    const event = advanceDay(garden);
    if (event && sfx[event]) sfx[event]();
  }
}

function draw() {
  drawBackdrop(ctx, garden);
  const hovered = started && !garden.yearOver ? bedAt(input.mouseX, input.mouseY) : null;
  for (const bed of garden.beds) drawBed(ctx, bed, bed === hovered);
  drawHud(ctx, garden);
  drawDock(ctx, garden);
  if (garden.tool === 'water' && started && !garden.yearOver) {
    const at = garden.canAt ?? { x: input.mouseX, y: input.mouseY };
    drawCanInHand(ctx, at.x, at.y);
  }
  if (!started) drawTitle(ctx, garden);
  if (garden.yearOver) drawFestival(ctx, garden);
}

let lastTime = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  if (!started) {
    garden.dayTime += dt; // the title's blink clock
    if (input.click || wasPressed('confirm')) {
      started = true;
      garden = makeGarden(20261201);
    }
  } else if (garden.yearOver) {
    if (input.click || wasPressed('confirm')) {
      garden = makeGarden((Math.random() * 1e9) >>> 0);
    }
  } else {
    handleKeys();
    if (input.click) handleClick(input.click.x, input.click.y);
    const event = stepGarden(garden, dt);
    if (event && sfx[event]) sfx[event]();
  }
  clearFrame();
  draw();
  requestAnimationFrame(frame);
}

// Screenshot mode: stage one scene, draw it once, and say so in the title.
const scene = shotScene();
bindInput(canvas);
if (scene) {
  started = true;
  stageScene(garden, scene);
  draw();
  document.title = `shot-ready:${scene}`;
} else {
  requestAnimationFrame(frame);
}
