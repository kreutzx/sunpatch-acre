// SUNPATCH ACRE — mouse and keyboard input. The garden is a click game:
// the pointer picks beds and dock buttons; keys 1-6 choose a seed, W the
// watering can, H the harvest basket, Space ends the day early.

export const input = {
  mouseX: 0,
  mouseY: 0,
  click: null, // { x, y } for one frame after a mousedown
  pressed: new Set(),
};

export function bindInput(canvas) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', () => {
    input.click = { x: input.mouseX, y: input.mouseY };
    input.pressed.add('confirm');
  });
  addEventListener('keydown', (e) => {
    if (e.code.startsWith('Digit')) input.pressed.add(`seed${e.code.slice(5)}`);
    if (e.code === 'KeyW') input.pressed.add('water');
    if (e.code === 'KeyH') input.pressed.add('harvest');
    if (e.code === 'Space') { input.pressed.add('nextday'); e.preventDefault(); }
    if (e.code === 'Enter') input.pressed.add('confirm');
  });
}

export function wasPressed(name) {
  if (!input.pressed.has(name)) return false;
  input.pressed.delete(name);
  return true;
}

export function clearFrame() {
  input.click = null;
  input.pressed.clear();
}
