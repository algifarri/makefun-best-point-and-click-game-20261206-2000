// Staged screenshot scenes behind ?shot=cover|jetty|lamp|end.
// Each one puts the real world into a real mid-story state — real inventory,
// real dialogue, real flags — and the renderer paints exactly that frame,
// so a screenshot is the game itself, never a mock-up.

export function stageShot(name, world) {
  const { state, dialogue } = world;
  state.selected = null;

  if (name === 'jetty') {
    state.room = 'jetty';
    state.playerX = 760;
    state.inventory = ['spanner', 'rag'];
    state.flags.crateOpened = false;
    state.objective = 'Open the stencilled crate on the jetty — the fresh wicks are inside.';
    dialogue.stage('Mara', 'Four rusty bolts on the wick crate. Good thing the spanner was hanging right where Bram always leaves it.');
    return;
  }
  if (name === 'lamp') {
    state.room = 'lantern';
    state.playerX = 430;
    state.inventory = ['wick', 'oilCanFull'];
    state.selected = 'wick';
    state.flags.gateUnlocked = true;
    state.flags.gaveTea = true;
    state.objective = 'Seat the fresh wick in the great lamp — wick first, then oil, then the lens.';
    dialogue.stage('Mara', 'Wick first, oil second, lens wiped clean, and only then a match. Bram\'s order. Mother\'s order, really.');
    return;
  }
  if (name === 'end') {
    state.room = 'lantern';
    state.playerX = 470;
    state.inventory = ['matches', 'rag'];
    state.flags.gateUnlocked = true;
    state.flags.wickIn = true;
    state.flags.oilIn = true;
    state.flags.lensClean = true;
    state.flags.lampLit = true;
    state.flags.finished = true;
    state.objective = 'The light is turning again. The mail boat is safe.';
    dialogue.stage('Mara', 'The beam swings out over the water, slow and sure — and far off, the mail boat turns safe for home.');
    return;
  }
  // cover (default): the cottage, the quest just given, two things already found.
  state.room = 'cottage';
  state.playerX = 560;
  state.inventory = ['brassKey', 'matches'];
  state.flags.drawerOpened = true;
  state.flags.talkedBram = 1;
  state.objective = 'The lamp is out and the mail boat is coming. Find a way to relight it.';
  dialogue.stage('Bram', 'Lamp blew out at the change of the wind. She wants a fresh wick, oil, and her lens wiped clean — in that order, Mara.');
}
