// The Clockwork Lighthouse — story state and every puzzle rule.
// Mara, the keeper's apprentice, must relight the lamp before the mail boat
// reaches the rocks. Bram remembers what she does; the lamp remembers the
// order she does it in. No drawing and no browser live in this file.

import { createDialogue } from './dialogue.js';

export const OBJECTIVE_START = 'The lamp is out and the mail boat is coming. Find a way to relight it.';
export const OBJECTIVE_MID = 'Wick, oil and a clean lens — then a match. Bram may know the order.';
export const OBJECTIVE_DONE = 'The light is turning again. The mail boat is safe.';

export function createWorld() {
  const dialogue = createDialogue();
  const state = {
    room: 'cottage',
    playerX: 430,
    facing: 1,
    walking: false,
    inventory: [],
    selected: null,
    flags: {
      talkedBram: 0, gotTeaTip: false, gaveTea: false, bramNamedBoat: false,
      drawerOpened: false, kettleBoiled: false, crateOpened: false,
      gateUnlocked: false, readLog: false, toolboxSearched: false,
      wickIn: false, oilIn: false, lensClean: false, lampLit: false,
      gullFed: false, bellRung: false, finished: false,
    },
    objective: OBJECTIVE_START,
    moves: 0,
  };

  function has(item) { return state.inventory.includes(item); }
  function give(item) { if (!has(item)) state.inventory.push(item); }
  function take(item) { state.inventory = state.inventory.filter((i) => i !== item); if (state.selected === item) state.selected = null; }
  function say(...lines) { dialogue.sayAll(lines); }

  function bramTalk() {
    const f = state.flags;
    f.talkedBram += 1;
    if (f.lampLit) {
      say(['Bram', 'There she turns. Your mother kept that light twenty years, Mara. She would have liked your tea.'],
        ['Mara', 'She would have liked that you finally drank some, more like.']);
      return 'talk';
    }
    if (f.gaveTea && !f.bramNamedBoat) {
      f.bramNamedBoat = true;
      say(['Bram', 'Ah — warm hands at last. Listen: the lamp wants a fresh wick first, oil second, and a clean lens before any flame.'],
        ['Bram', 'Do it backwards and she smokes like a chimney and blinds nobody but us. Wick, oil, lens, match.'],
        ['Mara', 'Wick, oil, lens, match. And the mail boat?'],
        ['Bram', 'Forty minutes out, with my grandson steering her. So — no pressure, love.']);
      state.objective = OBJECTIVE_MID;
      return 'talk';
    }
    if (f.talkedBram === 1) {
      say(['Bram', 'Lamp blew out at the change of the wind, and my knees will not climb those stairs tonight.'],
        ['Mara', 'Then I climb them. What does she need?'],
        ['Bram', 'A fresh wick, oil, and her lens wiped clean — in that order. The crate on the jetty holds wicks.'],
        ['Bram', 'And the lighthouse gate wants the brass key. It was in your mother\'s desk, last I knew.']);
      f.gotTeaTip = true;
      return 'talk';
    }
    if (!f.gaveTea) {
      say(['Bram', 'Kettle\'s on the hob, if your hands are as cold as mine. A cup of tea buys an old man a great deal of remembering.']);
      return 'talk';
    }
    say(['Bram', 'Wick, oil, lens, match. The boat is closer than it sounds, love.']);
    return 'talk';
  }

  function lampInteract(item) {
    const f = state.flags;
    if (f.lampLit) { say(['Mara', 'She burns steady and bright. Leave her be.']); return 'look'; }
    if (item === 'wick') {
      if (f.wickIn) { say(['Mara', 'The new wick is already seated.']); return 'denied'; }
      take('wick'); f.wickIn = true;
      say(['Mara', 'The fresh wick seats with a soft click, like it was waiting.'], ['Mara', 'One. Wick — done.']);
      return 'success';
    }
    if (item === 'oilCanFull') {
      if (!f.wickIn) { say(['Mara', 'Oil before the wick would soak the housing and drown it. Bram was clear: wick first.']); return 'denied'; }
      if (f.oilIn) { say(['Mara', 'The reservoir is already full.']); return 'denied'; }
      take('oilCanFull'); give('oilCanEmpty'); f.oilIn = true;
      say(['Mara', 'Oil runs in, dark gold, and the little gauge needle climbs.'], ['Mara', 'Two. Oil — done. Now the lens, before any flame.']);
      return 'pour';
    }
    if (item === 'oilCanEmpty') { say(['Mara', 'An empty can will not light anything. The barrel at the foot of the tower will fill it.']); return 'denied'; }
    if (item === 'rag') {
      say(['Mara', 'The rag is for the lens — the wide glass around the lamp, not the lamp itself.']);
      return 'denied';
    }
    if (item === 'matches') {
      if (!f.wickIn) { say(['Mara', 'There is nothing to light — the old wick is burnt to a stub. She needs a fresh wick first.']); return 'denied'; }
      if (!f.oilIn) { say(['Mara', 'A dry lamp and a match make only a smell. She needs oil second.']); return 'denied'; }
      if (!f.lensClean) { say(['Mara', 'Light her behind a salt-filmed lens and the beam dies at the glass. Clean the lens first — Bram\'s order.']); return 'denied'; }
      f.lampLit = true; f.finished = true; state.objective = OBJECTIVE_DONE;
      say(['Mara', 'The match takes. The wick catches — and the whole room blooms gold.'],
        ['Mara', 'The beam swings out over the water, slow and sure, and far off a ship\'s bell answers.'],
        ['Bram (from below)', 'I see her, Mara! I see her turning!'],
        ['Mara', 'The mail boat turns for the harbour mouth, safe inside the light. We did it. Wick, oil, lens, match.']);
      return 'ignite';
    }
    if (item) { say(['Mara', 'That does not belong in the lamp.']); return 'denied'; }
    // Plain look / touch.
    const missing = [];
    if (!f.wickIn) missing.push('a fresh wick');
    if (!f.oilIn) missing.push('oil');
    if (!f.lensClean) missing.push('a clean lens');
    if (missing.length === 0) say(['Mara', 'Wick in, oil in, lens shining. All she wants now is a match.']);
    else say(['Mara', `The great lamp, cold and patient. She still needs: ${missing.join(', ')}.`]);
    return 'look';
  }

  /** Interact with a hotspot, optionally with the selected inventory item. Returns an event word for sound. */
  function interact(hotspot, item) {
    const f = state.flags;
    state.moves += 1;
    switch (hotspot.id) {
      case 'drawer':
        if (has('brassKey') || f.drawerOpened) { say(['Mara', 'Ribbons, tide tables, and a photograph of a much younger Bram, grinning. Nothing else I need.']); return 'look'; }
        f.drawerOpened = true; give('brassKey');
        say(['Mara', 'Under the tide tables: the brass lighthouse key, still warm from the house.'], ['Mara', 'Mother\'s handwriting on the tag: "For when the wind changes."']);
        return 'pickup';
      case 'shelf':
        if (has('matches')) { say(['Mara', 'Tins of tea, a jar of mints, one very smug spider. I have what I need.']); return 'look'; }
        give('matches'); say(['Mara', 'Storm matches, in their tin. Waterproof, windproof, apprentice-proof.']);
        return 'pickup';
      case 'kettle':
        if (has('tea')) { say(['Mara', 'One cup is enough. Bram takes it with two sugars and no patience.']); return 'look'; }
        if (item && item !== 'tea') { say(['Mara', 'The kettle only makes tea. It has one talent and it is proud of it.']); return 'denied'; }
        f.kettleBoiled = true; give('tea');
        say(['Mara', 'The kettle sings. One cup of tea, strong enough to stand a spoon in.']);
        return 'pickup';
      case 'fire':
        say(['Mara', 'The fire has burned down to embers shaped, if I squint, exactly like my chances of a quiet evening.']);
        return 'look';
      case 'bram':
        if (item === 'tea') {
          take('tea'); f.gaveTea = true;
          say(['Bram', 'Oh. Oh, that is the stuff. Your mother\'s blend — you remembered.'],
            ['Bram', 'Then hear my remembering: the empty oil can hangs by the tower door, and I trust you with it. Take it when you pass.'],
            ['Mara', 'Consider it taken care of. Now — tell me about the lamp\'s order again, slowly.']);
          return 'success';
        }
        if (item) { say(['Bram', 'Keep your treasures, love. Talk is free, and so am I — tonight, at least.']); return 'denied'; }
        return bramTalk();
      case 'spannerHook':
        if (has('spanner')) { say(['Mara', 'Hooks for every tool, each painted with its own silhouette. The spanner is already in my hand.']); return 'look'; }
        give('spanner'); say(['Mara', 'The heavy spanner, smelling of rope tar. The jetty crate has met this spanner before, by the look of its bolts.']);
        return 'pickup';
      case 'washingLine':
        if (has('rag')) { say(['Mara', 'Socks, a shirt, and one glove waving at the sea. The rag is mine now.']); return 'look'; }
        give('rag'); say(['Mara', 'A clean linen rag, stiff with sea air. Perfect for a lens filmed with salt.']);
        return 'pickup';
      case 'crate':
        if (f.crateOpened) { say(['Mara', 'Straw, spare mantles, and a label in Bram\'s hand: "Wicks — the good ones." I have taken what I need.']); return 'look'; }
        if (item === 'spanner') {
          f.crateOpened = true; give('wick');
          say(['Mara', 'The spanner worries each bolt loose in turn. Inside, packed in straw: fresh lamp wicks.'], ['Mara', 'One wick, the good kind. That is the first of Bram\'s four.']);
          return 'success';
        }
        if (has('spanner')) { say(['Mara', 'Four rusty bolts. Select the spanner in my bag first — click it, then click the crate.']); return 'denied'; }
        say(['Mara', 'A stencilled crate: LAMP WICKS — KEEP DRY. Four rusty bolts hold it shut. I need a tool for those — the spanner hangs on the tool post, up the jetty.']);
        return 'denied';
      case 'boat':
        say(['Mara', 'The rowboat knocks gently against the piles, impatient as a dog at a door. The mail boat will not wait for rowers, though.']);
        return 'look';
      case 'gull':
        if (f.gullFed) { say(['Gull', 'It regards me with one golden eye, entirely satisfied with how the evening has gone for gulls.']); return 'look'; }
        f.gullFed = true;
        say(['Mara', 'The one-legged gull has supervised this jetty for nine years and has never once helped.'], ['Gull', 'It hops, considers the storm, and decides — loudly — that the light had better come back on.']);
        return 'look';
      case 'barrel':
        if (item === 'oilCanEmpty' || (!item && has('oilCanEmpty'))) {
          if (!has('oilCanEmpty')) { say(['Mara', 'Lamp oil, smelling of amber and patience. I need a can to carry it in.']); return 'denied'; }
          take('oilCanEmpty'); give('oilCanFull');
          say(['Mara', 'The barrel tap gurgles and the can grows heavy and warm. Lamp oil, enough for a long night.'], ['Mara', 'Two hands on this, all the way up the stairs.']);
          return 'pour';
        }
        if (has('oilCanFull')) { say(['Mara', 'The can is already full to the brim. Any more and I would be wearing it.']); return 'look'; }
        say(['Mara', 'The great oil barrel. Bram\'s oil can — the empty one by the tower door — is what I carry oil in.']);
        if (!has('oilCanEmpty') && !has('oilCanFull') && !f.gaveTea) say(['Mara', 'Though Bram has not actually said I may take it yet. Tea first, perhaps. Manners matter, even in a storm.']);
        return 'look';
      case 'logbook':
        f.readLog = true;
        say(['Mara', '"Lamp out, 1911: relit by E. Vane in eleven minutes." Mother. Eleven minutes.'], ['Mara', '"Note: she sulks if you oil her before the wick." Even the logbook knows the order. Wick, oil, lens, match.']);
        state.objective = OBJECTIVE_MID;
        return 'look';
      case 'toolbox':
        f.toolboxSearched = true;
        if (!has('oilCanEmpty') && !has('oilCanFull')) {
          give('oilCanEmpty');
          say(['Mara', 'In the toolbox, under a coil of spare wire: the keeper\'s empty oil can, dented like a well-told story.'], ['Mara', 'The barrel across the room will fill it. One can of oil, carried carefully up a hundred stairs.']);
          return 'pickup';
        }
        say(['Mara', 'Wire, fuses, a cork with three birthdays written on it. Nothing more I need.']);
        return 'look';
      case 'lamp':
        return lampInteract(item);
      case 'lens':
        if (item === 'rag') {
          if (f.lensClean) { say(['Mara', 'The lens already shines like a held breath.']); return 'look'; }
          if (!f.oilIn && f.wickIn) say(['Mara', 'I polish the great curved lens in slow circles, and the salt film gives up, panel by panel.'], ['Mara', 'Early, by Bram\'s order — but a clean lens harms nothing. It only must be clean before the flame.']);
          else say(['Mara', 'I polish the great curved lens in slow circles, and the salt film gives up, panel by panel.'], ['Mara', 'The glass clears like a window opening onto the whole black sea.']);
          f.lensClean = true;
          return 'success';
        }
        if (item) { say(['Mara', 'Only a soft rag belongs on that glass. Anything harder would scratch a hundred years of careful light.']); return 'denied'; }
        say([ 'Mara', f.lensClean ? 'The lens is clear as spring water.' : 'The Fresnel lens, a hundred glass prisms in a brass crown — every one filmed grey with salt.']);
        return 'look';
      case 'window':
        say(['Mara', f.lampLit ? 'Out there, the mail boat rounds the point, her windows lit, safe inside our beam.' : 'Out there, past the rain, a ship\'s light rises and dips — and there is no beam yet to guide her in. Hurry.']);
        return 'look';
      case 'shipBell':
        f.bellRung = true;
        say(['Mara', 'I ring the ship\'s bell once, the way keepers answer a passing boat: we are here, we are awake, hold on.']);
        return 'success';
      default:
        say(['Mara', 'Nothing to do there.']);
        return 'look';
    }
  }

  function tryGate() {
    if (state.flags.gateUnlocked) return true;
    if (has('brassKey')) {
      state.flags.gateUnlocked = true;
      say(['Mara', 'The brass key turns with a deep, satisfying clunk. The lighthouse gate swings wide.']);
      return true;
    }
    say(['Mara', 'Locked. The lighthouse gate wants the brass key — Bram said it was in my mother\'s desk, in the cottage.']);
    return false;
  }

  return { state, dialogue, interact, tryGate, has, give };
}
