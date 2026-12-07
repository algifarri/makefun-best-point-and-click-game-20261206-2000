// The Clockwork Lighthouse — every layout number and colour in one place.
// The stage is a fixed 1280x720 logical canvas: a painted scene on top,
// a dialogue box under it, and an inventory strip along the very bottom.

export const VIEW = { width: 1280, height: 720, sceneBottom: 548, dialogueY: 548, dialogueH: 92, inventoryY: 640, inventoryH: 80 };
export const WALK = { speed: 340, floorY: 492, minX: 56, maxX: 1224 };
export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const PALETTE = {
  ink: '#1d1710',
  parchment: '#f3e5c3',
  parchmentDim: '#cdbb92',
  brass: '#c9973f',
  brassBright: '#f0c268',
  copper: '#a85f32',
  seaDeep: '#17384a',
  sea: '#2a617d',
  seaLight: '#5fa3b8',
  storm: '#2c3444',
  warm: '#ffca7a',
  lampGlow: '#ffe9a8',
  dialogueBg: '#201812',
  inventoryBg: '#171310',
  slotBg: '#2b2118',
  slotSelected: '#6d4c1e',
  good: '#9fd48a',
  bad: '#e08a7a',
};

export const ITEM_DEFS = {
  brassKey: { name: 'Brass key', short: 'Key' },
  matches: { name: 'Storm matches', short: 'Matches' },
  tea: { name: 'Cup of tea', short: 'Tea' },
  oilCanEmpty: { name: 'Oil can (empty)', short: 'Oil can' },
  oilCanFull: { name: 'Oil can (full)', short: 'Oil can' },
  spanner: { name: 'Spanner', short: 'Spanner' },
  rag: { name: 'Linen rag', short: 'Rag' },
  wick: { name: 'Fresh wick', short: 'Wick' },
};

export const ROOM_TITLES = {
  cottage: "Keeper's Cottage",
  jetty: 'The Jetty at Dusk',
  base: 'Foot of the Lighthouse',
  lantern: 'The Lantern Room',
};
