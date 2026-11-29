// Boot and the fixed-step loop: title, play, breathing cue, goodnight.
// One job: run the session and keep its screens in order.
import { World } from './world.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { Sound } from './sound.js';
import { Breath } from './breath.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '1', 10);
const seed = Number.isFinite(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const renderer = new Renderer(canvas);
const sound = new Sound();
const input = new Input(canvas);

let world = new World(seed);
let breath = new Breath();
let screen = 'title';

function announce(message) {
  if (statusEl) statusEl.textContent = message;
}

function beginPlay() {
  if (screen === 'title') {
    screen = 'play';
    announce('Lullock: turn the ring, settle each wisp into its hollow. Take your time.');
  } else if (screen === 'goodnight') {
    world = new World((Math.random() * 1e9) | 0);
    breath = new Breath();
    screen = 'play';
    announce('A fresh night. Turn the ring, settle each wisp into its hollow.');
  }
}

input.onFirstGesture = () => sound.start();
input.onAdvance = () => beginPlay();

window.addEventListener('keydown', (e) => {
  if ((e.key === 'm' || e.key === 'M') && screen !== 'title') {
    const muted = sound.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
});

function update(dt) {
  if (screen === 'title') return;
  if (screen === 'play') {
    const turn = input.update(dt);
    world.update(dt, turn);
    if (world.justSettled) {
      const wisp = world.justSettled;
      sound.bell(wisp.index);
      sound.setDim(world.dim);
      announce(
        world.complete
          ? 'All six wisps are home. The night is quiet now.'
          : `A wisp settles home. ${6 - world.settledCount} still drift.`,
      );
      if (world.complete) {
        screen = 'breath';
        breath.reset();
        announce('Breathe in… and out… follow the moon circle.');
      }
    }
    return;
  }
  if (screen === 'breath') {
    breath.update(dt);
    world.elapsed += dt;
    if (breath.done) {
      screen = 'goodnight';
      announce('Goodnight. Press any key or tap to play again.');
    }
  }
}

// Staged screenshot mode: paint the staged scene twice, then signal readiness.
if (shotName) {
  const staged = stageShot(shotName, seed);
  world = staged.world;
  breath = staged.breath;
  screen = staged.screen;
  sound.setDim(world.dim);
  renderer.draw(world, breath, screen);
  renderer.draw(world, breath, screen);
  window.__shotReady = true;
} else {
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, 0.25);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      update(STEP);
      accumulator -= STEP;
    }
    renderer.draw(world, breath, screen);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
