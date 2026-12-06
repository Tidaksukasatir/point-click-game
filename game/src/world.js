// The Keeper's Lamp — the world: one cottage room, one keeper, one apprentice,
// and a three-step story puzzle. Pip walks where you click; when Pip arrives at
// a hotspot the hotspot answers. Every answer remembers what happened before:
// Maro's words change after each step, and the rug only gives up its key once
// Maro has told you to look there.
//
// The puzzle, in story order:
//   1. Talk to Maro — he tells you the key is under the rug.
//   2. Look under the rug — the brass key.
//   3. Unlock the sea chest with the key — the flask of lamp oil.
//   4. Pour the oil in the great lamp — the light is lit, and you win.
import { AMBIENT, DIALOGUE, FIELD, FLOOR_Y, HOTSPOTS, ITEMS, LINES, PIP, TYPE_SPEED } from './config.js';
import { createRandom, range } from './random.js';

/** The three things Pip can carry at most: the strip has two slots. */
const MAX_CARRY = 2;

/**
 * Build a fresh world from a seed. The seed only steadies the sky: the
 * fireflies outside the window and the dust in the lamplight.
 */
export function createWorld(random) {
  const state = {
    pipX: 1080,
    pipTarget: null,
    pipFacing: -1,
    walking: false,
    pending: null,
    talkedToMaro: false,
    keyFound: false,
    chestOpen: false,
    oilTaken: false,
    lampLit: false,
    won: false,
    inventory: [],
    selected: null,
    dialogue: { speaker: '', text: '', shown: 0 },
    hover: null,
    time: 0,
    fireflies: [],
    motes: [],
  };

  const rng = random ?? createRandom(1);
  for (let i = 0; i < AMBIENT.fireflies; i += 1) {
    state.fireflies.push({
      x: range(rng, 60, 420),
      y: range(rng, 60, 300),
      phase: range(rng, 0, Math.PI * 2),
      speed: range(rng, 0.3, 0.9),
    });
  }
  for (let i = 0; i < AMBIENT.motes; i += 1) {
    state.motes.push({
      x: range(rng, 1040, 1180),
      y: range(rng, 160, 500),
      phase: range(rng, 0, Math.PI * 2),
      speed: range(rng, 0.2, 0.6),
    });
  }

  /** Say a line: the dialogue bar prints it one character at a time. */
  function say(line) {
    state.dialogue = { speaker: line.speaker, text: line.text, shown: 0 };
  }

  /** Does Pip carry the item with this id? */
  function carries(id) {
    return state.inventory.includes(id);
  }

  /** Take an item, if there is room in the strip. */
  function take(id) {
    if (state.inventory.length < MAX_CARRY && !carries(id)) state.inventory.push(id);
  }

  /** What Maro says depends on how far along the lamp-lighting is. */
  function talkToMaro() {
    if (state.lampLit) say(LINES.maroDone);
    else if (state.oilTaken) say(LINES.maroAfterOil);
    else if (!state.talkedToMaro) {
      state.talkedToMaro = true;
      say(LINES.maroHint);
    } else say(LINES.maroWaiting);
  }

  /** The rug only gives up its key once Maro has told you to look there. */
  function lookUnderRug() {
    if (!state.talkedToMaro) say(LINES.rugBefore);
    else if (!state.keyFound) {
      state.keyFound = true;
      take(ITEMS.brassKey.id);
      say(LINES.rugKey);
    } else say(LINES.rugAfter);
  }

  /** The chest opens for the brass key, and the oil is inside. */
  function openChest() {
    if (state.chestOpen) say(LINES.chestEmpty);
    else if (carries(ITEMS.brassKey.id)) {
      state.chestOpen = true;
      state.oilTaken = true;
      take(ITEMS.oilFlask.id);
      say(LINES.chestOpen);
    } else say(LINES.chestLocked);
  }

  /** The lamp burns once it has oil; lighting it wins the game. */
  function lightLamp() {
    if (state.lampLit) say(LINES.lampBurning);
    else if (carries(ITEMS.oilFlask.id)) {
      state.lampLit = true;
      state.won = true;
      say(LINES.lampLit);
    } else say(LINES.lampDark);
  }

  /** Run a hotspot's answer now that Pip has arrived at it. */
  function interact(id) {
    if (id === 'maro') talkToMaro();
    else if (id === 'rug') lookUnderRug();
    else if (id === 'chest') openChest();
    else if (id === 'lamp') lightLamp();
  }

  /**
   * Use the selected inventory item on a hotspot. The key fits the chest, the
   * oil fits the lamp; anything else gets a shake of the head.
   */
  function useSelectedOn(id) {
    const selected = state.selected;
    if (!selected) return false;
    if (selected === ITEMS.brassKey.id && id === 'chest') {
      state.selected = null;
      interact('chest');
      return true;
    }
    if (selected === ITEMS.oilFlask.id && id === 'lamp') {
      state.selected = null;
      interact('lamp');
      return true;
    }
    state.selected = null;
    say(LINES.wrongUse);
    return true;
  }

  /** Walk Pip to an x on the floor, then run `after` when he arrives. */
  function walkTo(x, after) {
    state.pipTarget = Math.max(40, Math.min(FIELD.width - 40, x));
    state.pending = after ?? null;
  }

  /** Click a hotspot: Pip walks to its standing spot, then it answers. */
  function clickHotspot(id) {
    const spot = HOTSPOTS[id];
    if (!spot) return;
    state.selected = null;
    walkTo(spot.standX, () => interact(id));
  }

  /** Click the floor: Pip walks there. Clicking a lit lamp again restarts. */
  function clickAt(x, y) {
    if (state.won) {
      reset();
      return;
    }
    if (y >= DIALOGUE.y) return;
    const spot = hotspotAt(x, y);
    if (spot) {
      if (state.selected) {
        walkTo(spot.standX, () => useSelectedOn(spot.id));
      } else clickHotspot(spot.id);
      return;
    }
    walkTo(x, null);
  }

  /** The hotspot whose rectangle holds this point, if any. */
  function hotspotAt(x, y) {
    for (const id of Object.keys(HOTSPOTS)) {
      const r = HOTSPOTS[id].rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return HOTSPOTS[id];
    }
    return null;
  }

  /** The hotspot Pip stands nearest, close enough to talk to. */
  function nearestHotspot() {
    let best = null;
    let bestDistance = Infinity;
    for (const id of Object.keys(HOTSPOTS)) {
      const distance = Math.abs(HOTSPOTS[id].standX - state.pipX);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = HOTSPOTS[id];
      }
    }
    return bestDistance <= PIP.reach + 60 ? best : null;
  }

  /** Tap an inventory slot: select the item, tap again to put it back. */
  function tapInventory(index) {
    const id = state.inventory[index];
    if (!id) return;
    state.selected = state.selected === id ? null : id;
  }

  /** One frame of the world: walk, print the dialogue, drift the sky. */
  function step(dt) {
    state.time += dt;
    if (state.pipTarget !== null) {
      const distance = state.pipTarget - state.pipX;
      const stride = PIP.walkSpeed * dt;
      if (Math.abs(distance) <= stride) {
        state.pipX = state.pipTarget;
        state.pipTarget = null;
        state.walking = false;
        const after = state.pending;
        state.pending = null;
        if (after) after();
      } else {
        state.pipX += Math.sign(distance) * stride;
        state.pipFacing = Math.sign(distance);
        state.walking = true;
      }
    }
    const line = state.dialogue;
    if (line.shown < line.text.length) {
      line.shown = Math.min(line.text.length, line.shown + TYPE_SPEED * dt);
    }
  }

  /** Back to the beginning: a dark lamp, an unopened chest, a lost key. */
  function reset() {
    state.pipX = 1080;
    state.pipTarget = null;
    state.pipFacing = -1;
    state.walking = false;
    state.pending = null;
    state.talkedToMaro = false;
    state.keyFound = false;
    state.chestOpen = false;
    state.oilTaken = false;
    state.lampLit = false;
    state.won = false;
    state.inventory = [];
    state.selected = null;
    state.hover = null;
    say(LINES.intro);
  }

  /** For screenshots: walk Pip to a hotspot at once and let it answer. */
  function stageAt(id) {
    const spot = HOTSPOTS[id];
    if (!spot) return;
    state.pipX = spot.standX;
    state.pipFacing = id === 'lamp' ? 1 : -1;
    interact(id);
    state.dialogue.shown = state.dialogue.text.length;
  }

  reset();
  return {
    state,
    say,
    carries,
    clickAt,
    clickHotspot,
    hotspotAt,
    nearestHotspot,
    tapInventory,
    useSelectedOn,
    walkTo,
    interact,
    stageAt,
    step,
    reset,
  };
}

/** The floor line the characters stand on. */
export { FLOOR_Y };
