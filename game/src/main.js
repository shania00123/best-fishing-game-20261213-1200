// Boot and the one loop: input is snapshotted each frame, the world
// advances in fixed 1/60 s steps, sound cues queued by the rules are
// played, and the renderer paints. ?seed=N fixes the fish; ?shot=name
// stages a frozen scene for screenshots instead of running the loop.
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRandom } from './random.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce() {
  const s = world.state;
  status.textContent = `SUNHOOK, ${s.phase}, ${s.ledger.length} catches, day worth ${world.dayWorth()} coins.`;
}

function runShot(name) {
  const t = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, t);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, () => audio.unlock());
  world.state.message = 'A bright day on Sunny Pier — hold SPACE to cast!';
  world.state.messageT = 4;
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;
  let announcedPhase = '';

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += dt;
    elapsed += dt;
    const snap = input.snapshot();
    if (snap.mutePressed) {
      const muted = audio.toggleMute();
      world.state.message = muted ? 'Sound off (M)' : 'Sound on (M)';
      world.state.messageT = 1.6;
    }
    let first = true;
    while (accumulator >= STEP) {
      // Pressed edges belong to the first step of the frame only.
      world.step(STEP, first ? snap : { ...snap, confirmPressed: false, upPressed: false, downPressed: false, shopPressed: false, mapPressed: false, bookPressed: false, pausePressed: false, restartPressed: false, spotPressed: -1, click: null });
      first = false;
      accumulator -= STEP;
    }
    for (const event of world.state.events.splice(0)) audio.play(event);
    if (world.state.phase !== announcedPhase) {
      announcedPhase = world.state.phase;
      announce();
    }
    renderer.draw(world, elapsed);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
