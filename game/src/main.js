// The Keeper's Lamp — boot and the one loop: input is read every frame, the
// world advances in fixed 1/60 s steps, and the renderer paints what is there.
// The player clicks where Pip should go; Pip walks there, and the hotspot
// answers when he arrives. Arrow keys walk, E talks to what is near, Escape
// puts an item back in the strip.
//
// ?seed=N fixes the sky. ?shot=start|key|oil|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { INVENTORY, PIP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The simulation's fixed step, in seconds: 60 updates a second. */
const STEP = 1 / 60;
/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

/** Screen readers hear the dialogue as it changes. */
function announce() {
  const line = world.state.dialogue;
  status.textContent = line.speaker ? `${line.speaker}: ${line.text}` : line.text;
}

/** The inventory slot a point falls in, if any. */
function slotAt(x, y) {
  if (y < INVENTORY.y + 24 || y > INVENTORY.y + 24 + INVENTORY.slotSize) return -1;
  for (let slot = 0; slot < 2; slot += 1) {
    const left = 44 + slot * 150;
    if (x >= left && x <= left + INVENTORY.slotSize) return slot;
  }
  return -1;
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (event) => handleEvent(event));
  let last = performance.now();
  let accumulator = 0;
  let lastLine = '';

  function handleEvent(event) {
    if (event.kind === 'click') {
      sound.unlock();
      // A click while a line is still printing finishes the line — and still
      // does what the click asked for, so a quick player never loses a click.
      const line = world.state.dialogue;
      if (line.shown < line.text.length) line.shown = line.text.length;
      if (world.state.won) {
        world.reset();
        sound.play('click');
        return;
      }
      const slot = slotAt(event.x, event.y);
      if (slot >= 0) {
        world.tapInventory(slot);
        sound.play('click');
        return;
      }
      const before = world.state.dialogue.text;
      world.clickAt(event.x, event.y);
      if (world.state.dialogue.text !== before) announce();
      sound.play('click');
      return;
    }
    if (event.kind === 'hover') {
      const spot = world.hotspotAt(event.x, event.y);
      const next = spot ? { id: spot.id, x: event.x, y: event.y } : null;
      world.state.hover = next;
      canvas.style.cursor = next ? 'pointer' : 'default';
      return;
    }
    if (event.kind === 'leave') {
      world.state.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    if (event.kind === 'key') {
      if (event.code === 'Escape') {
        world.state.selected = null;
        return;
      }
      if (event.code === 'KeyE' || event.code === 'Space') {
        const near = world.nearestHotspot();
        if (near) {
          sound.unlock();
          world.clickHotspot(near.id);
          announce();
          sound.play('click');
        }
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const direction = input.walkDirection();
    if (direction !== 0 && !world.state.won) {
      world.walkTo(world.state.pipX + direction * PIP.walkSpeed * 0.5, null);
    }
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    const line = world.state.dialogue;
    const key = `${line.speaker}:${line.text}`;
    if (key !== lastLine) {
      lastLine = key;
      announce();
    }
    renderer.draw(world.state);
  }

  announce();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// A handle for play-testing: the live world, readable from the console.
window.__game = { world, state: world.state };
