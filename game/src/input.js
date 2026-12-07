// Pointer and keyboard input, translated into logical 1280x720 stage
// coordinates so the rest of the game never thinks about window sizes.

import { VIEW } from './config.js';

export function createInput(canvas, handlers) {
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const ox = (rect.width - VIEW.width * scale) / 2;
    const oy = (rect.height - VIEW.height * scale) / 2;
    return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter' || event.code === 'Space') { handlers.onConfirm(); event.preventDefault(); }
    else if (event.code === 'Escape') handlers.onCancel();
    else if (event.code === 'KeyH') handlers.onHint();
    else if (event.code === 'KeyM') handlers.onMute();
    else if (event.code === 'ArrowLeft' || event.code === 'KeyA') handlers.onWalkKey(-1);
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') handlers.onWalkKey(1);
  });
  return { toStage };
}

/** Which inventory slot (index) a stage point falls in, or -1. */
export function inventorySlotAt(x, y) {
  if (y < VIEW.inventoryY + 9 || y > VIEW.inventoryY + 71) return -1;
  const slot = 62; const startX = 150;
  for (let i = 0; i < 8; i += 1) {
    const sx = startX + i * (slot + 10);
    if (x >= sx && x <= sx + slot) return i;
  }
  return -1;
}
