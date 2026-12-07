# THE CLOCKWORK LIGHTHOUSE — a point and click adventure

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/algifarri/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/algifarri/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point and click adventure for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). The lamp of a small lighthouse has blown out in a storm, the mail boat is forty minutes from the rocks, and the old keeper's knees will not climb the stairs. You are Mara, the keeper's apprentice — in a rust-red coat and a yellow sou'wester — and tonight the light is yours to relight.

## The story and the puzzles

Four painted rooms — the keeper's cottage, the jetty at dusk, the foot of the lighthouse, and the lantern room — and one order that matters, which the game teaches you three ways (an old keeper, his logbook, and the lamp itself): **wick, oil, lens, match**. Do it backwards and the lamp refuses, with a reason each time.

- Find the **brass key** in your mother's desk drawer, and the **storm matches** on the high shelf.
- Brew a **cup of tea** at the kettle and carry it to Old Bram: he remembers more with warm hands — where the oil can hangs, what the lamp wants, and who is steering the mail boat. Bram's lines change with what you have done for him and what you have lit.
- On the jetty, take the **spanner** from its tool hook and the **linen rag** from the washing line (mind the one-legged gull, who has supervised the jetty for nine years and has never once helped), and open the stencilled **wick crate**.
- Unlock the lighthouse gate with the brass key. At the tower's foot, take the empty **oil can** from the toolbox, fill it at the **oil barrel**, and read the keeper's logbook — your mother once relit this lamp in eleven minutes.
- Upstairs: seat the **wick**, pour the **oil**, polish the **Fresnel lens** with the rag, then — and only then — strike a **match**. The beam swings out over the water and the mail boat turns safe for home.

Every step is completable, every refusal explains itself, and a hint is always one key away.

## How to play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) — the game runs fully offline, no network requests, no libraries, no build step.

| Action | How |
|---|---|
| Walk / look / use | Click a glowing, labelled place in the scene |
| Use an item | Click the item in the inventory strip, then click a place |
| Advance dialogue | Click, or press Enter / Space |
| Hint | H |
| Mute | M |
| Put an item down | Esc |
| Show every hotspot | Hold Shift |
| Walk a step | Arrow keys / A, D |

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot, the walk-to loop, screenshot scenes' runner
- `game/src/world.js` — the story state and every puzzle rule: the lamp's order, Bram's memory, the gate, the ending
- `game/src/rooms.js` — the geography: four rooms, their hotspots and exits
- `game/src/render.js` — all painting: the four rooms, Mara and Bram, hotspot tags, dialogue box, inventory strip and item icons
- `game/src/dialogue.js` — the dialogue queue
- `game/src/audio.js` — WebAudio-synthesised clicks, chimes, pouring and the foghorn; no audio files
- `game/src/config.js` — layout, palette and item definitions in one place
- `game/src/input.js` — pointer and keyboard, in stage coordinates
- `game/src/shots.js` — the staged screenshot scenes (real mid-story states of the real game)
- `game/src/random.js` — the seeded generator behind the painted stars and gulls
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — four real renders of the game's own code: the cottage, the jetty, the lamp, and the ending
