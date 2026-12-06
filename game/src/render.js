// The Keeper's Lamp — the renderer: every pixel of the cottage is drawn here,
// in code, with no image files at all. The scene is one room at dusk: a window
// on the sea, Maro the keeper, a worn rug, a sea chest and the great lamp that
// waits to be lit. Pip walks the floor line; the dialogue bar and the inventory
// strip sit below it, so the screenshots always show scene, character, hotspots,
// a dialogue line and two inventory slots in one frame.
import { DIALOGUE, FIELD, FLOOR_Y, FONT, FONT_UI, HOTSPOTS, INVENTORY, ITEMS, MARO, PALETTE, PIP } from './config.js';

/** The canvas is drawn at this size, then scaled to the window. */
const VIEW = { width: 1280, height: 720 };

/** How strongly a hotspot's glow pulses, and how fast. */
const GLOW = { min: 0.25, max: 0.75, speed: 2.2 };

/** Build a renderer for a canvas. `draw(state)` paints one frame. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  /**
   * Size the drawing buffer to the window (times the device pixel ratio), so
   * the picture stays sharp on any screen; the view is fitted inside it.
   */
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
  }
  resize();
  window.addEventListener('resize', resize);

  /** Fit the 1280x720 view to the canvas's real size, keeping its shape. */
  function fit() {
    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    const x = (canvas.width - VIEW.width * scale) / 2;
    const y = (canvas.height - VIEW.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, x, y);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** The room: plaster wall, wooden floor, and the sign over the door. */
  function drawRoom(state) {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, VIEW.width, 470);
    ctx.fillStyle = PALETTE.wallDark;
    ctx.fillRect(0, 0, VIEW.width, 14);
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 470, VIEW.width, 90);
    ctx.strokeStyle = PALETTE.floorLight;
    ctx.lineWidth = 2;
    for (let y = 490; y < 560; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    // A wooden sign, painted into the scene so the game names itself.
    ctx.fillStyle = '#4a3520';
    roundRect(470, 16, 340, 44, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.chestTrim;
    ctx.lineWidth = 2;
    roundRect(470, 16, 340, 44, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.title;
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THE KEEPER’S LAMP', 640, 39);
    drawWallDecor();
  }

  /** The wall's dressing: a sea chart, a shelf of jars, and the dusk clock. */
  function drawWallDecor() {
    // A framed sea chart, its coastline inked in by hand.
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(478, 98, 184, 132);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(486, 106, 168, 116);
    ctx.strokeStyle = '#5d4a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(500, 200);
    ctx.quadraticCurveTo(540, 150, 570, 180);
    ctx.quadraticCurveTo(600, 205, 640, 160);
    ctx.stroke();
    ctx.fillStyle = '#5d4a2e';
    ctx.beginPath();
    ctx.arc(620, 130, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.font = `bold 11px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText('N', 620, 122);
    ctx.fillStyle = '#5d4a2e';
    ctx.font = `italic 12px ${FONT}`;
    ctx.fillText('the long shore', 570, 212);
    // A shelf with three jars of lamp oil, wicks and tea.
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(700, 208, 220, 10);
    const jars = ['#6d8a4a', '#a5713f', '#7d5a8a'];
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = jars[i];
      roundRect(716 + i * 68, 168, 40, 40, 6);
      ctx.fill();
      ctx.fillStyle = '#c9a24b';
      ctx.fillRect(724 + i * 68, 160, 24, 10);
    }
    // The wall clock: seven in the evening, and the dark coming on.
    ctx.fillStyle = '#2c2118';
    ctx.beginPath();
    ctx.arc(1225, 120, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e8d0';
    ctx.beginPath();
    ctx.arc(1225, 120, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1225, 120);
    ctx.lineTo(1225 - 10, 120 - 12);
    ctx.moveTo(1225, 120);
    ctx.lineTo(1225 + 12, 120 - 4);
    ctx.stroke();
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(1225, 120, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  /** The arched window: dusk sky, a restless sea, two ships, fireflies. */
  function drawWindow(state) {
    const sky = ctx.createLinearGradient(0, 60, 0, 330);
    sky.addColorStop(0, '#2c4a63');
    sky.addColorStop(0.55, PALETTE.windowSky);
    sky.addColorStop(1, '#c96f3f');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(60, 330);
    ctx.lineTo(60, 140);
    ctx.quadraticCurveTo(250, 30, 440, 140);
    ctx.lineTo(440, 330);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = sky;
    ctx.fillRect(60, 30, 380, 300);
    // The moon, low and pale.
    ctx.fillStyle = '#f2e6c4';
    ctx.beginPath();
    ctx.arc(380, 105, 22, 0, Math.PI * 2);
    ctx.fill();
    // The sea, with waves that breathe.
    ctx.fillStyle = PALETTE.windowSea;
    ctx.fillRect(60, 235, 380, 95);
    ctx.strokeStyle = 'rgba(247, 200, 115, 0.5)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      const y = 255 + row * 22;
      ctx.beginPath();
      for (let x = 60; x <= 440; x += 10) {
        const wave = Math.sin((x + state.time * 40 + row * 60) / 55) * 4;
        if (x === 60) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    // Two ships, dark against the sunset.
    drawShip(150, 268, 1);
    drawShip(320, 292, 0.7);
    // Fireflies drifting outside the glass.
    for (const fly of state.fireflies) {
      const drift = Math.sin(state.time * fly.speed + fly.phase) * 8;
      ctx.fillStyle = 'rgba(255, 220, 130, 0.85)';
      ctx.beginPath();
      ctx.arc(fly.x + drift, fly.y + Math.cos(state.time * fly.speed + fly.phase) * 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // The window frame and its crossbars.
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(60, 330);
    ctx.lineTo(60, 140);
    ctx.quadraticCurveTo(250, 30, 440, 140);
    ctx.lineTo(440, 330);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(250, 60);
    ctx.lineTo(250, 330);
    ctx.moveTo(60, 200);
    ctx.lineTo(440, 200);
    ctx.stroke();
  }

  /** A little ship: hull, mast and two sails. */
  function drawShip(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#101c26';
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(34, 0);
    ctx.lineTo(24, 12);
    ctx.lineTo(-24, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-2, -34, 3, 34);
    ctx.beginPath();
    ctx.moveTo(2, -32);
    ctx.lineTo(2, -6);
    ctx.lineTo(26, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** The worn rug; its corner lifts once the key is found under it. */
  function drawRug(state) {
    const r = HOTSPOTS.rug.rect;
    ctx.fillStyle = PALETTE.rug;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = PALETTE.rugPattern;
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x + 8, r.y + 6, r.w - 16, r.h - 12);
    ctx.fillStyle = PALETTE.rugPattern;
    for (let x = r.x + 30; x < r.x + r.w - 20; x += 42) {
      ctx.beginPath();
      ctx.arc(x, r.y + r.h / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (state.keyFound) {
      ctx.fillStyle = '#8d3a41';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 46, r.y + r.h);
      ctx.lineTo(r.x + r.w - 6, r.y + r.h);
      ctx.lineTo(r.x + r.w - 26, r.y + r.h - 26);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** The sea chest: locked while the key is missing, open once it turns. */
  function drawChest(state) {
    const r = HOTSPOTS.chest.rect;
    ctx.fillStyle = PALETTE.chestWood;
    roundRect(r.x, r.y + 22, r.w, r.h - 22, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.chestTrim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 26, r.y + 24);
    ctx.lineTo(r.x + 26, r.y + r.h);
    ctx.moveTo(r.x + r.w - 26, r.y + 24);
    ctx.lineTo(r.x + r.w - 26, r.y + r.h);
    ctx.stroke();
    if (state.chestOpen) {
      // The lid, swung open, and the warm glow of what was inside.
      ctx.fillStyle = '#5d3a1e';
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 26);
      ctx.lineTo(r.x + 30, r.y - 34);
      ctx.lineTo(r.x + r.w - 10, r.y - 30);
      ctx.lineTo(r.x + r.w - 10, r.y + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 200, 110, 0.5)';
      ctx.fillRect(r.x + 30, r.y + 24, r.w - 60, 10);
    } else {
      ctx.fillStyle = '#5d3a1e';
      roundRect(r.x, r.y, r.w, 30, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + 30, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + 30, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** The great lamp: dark glass until it burns, then a warm heart of light. */
  function drawLamp(state) {
    const baseX = 1102;
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.ellipse(baseX, FLOOR_Y, 52, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.lampMetal;
    ctx.fillRect(baseX - 7, 250, 14, 285);
    ctx.fillRect(baseX - 34, 520, 68, 10);
    if (state.lampLit) {
      const flicker = 0.9 + Math.sin(state.time * 7) * 0.06 + Math.sin(state.time * 13) * 0.04;
      const glow = ctx.createRadialGradient(baseX, 190, 10, baseX, 190, 260 * flicker);
      glow.addColorStop(0, 'rgba(255, 200, 90, 0.55)');
      glow.addColorStop(0.5, 'rgba(255, 180, 70, 0.18)');
      glow.addColorStop(1, 'rgba(255, 180, 70, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(baseX - 280, -40, 560, 560);
      // Dust motes dancing in the light.
      for (const mote of state.motes) {
        const drift = Math.sin(state.time * mote.speed + mote.phase) * 10;
        ctx.fillStyle = 'rgba(255, 220, 140, 0.7)';
        ctx.beginPath();
        ctx.arc(mote.x + drift, mote.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // The glass lantern and its flame.
    ctx.fillStyle = state.lampLit ? PALETTE.lampGlass : '#5a5f66';
    roundRect(baseX - 34, 130, 68, 118, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.lampMetal;
    ctx.lineWidth = 4;
    roundRect(baseX - 34, 130, 68, 118, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampMetal;
    ctx.beginPath();
    ctx.moveTo(baseX - 26, 130);
    ctx.lineTo(baseX, 104);
    ctx.lineTo(baseX + 26, 130);
    ctx.closePath();
    ctx.fill();
    if (state.lampLit) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(baseX, 200, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.ellipse(baseX, 208, 6, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Maro the keeper: tall, bearded, striped sweater, cap, hands on hips. */
  function drawMaro() {
    const x = MARO.x;
    const feet = FLOOR_Y;
    ctx.fillStyle = '#2c2620';
    ctx.fillRect(x - 22, feet - 58, 18, 58);
    ctx.fillRect(x + 4, feet - 58, 18, 58);
    ctx.fillStyle = PALETTE.maroSweater;
    roundRect(x - 30, feet - 118, 60, 66, 10);
    ctx.fill();
    ctx.fillStyle = '#e8e4da';
    for (let y = feet - 108; y < feet - 56; y += 14) ctx.fillRect(x - 30, y, 60, 5);
    ctx.fillStyle = PALETTE.maroSkin;
    ctx.fillRect(x - 30, feet - 112, 10, 26);
    ctx.fillRect(x + 20, feet - 112, 10, 26);
    ctx.beginPath();
    ctx.arc(x, feet - 136, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maroBeard;
    ctx.beginPath();
    ctx.ellipse(x, feet - 122, 14, 12, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#31424e';
    ctx.beginPath();
    ctx.arc(x, feet - 148, 20, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 22, feet - 150, 44, 6);
  }

  /** Pip the apprentice: small, aproned, bobbing as he walks. */
  function drawPip(state) {
    const x = state.pipX;
    const feet = FLOOR_Y;
    const bob = state.walking ? Math.abs(Math.sin(state.time * 12)) * 4 : 0;
    const dir = state.pipFacing;
    ctx.save();
    ctx.translate(x, feet - bob);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#3a2c22';
    const legSwing = state.walking ? Math.sin(state.time * 12) * 7 : 0;
    ctx.fillRect(-11 + legSwing, -34, 9, 34);
    ctx.fillRect(2 - legSwing, -34, 9, 34);
    ctx.fillStyle = PALETTE.pipApron;
    roundRect(-16, -78, 32, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.fillRect(-16, -78, 32, 8);
    ctx.fillStyle = PALETTE.pipSkin;
    ctx.fillRect(-15, -74, 6, 18);
    ctx.fillRect(9, -74, 6, 18);
    ctx.beginPath();
    ctx.arc(0, -88, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.pipHair;
    ctx.beginPath();
    ctx.arc(0, -92, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c96f3f';
    ctx.fillRect(-14, -102, 28, 5);
    ctx.restore();
  }

  /** A soft pulsing outline around every hotspot the player can use now. */
  function drawHotspotGlows(state) {
    const pulse = GLOW.min + (GLOW.max - GLOW.min) * (0.5 + 0.5 * Math.sin(state.time * GLOW.speed));
    ctx.save();
    ctx.strokeStyle = `rgba(232, 182, 76, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    for (const id of ['maro', 'chest', 'lamp']) {
      const r = HOTSPOTS[id].rect;
      roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
      ctx.stroke();
    }
    if (state.talkedToMaro) {
      const r = HOTSPOTS.rug.rect;
      roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The dialogue bar: speaker, then the line, printed a character at a time. */
  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.dialogue;
    roundRect(24, DIALOGUE.y, VIEW.width - 48, DIALOGUE.height, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueEdge;
    ctx.lineWidth = 2;
    roundRect(24, DIALOGUE.y, VIEW.width - 48, DIALOGUE.height, 10);
    ctx.stroke();
    const line = state.dialogue;
    const shown = line.text.slice(0, Math.floor(line.shown));
    if (line.speaker) {
      ctx.fillStyle = '#7a4a26';
      ctx.font = `bold 15px ${FONT_UI}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(line.speaker.toUpperCase(), 44, DIALOGUE.y + 24);
    }
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `20px ${FONT}`;
    wrapText(shown, 44, DIALOGUE.y + (line.speaker ? 52 : 42), VIEW.width - 88, 26);
  }

  /** Word-wrap `text` inside `maxWidth`, one line after the next. */
  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let row = 0;
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > maxWidth && line) {
        ctx.fillText(line, x, y + row * lineHeight);
        line = word;
        row += 1;
      } else line = trial;
    }
    if (line) ctx.fillText(line, x, y + row * lineHeight);
  }

  /** The inventory strip: two slots, the items Pip carries, and a hint. */
  function drawInventory(state) {
    ctx.fillStyle = PALETTE.inventory;
    roundRect(24, INVENTORY.y, VIEW.width - 48, INVENTORY.height, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 13px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', 44, INVENTORY.y + 16);
    for (let slot = 0; slot < 2; slot += 1) {
      const x = 44 + slot * 150;
      const y = INVENTORY.y + 24;
      const id = state.inventory[slot];
      ctx.fillStyle = PALETTE.slotEmpty;
      roundRect(x, y, INVENTORY.slotSize, INVENTORY.slotSize, 8);
      ctx.fill();
      if (state.selected === id) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        roundRect(x, y, INVENTORY.slotSize, INVENTORY.slotSize, 8);
        ctx.stroke();
      }
      if (id) {
        drawItemIcon(id, x + INVENTORY.slotSize / 2, y + INVENTORY.slotSize / 2);
        ctx.fillStyle = PALETTE.title;
        ctx.font = `13px ${FONT_UI}`;
        ctx.fillText(ITEMS[id].name, x + INVENTORY.slotSize + 10, y + INVENTORY.slotSize / 2);
      }
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT_UI}`;
    ctx.textAlign = 'right';
    ctx.fillText('Click an item, then click where it belongs.', VIEW.width - 44, INVENTORY.y + 16);
    ctx.textAlign = 'left';
  }

  /** A tiny drawn icon for each inventory item: key, then oil flask. */
  function drawItemIcon(id, cx, cy) {
    if (id === 'brassKey') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx - 8, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 16, cy);
      ctx.moveTo(cx + 11, cy);
      ctx.lineTo(cx + 11, cy + 7);
      ctx.moveTo(cx + 16, cy);
      ctx.lineTo(cx + 16, cy + 7);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4a7a3f';
      roundRect(cx - 9, cy - 12, 18, 28, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(cx - 4, cy - 18, 8, 7);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(cx - 6, cy - 8, 4, 16);
    }
  }

  /** The hover label: what a click on this spot would do. */
  function drawHoverLabel(state) {
    if (!state.hover) return;
    const spot = HOTSPOTS[state.hover.id];
    if (!spot) return;
    const label = spot.label;
    ctx.font = `bold 15px ${FONT_UI}`;
    const width = ctx.measureText(label).width + 24;
    const x = Math.max(12, Math.min(VIEW.width - width - 12, state.hover.x + 16));
    const y = Math.max(12, state.hover.y - 34);
    ctx.fillStyle = 'rgba(24, 18, 12, 0.9)';
    roundRect(x, y, width, 28, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.title;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12, y + 15);
  }

  /** The win banner: the light is lit, and the ships are turning home. */
  function drawWinBanner(state) {
    if (!state.won) return;
    ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.dialogue;
    roundRect(340, 220, 600, 190, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    roundRect(340, 220, 600, 190, 14);
    ctx.stroke();
    ctx.fillStyle = '#7a4a26';
    ctx.font = `bold 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS LIT', 640, 290);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `20px ${FONT}`;
    ctx.fillText('The ships will find their way home tonight.', 640, 330);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText('Click anywhere to tend the lamp again.', 640, 372);
  }

  /** Paint one frame: the room, the people, the words, the strip. */
  function draw(state) {
    fit();
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawRoom(state);
    drawWindow(state);
    drawRug(state);
    drawChest(state);
    drawLamp(state);
    drawMaro();
    drawPip(state);
    drawHotspotGlows(state);
    drawDialogue(state);
    drawInventory(state);
    drawHoverLabel(state);
    drawWinBanner(state);
  }

  return { draw };
}
