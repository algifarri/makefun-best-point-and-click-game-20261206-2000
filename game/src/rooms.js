// Room and hotspot definitions: where things are, where Mara walks to use
// them, and where each exit leads. Story logic lives in world.js; this file
// is only geography, so a room can be re-blocked without touching a puzzle.

export const ROOMS = {
  cottage: {
    title: "Keeper's Cottage",
    hotspots: [
      { id: 'drawer', label: 'Desk drawer', x: 118, y: 300, w: 150, h: 74, walkX: 200 },
      { id: 'bram', label: 'Old Bram', x: 872, y: 218, w: 118, h: 218, walkX: 812 },
      { id: 'kettle', label: 'Kettle', x: 356, y: 286, w: 96, h: 84, walkX: 404 },
      { id: 'shelf', label: 'High shelf', x: 540, y: 150, w: 190, h: 56, walkX: 620 },
      { id: 'fire', label: 'Fireplace', x: 60, y: 120, w: 170, h: 180, walkX: 250 },
      { id: 'doorJetty', label: 'Door to the jetty', x: 1090, y: 190, w: 130, h: 250, walkX: 1120, exit: 'jetty', entryX: 150 },
    ],
  },
  jetty: {
    title: 'The Jetty at Dusk',
    hotspots: [
      { id: 'spannerHook', label: 'Tool hook', x: 150, y: 250, w: 92, h: 92, walkX: 200 },
      { id: 'washingLine', label: 'Washing line', x: 470, y: 128, w: 240, h: 96, walkX: 580 },
      { id: 'crate', label: 'Stencilled crate', x: 826, y: 330, w: 170, h: 110, walkX: 900 },
      { id: 'boat', label: 'Rowboat', x: 1020, y: 350, w: 210, h: 80, walkX: 1080 },
      { id: 'gull', label: 'One-legged gull', x: 640, y: 300, w: 80, h: 70, walkX: 690 },
      { id: 'pathCottage', label: 'Path to the cottage', x: 20, y: 330, w: 100, h: 120, walkX: 90, exit: 'cottage', entryX: 1080 },
      { id: 'gateBase', label: 'Lighthouse gate', x: 1140, y: 120, w: 120, h: 220, walkX: 1160, exit: 'base', entryX: 130, gated: true },
    ],
  },
  base: {
    title: 'Foot of the Lighthouse',
    hotspots: [
      { id: 'barrel', label: 'Oil barrel', x: 170, y: 260, w: 140, h: 170, walkX: 260 },
      { id: 'logbook', label: "Keeper's logbook", x: 470, y: 300, w: 150, h: 60, walkX: 540 },
      { id: 'toolbox', label: 'Toolbox', x: 700, y: 360, w: 130, h: 70, walkX: 760 },
      { id: 'stairsUp', label: 'Winding stairs', x: 1010, y: 90, w: 190, h: 330, walkX: 1060, exit: 'lantern', entryX: 180 },
      { id: 'doorJetty2', label: 'Door to the jetty', x: 40, y: 200, w: 110, h: 240, walkX: 110, exit: 'jetty', entryX: 1120 },
    ],
  },
  lantern: {
    title: 'The Lantern Room',
    hotspots: [
      { id: 'lamp', label: 'The great lamp', x: 520, y: 120, w: 240, h: 250, walkX: 640 },
      { id: 'lens', label: 'Fresnel lens', x: 545, y: 95, w: 190, h: 120, walkX: 640 },
      { id: 'window', label: 'Storm window', x: 90, y: 110, w: 260, h: 230, walkX: 220 },
      { id: 'shipBell', label: "Ship's bell", x: 960, y: 250, w: 100, h: 110, walkX: 990 },
      { id: 'stairsDown', label: 'Stairs down', x: 60, y: 380, w: 130, h: 110, walkX: 130, exit: 'base', entryX: 1030 },
    ],
  },
};

export function hotspotAt(roomId, x, y) {
  const room = ROOMS[roomId];
  if (!room) return null;
  for (let i = room.hotspots.length - 1; i >= 0; i -= 1) {
    const h = room.hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
