// The Keeper's Lamp — input: the mouse and the keyboard, both answering at
// once. The pointer finds hotspots and inventory slots; the keyboard walks Pip
// with arrows or A/D and talks to whatever is near with E or Space. Escape
// puts an item back in the strip. Nothing here touches the world directly: it
// reports what the player did, and main.js decides what it means.

/** Keyboard codes that walk Pip left and right. */
const WALK_KEYS = {
  ArrowLeft: -1,
  KeyA: -1,
  ArrowRight: 1,
  KeyD: 1,
};

/**
 * Watch a canvas for clicks, hovers and keys. `onEvent` hears every player
 * action as a small object: { kind: 'click', x, y }, { kind: 'hover', x, y },
 * { kind: 'key', code } or { kind: 'leave' }. Positions arrive in the
 * canvas's logical 1280x720 coordinates, whatever the window's size.
 */
export function createInput(canvas, onEvent) {
  const keysHeld = new Set();

  function toLogical(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * 1280,
      y: ((event.clientY - box.top) / box.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const at = toLogical(event);
    onEvent({ kind: 'hover', x: at.x, y: at.y });
  });

  canvas.addEventListener('pointerleave', () => {
    onEvent({ kind: 'leave' });
  });

  canvas.addEventListener('pointerdown', (event) => {
    const at = toLogical(event);
    onEvent({ kind: 'click', x: at.x, y: at.y });
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keysHeld.add(event.code);
    onEvent({ kind: 'key', code: event.code });
    if (WALK_KEYS[event.code] !== undefined || event.code === 'Space') event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    keysHeld.delete(event.code);
  });

  window.addEventListener('blur', () => {
    keysHeld.clear();
  });

  /** -1 while a left key is held, 1 while a right key is, 0 otherwise. */
  function walkDirection() {
    let direction = 0;
    for (const code of keysHeld) direction += WALK_KEYS[code] ?? 0;
    return Math.sign(direction);
  }

  return { walkDirection };
}
