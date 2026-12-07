// Painting: every room is drawn with canvas shapes — graded skies, stone,
// timber, brass and lamplight — plus Mara, the NPCs, hotspot tags, the
// dialogue box and the inventory strip. No images are loaded; the art is
// the code, and the same seed always paints the same frame.

import { FONT, FONT_UI, ITEM_DEFS, PALETTE, ROOM_TITLES, VIEW, WALK } from './config.js';
import { ROOMS } from './rooms.js';
import { seededSeries } from './random.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = seededSeries(41, 90);
  const gulls = seededSeries(97, 7);

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
  }
  window.addEventListener('resize', resize);
  resize();

  function rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
  function circle(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function tri(x1, y1, x2, y2, x3, y3, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
  function text(value, x, y, size, color, align = 'left', font = FONT_UI, bold = false) {
    ctx.font = `${bold ? '700 ' : ''}${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }
  function grad(x, y, w, h, stops) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    for (const [at, color] of stops) g.addColorStop(at, color);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  // ---------- shared scenery pieces ----------
  function drawMara(x, t, walking) {
    const bob = walking ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 1.6) * 1.5;
    const y = WALK.floorY - bob;
    // coat (a clear silhouette: a long rust-red trapezoid coat, dark trousers,
    // boots, and a yellow sou'wester hat that reads at thumbnail size)
    ctx.fillStyle = '#9c3d2e';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 118); ctx.lineTo(x + 24, y - 118); ctx.lineTo(x + 36, y - 34); ctx.lineTo(x - 36, y - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a3427';
    ctx.beginPath();
    ctx.moveTo(x, y - 118); ctx.lineTo(x + 24, y - 118); ctx.lineTo(x + 36, y - 34); ctx.lineTo(x, y - 34); ctx.closePath(); ctx.fill();
    rect(x - 26, y - 34, 16, 22, '#2e2a26'); rect(x + 10, y - 34, 16, 22, '#2e2a26'); // trousers
    rect(x - 30, y - 14, 18, 12, '#3a2a1c'); rect(x + 12, y - 14, 18, 12, '#3a2a1c'); // boots
    circle(x, y - 140, 21, '#e8b98d'); // face
    tri(x - 26, y - 148, x + 26, y - 148, x, y - 178, '#e9b83a'); // sou'wester hat
    rect(x - 28, y - 150, 56, 7, '#c9973f');
    circle(x - 7, y - 142, 2.6, PALETTE.ink); circle(x + 8, y - 142, 2.6, PALETTE.ink);
    rect(x - 4, y - 128, 9, 3, '#a85f32');
    // lantern in hand
    rect(x + 30, y - 104, 15, 20, PALETTE.brass); circle(x + 37, y - 94, 4, PALETTE.lampGlow);
  }

  function drawBram(x, t) {
    const y = WALK.floorY;
    // seated figure: a slate-blue trapezoid coat, white beard, flat cap
    ctx.fillStyle = '#44586b';
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 120); ctx.lineTo(x + 26, y - 120); ctx.lineTo(x + 40, y - 30); ctx.lineTo(x - 40, y - 30); ctx.closePath(); ctx.fill();
    rect(x - 34, y - 32, 20, 20, '#2c3a49'); rect(x + 14, y - 32, 20, 20, '#2c3a49');
    circle(x, y - 142, 22, '#dcb18a');
    // white beard and cap
    tri(x - 16, y - 132, x + 16, y - 132, x, y - 96, '#e8e4da');
    rect(x - 24, y - 160, 48, 10, '#2c3a49'); rect(x - 24, y - 152, 48, 5, '#57708a');
    circle(x - 8, y - 144, 2.6, PALETTE.ink); circle(x + 9, y - 144, 2.6, PALETTE.ink);
    text('Bram', x, y - 186, 15, PALETTE.parchment, 'center', FONT_UI, true);
  }

  function seaBand(y0, h, t) {
    grad(0, y0, 1280, h, [[0, PALETTE.sea], [1, PALETTE.seaDeep]]);
    ctx.strokeStyle = 'rgba(220,240,245,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i += 1) {
      const yy = y0 + 14 + i * (h / 9) + Math.sin(t * 1.3 + i) * 2;
      ctx.beginPath(); ctx.moveTo((i * 173) % 1100, yy); ctx.lineTo((i * 173) % 1100 + 90, yy); ctx.stroke();
    }
  }

  // ---------- rooms ----------
  function drawCottage(state, t) {
    grad(0, 0, 1280, VIEW.sceneBottom, [[0, '#6d4a2f'], [0.7, '#7d5736'], [1, '#5d3d24']]);
    rect(0, 430, 1280, 118, '#4a2f1d'); // floorboards
    for (let i = 0; i < 12; i += 1) rect(i * 110, 430, 3, 118, '#3c2716');
    // window with storm outside
    rect(790, 70, 220, 190, '#243447'); rect(790, 70, 220, 190, 'rgba(95,163,184,0.18)');
    rect(892, 70, 6, 190, '#2c1c10'); rect(790, 160, 220, 6, '#2c1c10');
    rect(782, 62, 236, 10, '#2c1c10'); rect(782, 258, 236, 10, '#2c1c10');
    // fireplace
    rect(52, 112, 186, 190, '#5a4a42'); rect(74, 150, 142, 130, '#241612');
    const fl = 8 + Math.sin(t * 9) * 3 + Math.sin(t * 23) * 2;
    tri(110, 278, 145, 278 - 52 - fl, 180, 278, '#e07b2a'); tri(126, 278, 145, 278 - 30 - fl, 164, 278, '#f2c94c');
    rect(44, 104, 202, 14, '#3c2716');
    // desk + drawer
    rect(108, 292, 170, 20, '#3c2716'); rect(124, 312, 138, 66, '#54381f'); rect(182, 336, 22, 10, PALETTE.brass);
    rect(196, 258, 62, 34, '#7a2e35'); rect(202, 264, 50, 4, '#e6ddc4'); rect(202, 274, 50, 4, '#e6ddc4'); text('tide tables', 288, 300, 13, PALETTE.parchmentDim, 'left');
    // kettle on hob
    circle(404, 330, 34, '#2e2a26'); rect(382, 292, 44, 14, '#2e2a26'); tri(370, 330, 344, 318, 372, 344, '#2e2a26');
    if (state.flags.kettleBoiled) { circle(352, 292, 5, 'rgba(255,255,255,0.6)'); circle(358, 272, 7, 'rgba(255,255,255,0.45)'); }
    // shelf
    rect(532, 196, 206, 10, '#3c2716'); rect(552, 158, 30, 38, '#7a5a24'); rect(596, 150, 44, 46, '#5d6e46'); rect(654, 162, 52, 34, '#7a2e35');
    text('storm matches', 560, 140, 13, PALETTE.parchmentDim, 'left');
    // rug + table
    ctx.fillStyle = '#7a2e35'; ctx.beginPath(); ctx.ellipse(620, 492, 260, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8f3a42'; ctx.beginPath(); ctx.ellipse(620, 492, 190, 24, 0, 0, Math.PI * 2); ctx.fill();
    // door
    rect(1086, 182, 138, 262, '#3c2716'); rect(1104, 204, 102, 100, '#54381f'); rect(1104, 322, 102, 100, '#54381f'); circle(1196, 322, 7, PALETTE.brass);
    // Bram's chair first, so he sits in it rather than behind it
    rect(884, 392, 92, 12, '#3c2716'); rect(884, 322, 12, 82, '#3c2716'); rect(964, 322, 12, 82, '#3c2716'); rect(884, 322, 92, 10, '#54381f');
    drawBram(930, t);
  }

  function drawJetty(state, t) {
    grad(0, 0, 1280, 330, [[0, '#3a4666'], [0.6, '#a85f32'], [1, '#e9a75a']]); // dusk sky
    circle(1080, 120, 44, '#f6d488'); circle(1080, 120, 62, 'rgba(246,212,136,0.25)');
    seaBand(330, 120, t);
    // distant lighthouse silhouette on the point
    tri(1150, 330, 1210, 330, 1188, 130, '#222b3a'); rect(1172, 108, 34, 26, '#222b3a');
    // jetty planks
    grad(0, 430, 1280, 118, [[0, '#6d4a2f'], [1, '#4a2f1d']]);
    for (let i = 0; i < 10; i += 1) rect(i * 132, 430, 4, 118, '#38220f');
    for (let i = 0; i < 6; i += 1) { rect(90 + i * 210, 392, 14, 60, '#38220f'); }
    // tool post + hook
    rect(186, 210, 12, 190, '#38220f'); rect(150, 236, 92, 12, '#38220f');
    if (!state.inventory.includes('spanner')) { rect(188, 258, 10, 42, '#9aa3ab'); rect(180, 252, 26, 12, '#9aa3ab'); }
    // washing line
    ctx.strokeStyle = '#d8cfb8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(460, 140); ctx.lineTo(720, 122); ctx.stroke();
    rect(492, 138, 52, 66, '#b8c4c9'); if (!state.inventory.includes('rag')) { rect(580, 130, 58, 62, '#e6ddc4'); rect(580, 130, 58, 8, PALETTE.brass); } rect(664, 126, 40, 54, '#7a2e35');
    // crate
    rect(826, 336, 170, 104, '#7d5736'); rect(826, 336, 170, 14, '#54381f'); rect(826, 382, 170, 10, '#54381f'); rect(826, 426, 170, 14, '#54381f');
    for (const [cx, cy] of [[840, 350], [968, 350], [840, 412], [968, 412]]) circle(cx, cy, 6, state.flags.crateOpened ? '#3c2716' : '#8f8f8f');
    text('LAMP WICKS', 911, 376, 16, '#2c1c10', 'center', FONT_UI, true); text('KEEP DRY', 911, 400, 12, '#2c1c10', 'center', FONT_UI, true);
    if (state.flags.crateOpened) tri(826, 336, 996, 336, 970, 292, '#54381f');
    // rowboat
    ctx.fillStyle = '#44586b'; ctx.beginPath(); ctx.moveTo(1010, 428); ctx.lineTo(1240, 428); ctx.lineTo(1200, 466); ctx.lineTo(1050, 466); ctx.closePath(); ctx.fill();
    rect(1090, 404, 6, 44, '#38220f');
    // the gull, on a post
    const gy = 356 + Math.sin(t * 2.2) * 2;
    circle(678, gy, 17, '#eef1f5'); circle(694, gy - 12, 10, '#eef1f5'); tri(702, gy - 12, 720, gy - 8, 702, gy - 5, '#e9a75a');
    rect(674, gy + 14, 4, 18, '#e9a75a');
    for (let i = 0; i < gulls.length; i += 1) { const gx = (gulls[i] * 1100 + t * 22 * (1 + i * 0.2)) % 1250; const gy2 = 50 + gulls[i] * 90; text('~', gx, gy2, 22, '#d8cfb8', 'center'); }
  }

  function drawBase(state, t) {
    grad(0, 0, 1280, VIEW.sceneBottom, [[0, '#4d4a52'], [1, '#33313a']]);
    for (let r = 0; r < 6; r += 1) for (let c = 0; c < 9; c += 1) rect(c * 146 + (r % 2) * 60, r * 92, 128, 76, r % 2 ? '#45424c' : '#4d4a52');
    rect(0, 452, 1280, 96, '#28252e');
    // door back to jetty
    rect(42, 196, 112, 252, '#2c1c10'); rect(58, 216, 80, 96, '#3c2a18'); circle(140, 330, 6, PALETTE.brass);
    // oil barrel
    ctx.fillStyle = '#5d6e46'; ctx.beginPath(); ctx.ellipse(240, 272, 72, 20, 0, 0, Math.PI * 2); ctx.fill();
    rect(168, 272, 144, 150, '#55663f'); rect(168, 330, 144, 12, '#42502f'); rect(168, 392, 144, 12, '#42502f');
    rect(292, 300, 22, 10, PALETTE.brass); text('LAMP OIL', 240, 452, 15, PALETTE.parchment, 'center', FONT_UI, true);
    // logbook table
    rect(462, 330, 170, 14, '#3c2716'); rect(478, 344, 12, 80, '#3c2716'); rect(604, 344, 12, 80, '#3c2716');
    rect(496, 302, 96, 30, '#e6ddc4'); rect(496, 302, 96, 6, '#7a2e35'); text('LOG', 544, 324, 14, PALETTE.ink, 'center', FONT_UI, true);
    // toolbox (+ the oil can, until taken)
    rect(694, 366, 142, 62, '#7a2e35'); rect(694, 366, 142, 12, '#5d2129'); rect(748, 352, 34, 14, '#3c2716');
    if (!state.inventory.includes('oilCanEmpty') && !state.inventory.includes('oilCanFull')) { rect(872, 356, 30, 44, '#9aa3ab'); rect(884, 344, 8, 14, '#9aa3ab'); text('oil can', 887, 424, 13, PALETTE.parchmentDim, 'center'); }
    // winding stairs, painted as a rising spiral suggestion
    for (let i = 0; i < 7; i += 1) { rect(1000 + i * 30, 400 - i * 46, 190 - i * 18, 16, '#5a564e'); }
    tri(1006, 414, 1196, 120, 1196, 414, 'rgba(0,0,0,0.18)');
    text('up to the lamp →', 1096, 84, 16, PALETTE.parchment, 'center', FONT_UI, true);
  }

  function drawLantern(state, t) {
    grad(0, 0, 1280, VIEW.sceneBottom, [[0, '#131c2c'], [0.65, '#1d2f47'], [1, '#243447']]);
    for (let i = 0; i < stars.length; i += 3) circle(stars[i] * 1260, stars[i + 1] * 300, 1.6, 'rgba(255,255,255,0.7)');
    seaBand(392, 156, t);
    // a ship, far off
    rect(980, 372, 90, 16, '#0d1420'); tri(1062, 372, 1092, 372, 1062, 344, '#0d1420'); circle(1010, 364, 4, '#ffd97a'); circle(1046, 364, 4, '#ffd97a');
    // the beam, once lit
    if (state.flags.lampLit) {
      const sweep = Math.sin(t * 0.55) * 0.16;
      ctx.save(); ctx.translate(640, 225); ctx.rotate(sweep);
      const beam = ctx.createLinearGradient(0, 0, 620, 0);
      beam.addColorStop(0, 'rgba(255,233,168,0.85)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(620, -86); ctx.lineTo(620, 86); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
      ctx.restore();
      circle(640, 225, 120, 'rgba(255,233,168,0.20)');
    }
    // floor + gallery rail
    rect(0, 452, 1280, 96, '#2b2118'); for (let i = 0; i < 16; i += 1) rect(i * 82, 438, 6, 34, '#171310');
    rect(0, 432, 1280, 8, PALETTE.brass);
    // window (left)
    rect(92, 108, 256, 232, 'rgba(95,163,184,0.14)'); rect(92, 108, 256, 232, 'rgba(0,0,0,0)');
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 6; ctx.strokeRect(92, 108, 256, 232); ctx.beginPath(); ctx.moveTo(220, 108); ctx.lineTo(220, 340); ctx.stroke();
    // the great lamp + Fresnel lens
    rect(596, 352, 88, 22, PALETTE.brass); rect(610, 374, 60, 58, '#3c2f16');
    for (let i = 0; i < 5; i += 1) { ctx.strokeStyle = i % 2 ? '#d9b45f' : '#f0c268'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(640, 218, 92 - i * 6, 118 - i * 10, 0, 0, Math.PI * 2); ctx.stroke(); }
    const core = state.flags.lampLit ? PALETTE.lampGlow : (state.flags.wickIn ? '#6d5836' : '#3a3f47');
    circle(640, 218, 34, core); rect(634, 246, 12, 34, state.flags.wickIn ? '#e6ddc4' : '#555b63');
    if (state.flags.oilIn) rect(606, 330, 68, 10, '#c9973f');
    if (state.flags.lensClean) circle(586, 150, 7, 'rgba(255,255,255,0.85)');
    if (state.flags.lampLit) text('SHE BURNS', 640, 402, 17, PALETTE.lampGlow, 'center', FONT_UI, true);
    // ship's bell
    tri(962, 258, 1018, 258, 990, 306, PALETTE.brass); circle(990, 314, 8, PALETTE.brassBright); rect(986, 232, 8, 28, '#3c2716');
    // stairs down hatch
    rect(56, 392, 140, 60, '#171310'); for (let i = 0; i < 4; i += 1) rect(66, 400 + i * 13, 120, 6, '#3c2f16');
  }

  const PAINTERS = { cottage: drawCottage, jetty: drawJetty, base: drawBase, lantern: drawLantern };

  function drawHotspotTags(state, hover, showAll) {
    const room = ROOMS[state.room];
    for (const h of room.hotspots) {
      const isHover = hover && hover.id === h.id;
      if (!showAll && !isHover) {
        circle(h.x + h.w / 2, h.y + h.h / 2, 3, 'rgba(240,194,104,0.55)');
        continue;
      }
      ctx.strokeStyle = isHover ? PALETTE.brassBright : 'rgba(240,194,104,0.75)';
      ctx.lineWidth = isHover ? 3 : 2;
      ctx.setLineDash([7, 5]); ctx.strokeRect(h.x, h.y, h.w, h.h); ctx.setLineDash([]);
      const label = h.label;
      ctx.font = `600 14px ${FONT_UI}`;
      const w = ctx.measureText(label).width + 16;
      const lx = Math.min(Math.max(h.x + h.w / 2 - w / 2, 6), 1280 - w - 6);
      const ly = Math.max(h.y - 28, 6);
      rect(lx, ly, w, 22, 'rgba(23,19,16,0.88)');
      text(label, lx + w / 2, ly + 16, 14, PALETTE.brassBright, 'center', FONT_UI, true);
    }
  }

  function drawItemIcon(item, cx, cy, scale = 1) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
    if (item === 'brassKey') { circle(-6, 0, 8, PALETTE.brassBright); rect(0, -3, 20, 6, PALETTE.brassBright); rect(12, 2, 5, 8, PALETTE.brassBright); rect(19, 2, 5, 6, PALETTE.brassBright); }
    else if (item === 'matches') { rect(-14, -10, 28, 20, '#7a2e35'); rect(-14, -10, 28, 6, '#e6ddc4'); rect(-4, -16, 4, 12, '#c9973f'); circle(0, -16, 3, '#e07b2a'); }
    else if (item === 'tea') { rect(-13, -6, 26, 14, '#eef1f5'); tri(12, -2, 22, 2, 12, 6, '#eef1f5'); rect(-10, -14, 20, 6, '#a85f32'); }
    else if (item === 'oilCanEmpty' || item === 'oilCanFull') { rect(-11, -14, 22, 30, item === 'oilCanFull' ? '#c9973f' : '#9aa3ab'); rect(-3, -22, 6, 9, '#6d7278'); rect(-11, 2, 22, 5, '#3c3f45'); }
    else if (item === 'spanner') { circle(-10, -8, 8, '#c8ced4'); rect(-6, -4, 24, 7, '#c8ced4'); circle(16, 8, 6, '#c8ced4'); }
    else if (item === 'rag') { ctx.fillStyle = '#e6ddc4'; ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(14, -14); ctx.lineTo(10, 14); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill(); }
    else if (item === 'wick') { rect(-4, -16, 8, 30, '#eef1f5'); tri(-4, -16, 4, -16, 0, -24, '#e07b2a'); rect(-12, 12, 24, 5, PALETTE.brass); }
    ctx.restore();
  }

  function wrapText(value, maxWidth, size) {
    ctx.font = `${size}px ${FONT}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; } else line = next;
    }
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }

  /** Paint one whole frame. `ui` carries dialogue, hover, cursor label and shot mode. */
  function draw(state, ui, t) {
    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    const ox = (canvas.width - VIEW.width * scale) / 2;
    const oy = (canvas.height - VIEW.height * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    rect(0, 0, canvas.width, canvas.height, '#0d0b09');
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VIEW.width, VIEW.height); ctx.clip();

    PAINTERS[state.room](state, t);
    if (state.room === 'lantern' && state.flags.finished) {
      rect(340, 18, 600, 44, 'rgba(23,19,16,0.82)');
      text('★  THE LIGHT IS TURNING AGAIN  ★', 640, 48, 21, PALETTE.lampGlow, 'center', FONT_UI, true);
    }
    drawMara(state.playerX, t, state.walking);
    drawHotspotTags(state, ui.hover, ui.showHotspots);

    // objective ribbon
    rect(0, 0, 1280, 34, 'rgba(13,11,9,0.78)');
    text(`${ROOM_TITLES[state.room]}  ·  ${state.objective}`, 14, 23, 15, PALETTE.parchment, 'left', FONT_UI);
    if (ui.muted) text('muted (M)', 1266, 23, 13, PALETTE.parchmentDim, 'right', FONT_UI);

    // dialogue box
    rect(0, VIEW.dialogueY, 1280, VIEW.dialogueH, PALETTE.dialogueBg);
    rect(0, VIEW.dialogueY, 1280, 3, PALETTE.brass);
    if (ui.dialogue) {
      text(ui.dialogue.speaker, 26, VIEW.dialogueY + 30, 16, PALETTE.brassBright, 'left', FONT_UI, true);
      const lines = wrapText(ui.dialogue.text, 1180, 21);
      if (lines.length > 0) text(lines[0], 26, VIEW.dialogueY + 58, 21, PALETTE.parchment, 'left', FONT);
      if (lines.length > 1) text(lines.slice(1).join(' '), 26, VIEW.dialogueY + 84, 19, PALETTE.parchment, 'left', FONT);
      text(ui.queued > 0 ? 'click ▸ more' : 'click ▸', 1254, VIEW.dialogueY + 84, 13, PALETTE.parchmentDim, 'right', FONT_UI);
    } else {
      text(ui.cursorLabel || 'Click a glowing place to walk there and use it. Click an item, then a place, to use the item.', 26, VIEW.dialogueY + 56, 19, PALETTE.parchmentDim, 'left', FONT);
      text('H hint · M mute · Esc put item down', 1254, VIEW.dialogueY + 84, 13, PALETTE.parchmentDim, 'right', FONT_UI);
    }

    // inventory strip
    rect(0, VIEW.inventoryY, 1280, VIEW.inventoryH, PALETTE.inventoryBg);
    rect(0, VIEW.inventoryY, 1280, 3, PALETTE.brass);
    text('INVENTORY', 26, VIEW.inventoryY + 48, 15, PALETTE.parchmentDim, 'left', FONT_UI, true);
    const slot = 62; const startX = 150;
    for (let i = 0; i < 8; i += 1) {
      const x = startX + i * (slot + 10);
      const item = state.inventory[i];
      rect(x, VIEW.inventoryY + 9, slot, slot, item && state.selected === item ? PALETTE.slotSelected : PALETTE.slotBg);
      ctx.strokeStyle = item && state.selected === item ? PALETTE.brassBright : '#4a3a26'; ctx.lineWidth = 2; ctx.strokeRect(x, VIEW.inventoryY + 9, slot, slot);
      if (item) {
        drawItemIcon(item, x + slot / 2, VIEW.inventoryY + 36, 0.9);
        text(ITEM_DEFS[item].short, x + slot / 2, VIEW.inventoryY + 76 - 4, 11, PALETTE.parchment, 'center', FONT_UI);
      }
    }
    if (state.selected) text(`Using: ${ITEM_DEFS[state.selected].name} — click a place…`, 880, VIEW.inventoryY + 48, 16, PALETTE.brassBright, 'left', FONT_UI);
    else text('A storm, a ship, and one small light.', 880, VIEW.inventoryY + 48, 15, PALETTE.parchmentDim, 'left', FONT);

    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, drawItemIcon };
}
