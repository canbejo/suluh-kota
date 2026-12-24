// Boot and the one loop: input every frame, world in fixed 1/60 steps,
// renderer paints state. Screens: title, play, paused, end.
// ?seed=N fixes the city. ?shot=start|play|end stages a screenshot state,
// paints twice and sets window.__shotReady.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld, EVENT_DISTRICT, EVENT_DAWN, EVENT_FIREFLY, EVENT_LIT,
  EVENT_MOUNT, EVENT_WIN, scoreOf, stepWorld,
} from './world.js';
import { ACTION_CONFIRM, ACTION_MAP, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261224;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
let world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off; the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let showMap = false;
  let accumulator = 0;
  let last = performance.now();

  function startRun() {
    world = createWorld(createRandom(seed));
    world.state.phase = 'play';
    screen = SCREEN_PLAY;
    showMap = false;
    audio.unlock();
    status.textContent = 'Malam dimulai. Nyalakan 12 suluh sebelum fajar.';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const act = input.action();

    if (screen === SCREEN_TITLE) {
      world.state.time += elapsed;
      if (act === ACTION_CONFIRM) startRun();
    } else if (screen === SCREEN_END) {
      if (act === ACTION_CONFIRM) startRun();
    } else if (screen === SCREEN_PAUSED) {
      if (act === ACTION_PAUSE || act === ACTION_CONFIRM) screen = SCREEN_PLAY;
    } else {
      if (act === ACTION_PAUSE) screen = SCREEN_PAUSED;
      if (act === ACTION_MAP) showMap = !showMap;
      const command = input.command();
      if (command.bell) audio.bell();
      accumulator += elapsed;
      while (accumulator >= STEP) {
        stepWorld(world, command, STEP);
        command.interact = false; // one press, one action
        accumulator -= STEP;
        for (const event of world.state.events) {
          if (event.type === EVENT_LIT) {
            audio.lit(world.state.litCount - 1);
            status.textContent = `${event.beacon.name} menyala. ${world.state.litCount} dari 12.`;
          } else if (event.type === EVENT_DISTRICT) audio.district();
          else if (event.type === EVENT_FIREFLY) audio.firefly();
          else if (event.type === EVENT_MOUNT) audio.mount();
          else if (event.type === EVENT_WIN) audio.win();
        }
        if (world.state.phase === 'end') {
          screen = SCREEN_END;
          const score = scoreOf(world.state);
          if (score > best) { best = score; saveBest(best); }
          status.textContent = world.state.won
            ? `Kota terang. Skor ${score}.`
            : `Fajar tiba. Skor ${score}.`;
          break;
        }
      }
    }

    renderer.draw(world.state, screen, best, showMap);
    input.endFrame();
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
