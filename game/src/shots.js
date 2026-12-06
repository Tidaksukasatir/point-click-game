// The Keeper's Lamp — the screenshot scenes behind ?shot=start|key|oil|end.
// Each one plays the real rules forward from a fresh world, using the same
// walk-and-answer calls a player makes, so every frame is what a short game
// really looks like — never a painted fake. The dialogue is printed in full,
// and the lamp's light is already burning in the end scene.
import { createWorld } from './world.js';

/**
 * Set `world` to the named scene and return the dialogue line it should show.
 * Unknown names stage the start. The scenes, in the order the screenshots
 * are named: the dark lamp, the key found, the oil in hand, the light lit.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'key') {
    world.stageAt('maro');
    world.stageAt('rug');
  } else if (name === 'oil') {
    world.stageAt('maro');
    world.stageAt('rug');
    world.stageAt('chest');
  } else if (name === 'end') {
    world.stageAt('maro');
    world.stageAt('rug');
    world.stageAt('chest');
    world.stageAt('lamp');
  }
  // Screenshots show the line printed in full, not mid-typewriter.
  world.state.dialogue.shown = world.state.dialogue.text.length;
}

/** A fresh world staged for a screenshot, with its dialogue fully printed. */
export function worldForShot(name, random) {
  const world = createWorld(random);
  stageShot(name, world);
  return world;
}
