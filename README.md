# CRANE & IRON

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/nyaa-desu/makefun-fighting-game-20261129/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/nyaa-desu/makefun-fighting-game-20261129/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**CRANE & IRON: duel on Lantern Bridge over the Koi River at dusk — 2 fighters, 6 moves each, 3 rounds, 60s timer, 2 specials, 1 referee**

A complete two-player fighting game that plays offline in a desktop browser
from its own static files. Lin the White Crane — a crane stylist who never
throws the same feather twice — meets Boro the Iron Ox — a brawler who
learned to fight by pushing river barges — on the stone bridge Old Master Fen
has refereed for forty years. Paper lanterns sway overhead, koi drift in the
river below, and the first fighter to take 2 rounds keeps the bridge.

## Play

Open `game/index.html` in a desktop browser, or serve `game/` with any static
server (`node serve.ts` serves it on http://localhost:8080).

- **Player 1 (Lin, teal):** A / D move, W jump, S crouch — F jab, G heavy,
  H kick, J low sweep, K hold to block, L special (Crane Cyclone, needs a
  full meter).
- **Player 2 (Boro, rust):** Arrow keys move / jump / crouch — `,` jab,
  `.` heavy, `/` kick, M Horn Uppercut, N hold to block, Enter special
  (Ox Rush, needs a full meter).
- **Enter** starts the fight; **R** rematches after a win; **M** mutes.

Every move has its own reach, startup and recovery: the jab is fast and
short, the kick reaches furthest, the sweep knocks down, the uppercut hits
hard up close, and each special spends a meter built by landing hits. Hits
freeze the action for a frame (hitstop), throw sparks, shake the screen on
heavy connects, and print floating damage — counters pay +25%, blocks hold
for chip damage only and read as a blue guard flash. Rounds end on KO or on
the 60-second timer; the match is best of 3, first to 2 rounds.

## What's inside

- `game/index.html` — the page, canvas + HUD shell.
- `game/src/config.js` — tuning, the dusk palette, the arena, both fighters,
  all six moves each, and Old Master Fen's lines.
- `game/src/input.js` — two players on one keyboard, with an input buffer so
  an attack pressed early still comes out.
- `game/src/fighters.js` — fighter state: idle / walk / jump / crouch /
  attack / block / hitstun / KO, and per-move hit counts.
- `game/src/combat.js` — hit resolution, hitstop, knockback, meter, rounds,
  timer, the event log and floating feedback.
- `game/src/render.js` — the dusk bridge stage, the built vector sprites,
  HUD, side panels, bottom duel log, title and win screens.
- `game/src/audio.js` — synthesized hits, blocks, whooshes, the KO bell and
  a low lantern drone (WebAudio, no files).
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — boot, fixed-step loop, title → fight → KO → rematch.
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output dir and writes `dossier.json`.

## Screenshots

Four real renders of the game in a desktop browser, staged by `?shot=`:

1. `1-cover.jpg` — the climactic final round: round 3, 7 seconds left, Lin
   at 18 HP, Boro's Ox Rush landing as a counter with sparks.
2. `2-title.jpg` — the title screen, both fighters posed on the bridge.
3. `3-block.jpg` — Lin's Crane Cyclone meeting Boro's held block.
4. `4-ko.jpg` — the win screen: Lin takes the bridge 2–1, round breakdown
   and rematch.

## License

MIT — see [LICENSE](LICENSE). Original game, art, sounds and names.
