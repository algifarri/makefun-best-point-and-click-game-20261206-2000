// Boot and the one loop for The Clockwork Lighthouse: Mara walks to what
// was clicked, then uses it — with the selected inventory item, if any.
// Dialogue advances on click and always has right of way over walking.
// ?shot=cover|jetty|lamp|end stages a screenshot scene and sets
// window.__shotReady after two paints.

import { VIEW, WALK } from './config.js';
import { createWorld } from './world.js';
import { ROOMS, hotspotAt } from './rooms.js';
import { createRenderer } from './render.js';
import { createInput, inventorySlotAt } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const { state, dialogue } = world;
const renderer = createRenderer(canvas);
const audio = createAudio();

let hover = null;
let pending = null; // { hotspot } once Mara arrives
let showHotspots = Boolean(shot);
let stepClock = 0;

function announce(message) { status.textContent = message; }

function cursorLabel() {
  if (state.selected && hover) return `Use ${state.selected} on ${hover.label}`;
  if (hover) return hover.label;
  return '';
}

function doInteract(hotspot) {
  if (hotspot.exit) {
    if (hotspot.gated && !world.tryGate()) { audio.denied(); return; }
    if (hotspot.gated && !state.flags.gateUnlocked) return;
    state.room = hotspot.exit;
    state.playerX = hotspot.entryX;
    state.facing = hotspot.entryX < 640 ? 1 : -1;
    pending = null;
    audio.click();
    announce(`You go to ${ROOMS[state.room].title}.`);
    return;
  }
  const item = state.selected;
  const result = world.interact(hotspot, item);
  if (item && result !== 'look') state.selected = null;
  if (result === 'pickup') audio.pickup();
  else if (result === 'success') audio.success();
  else if (result === 'pour') audio.pour();
  else if (result === 'ignite') { audio.success(); audio.foghorn(); }
  else if (result === 'denied') audio.denied();
  else audio.click();
  if (dialogue.current) announce(`${dialogue.current.speaker}: ${dialogue.current.text}`);
}

function handleClick(x, y) {
  if (dialogue.busy) { dialogue.advance(); audio.click(); return; }
  if (y >= VIEW.inventoryY) {
    const slot = inventorySlotAt(x, y);
    if (slot >= 0 && state.inventory[slot]) {
      state.selected = state.selected === state.inventory[slot] ? null : state.inventory[slot];
      audio.click();
    }
    return;
  }
  if (y > VIEW.sceneBottom) return;
  const hotspot = hotspotAt(state.room, x, y);
  if (hotspot) {
    pending = { hotspot };
    state.walking = true;
    audio.click();
  } else {
    state.playerX = Math.min(WALK.maxX, Math.max(WALK.minX, x));
    state.walking = true;
    pending = null;
  }
}

function hint() {
  const f = state.flags;
  if (f.lampLit) dialogue.stage('Mara', 'Nothing left to do but watch her turn — and put the kettle on.');
  else if (!world.has('brassKey')) dialogue.stage('Mara', 'The brass key first. Bram said it lives in my mother\'s desk drawer, here in the cottage.');
  else if (!f.gaveTea && !world.has('oilCanEmpty')) dialogue.stage('Mara', 'Tea for Bram loosens a great deal of remembering. The kettle is on the hob.');
  else if (!world.has('wick')) dialogue.stage('Mara', 'The wick is in the stencilled crate on the jetty. The spanner hangs on the tool post there.');
  else if (!world.has('oilCanFull') && !f.oilIn) dialogue.stage('Mara', 'Fill the oil can at the barrel, at the foot of the lighthouse. The can waits in the toolbox there.');
  else if (!f.lensClean) dialogue.stage('Mara', 'The rag from the washing line on the jetty will clean the great lens, up in the lantern room.');
  else dialogue.stage('Mara', 'Everything is ready upstairs. Wick, oil, lens — then the matches, and light her.');
  announce('Hint shown.');
}

createInput(canvas, {
  onMove(x, y) { hover = y < VIEW.sceneBottom ? hotspotAt(state.room, x, y) : null; canvas.style.cursor = hover || y >= VIEW.inventoryY ? 'pointer' : 'default'; },
  onClick: handleClick,
  onConfirm() { if (dialogue.busy) dialogue.advance(); },
  onCancel() { state.selected = null; pending = null; },
  onHint: hint,
  onMute() { audio.toggleMute(); },
  onWalkKey(dir) { if (!dialogue.busy) { state.playerX = Math.min(WALK.maxX, Math.max(WALK.minX, state.playerX + dir * 46)); state.facing = dir; } },
});

if (shot) {
  stageShot(shot, world);
  let painted = 0;
  const paintShot = () => {
    renderer.draw(state, { dialogue: dialogue.current, queued: 0, hover: null, showHotspots: true, cursorLabel: '', muted: false }, 2.4);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paintShot);
} else {
  dialogue.sayAll([
    ['Bram', 'Lamp blew out at the change of the wind, and my knees will not climb those stairs tonight.'],
    ['Mara', 'Then I climb them. Tell me what she needs — and start at the beginning.'],
  ]);
  announce('The Clockwork Lighthouse. The lamp is out; click to talk and explore.');
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (pending && !dialogue.busy) {
      const target = pending.hotspot.walkX;
      const dx = target - state.playerX;
      state.facing = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) <= WALK.speed * dt + 2) {
        state.playerX = target;
        state.walking = false;
        const hotspot = pending.hotspot;
        pending = null;
        doInteract(hotspot);
      } else {
        state.playerX += Math.sign(dx) * WALK.speed * dt;
        stepClock += dt;
        if (stepClock > 0.24) { stepClock = 0; audio.step(); }
      }
    } else if (!pending) state.walking = false;
    renderer.draw(state, { dialogue: dialogue.current, queued: dialogue.queued, hover, showHotspots, cursorLabel: cursorLabel(), muted: audio.muted }, now / 1000);
  }
  // A held Shift (or a double-click habit) shows every hotspot tag: handy, and honest.
  window.addEventListener('keydown', (e) => { if (e.code === 'ShiftLeft') showHotspots = true; });
  window.addEventListener('keyup', (e) => { if (e.code === 'ShiftLeft') showHotspots = false; });
  requestAnimationFrame(frame);
}
