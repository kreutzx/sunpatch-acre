// SUNPATCH ACRE — synthesized sound: soft plucks and splashes from
// WebAudio oscillators, no audio files. The context starts lazily on
// the first click, as browsers require a user gesture for audio.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, seconds, type, volume, slideTo) {
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds);
}

export const sfx = {
  plant() { tone(300, 0.12, 'sine', 0.12, 180); },
  water() { tone(900, 0.22, 'sine', 0.06, 300); },
  harvest() { tone(520, 0.16, 'triangle', 0.12, 880); },
  coin() { tone(1180, 0.1, 'square', 0.05, 1560); },
  rain() { tone(500, 0.5, 'sine', 0.03, 240); },
  newDay() { tone(392, 0.24, 'sine', 0.08, 523); },
  festival() { tone(523, 0.4, 'triangle', 0.1, 784); },
};
