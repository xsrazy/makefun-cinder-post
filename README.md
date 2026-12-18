# makefun-cinder-post

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/xsrazy/makefun-cinder-post/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/xsrazy/makefun-cinder-post/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

CINDER POST: The Last Delivery is an original offline tactical card game. Three roads cross a dying ash city, and two courier guilds fight to claim twenty delivery seals first.

## How to play

Open `game/index.html` in desktop Chrome. No build step, server, dependencies or network required.

Pick a difficulty (Apprentice, Dispatcher or Postmaster), then deploy couriers onto the three roads: Low Canal scores 1 seal, Clockwork 2, Skybridge 3. Select a card with the mouse or keys 1-8, deploy it by clicking a road or pressing Q, W or E, and end your turn with Space. Escape cancels a selection. Each road holds three couriers per side.

Energy starts at 3 and grows by one each round up to 6. Each guild opens with six cards and draws one per round, hand capped at eight. Every deck holds two copies of each of the twelve couriers across four suits (Signal, Brass, Ember, Gale); cost is the coin at top left of a card, power the coin at top right.

After both guilds have played, each road compares total power. The winner banks the road's seals, and its strongest courier makes the delivery and leaves the board, so winning a road weakens it for the next round. Ties score nothing. Courier effects: sabotage strikes the strongest rival on the road (a shield absorbs one hit, zero power destroys), allies +1 lifts couriers already deployed, draw and energy refund resolve on landing, and delivery bonuses add seals only when that courier is the one who departs.

First guild to 20 seals wins. If round 10 ends first, the higher score wins, remaining total power breaks the tie, and a dead heat is a draw. The rival guild plans whole turns with a beam search whose width and position reading grow with difficulty. Sound is synthesized locally and can be switched off; rematch deals a fresh deterministic seed.

## Run it

```sh
open game/index.html
```

The hand-in program copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot fixtures are staged screens of the real game: `game/index.html?shot=1` title, `?shot=2` mid-match table, `?shot=3` victory, `?shot=4` defeat. All art is original procedural SVG.

MIT license. See LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vt8phga2&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
