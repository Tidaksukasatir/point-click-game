// The Keeper's Lamp — every tuning number, colour and line of dialogue in one
// place. The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.
//
// The scene is a lighthouse keeper's cottage at dusk. The floor line is where
// Pip's feet stand; below it sit the dialogue bar and the inventory strip.

export const FIELD = { width: 1280, height: 720 };

/** Y of the floor line: Pip's and Maro's feet stand here. */
export const FLOOR_Y = 545;

/** The dialogue bar (speaker + line) and the inventory strip below it. */
export const DIALOGUE = { y: 560, height: 76 };
export const INVENTORY = { y: 640, height: 72, slotSize: 50 };

export const PIP = {
  width: 34,
  height: 96,
  walkSpeed: 250,
  /** How close Pip must stand before a hotspot answers. */
  reach: 70,
};

export const MARO = { x: 235, width: 62, height: 150 };

/** Hotspots the player can click. `standX` is where Pip walks to first. */
export const HOTSPOTS = {
  maro: {
    id: 'maro',
    label: 'Talk to Maro',
    rect: { x: 195, y: 390, w: 90, h: 155 },
    standX: 330,
  },
  rug: {
    id: 'rug',
    label: 'Look under the rug',
    rect: { x: 520, y: 505, w: 190, h: 42 },
    standX: 615,
  },
  chest: {
    id: 'chest',
    label: 'Open the sea chest',
    rect: { x: 800, y: 448, w: 180, h: 97 },
    standX: 890,
  },
  lamp: {
    id: 'lamp',
    label: 'Light the great lamp',
    rect: { x: 1042, y: 130, w: 120, h: 415 },
    standX: 1010,
  },
};

/** The two things Pip can carry. The strip shows two slots, one per item. */
export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Brass Key', hint: 'A small brass key, warm from the rug.' },
  oilFlask: { id: 'oilFlask', name: 'Lamp Oil', hint: 'A flask of lamp oil, still full.' },
};

/** Every line the game speaks, keyed by the moment that says it. */
export const LINES = {
  intro: {
    speaker: 'Maro',
    text: 'The lamp is dark, Pip, and the ships are coming in. The oil is in my sea chest — but I have lost the key.',
  },
  maroHint: {
    speaker: 'Maro',
    text: 'The key? I drop things under the rug, where I always drop things. Look under the rug, Pip.',
  },
  maroWaiting: {
    speaker: 'Maro',
    text: 'The chest, Pip. The key opens the chest, the oil lights the lamp. One step at a time.',
  },
  maroAfterOil: {
    speaker: 'Maro',
    text: 'That is the oil! Pour it in the lamp and strike the match. Quickly now, the dark is coming.',
  },
  maroDone: {
    speaker: 'Maro',
    text: 'There she burns! The ships will find their way home tonight. Well done, Pip.',
  },
  rugBefore: {
    speaker: 'Pip',
    text: 'A worn rug. It smells of salt and tea. Maro would know if anything hides under it.',
  },
  rugKey: {
    speaker: 'Pip',
    text: 'You lift the rug — there it is! A brass key, shaped like a tiny anchor.',
  },
  rugAfter: {
    speaker: 'Pip',
    text: 'Only dust and a lucky shell under the rug now.',
  },
  chestLocked: {
    speaker: 'Pip',
    text: 'Locked tight. The keyhole is shaped like a tiny anchor.',
  },
  chestOpen: {
    speaker: 'Pip',
    text: 'The key turns with a click. Inside: a flask of lamp oil, still full.',
  },
  chestEmpty: {
    speaker: 'Pip',
    text: 'Empty now, except for old charts and a lucky shell.',
  },
  lampDark: {
    speaker: 'Pip',
    text: 'The great lamp, cold and dark. It needs oil before it can burn.',
  },
  lampLit: {
    speaker: 'Pip',
    text: 'You pour the oil and strike the match — the lamp catches! Warm light floods the room and spills out to sea.',
  },
  lampBurning: {
    speaker: 'Pip',
    text: 'The lamp burns bright and steady. Out on the water, the ships are turning home.',
  },
  wrongUse: {
    speaker: 'Pip',
    text: 'That does not fit here. The lamp needs oil, the chest needs its key.',
  },
  win: {
    speaker: 'Maro',
    text: 'The light is lit. Click anywhere to tend the lamp again.',
  },
  idle: {
    speaker: '',
    text: 'Click a glowing spot to explore. Arrow keys walk, E talks to what is near.',
  },
};

export const PALETTE = {
  wall: '#4a3a2e',
  wallDark: '#382a1f',
  floor: '#5d4128',
  floorLight: '#6f4f31',
  windowSky: '#1d3a4a',
  windowSea: '#16303e',
  windowGlow: '#f7c873',
  lampMetal: '#8a7a5a',
  lampGlass: '#ffd98a',
  lampLight: '#ffbf47',
  chestWood: '#7a4a26',
  chestTrim: '#c9a24b',
  rug: '#7d2e35',
  rugPattern: '#c9a24b',
  maroSweater: '#3f6d8e',
  maroSkin: '#e8b98d',
  maroBeard: '#d8d2c4',
  pipApron: '#c96f3f',
  pipSkin: '#f0c39a',
  pipHair: '#4a2f1d',
  dialogue: '#f4e8d0',
  dialogueEdge: '#8a6f4d',
  ink: '#2b2118',
  muted: '#9a8a76',
  inventory: '#241a12',
  slotEmpty: '#3a2c1e',
  gold: '#e8b64c',
  title: '#f7e3b0',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** How fast the typewriter prints a dialogue line, in characters per second. */
export const TYPE_SPEED = 55;

/** Seconds a firefly drifts before it turns; dust motes in the lamp light. */
export const AMBIENT = { fireflies: 7, motes: 14 };
