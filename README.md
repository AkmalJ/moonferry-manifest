# Moonferry Manifest — 72 crossings, 1,296 misprints, 20 tell kinds, 6 modes, 6 ferrymen

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AkmalJ/moonferry-manifest/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AkmalJ/moonferry-manifest/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Two manifests, one ferry, eighteen lies a crossing.**

Every night the Moonferry crosses six moonlit routes. Its departure
manifest and arrival manifest should match — but one of the six ferrymen
rewrites them. Spot the 18 misprints on each of the 72 crossings
(1,296 in all), read the twenty tell kinds, watch the evidence dots gather
under the suspects, then accuse the forger.

## The game

- **72 crossings on 6 routes** — Moonlit Harbour, Ember Marsh, Glacier
  Reach, Verdant Canal, Rosewater Bay and Starfall Strait, each with its
  own palette, landmark, ferry layout and passenger cast. The
  72-crossing atlas proves every crossing on one screen.
- **1,296 misprints, 20 tell kinds** — recoloured, vanished, swapped,
  turned, counted, mirrored, moved, inverted, enlarged, shrunk, faded,
  tilted, lifted, doubled, stretched, greyed, patterned, shaped, lit
  and toppled, taught in the manifest log and proven with before/after
  examples and honest counts in the 20-kind Tell Codex (C).
- **6 crossing modes** — Calm Crossing, Lantern Fog, Bell Rush, Keen Eye,
  Dark Water and Two Hands change the clock, hints, penalty and
  atmosphere of every sixth crossing; the verdict sheet lists all
  18 lies under the guilty ferryman's stamp.
- **6 ferrymen to accuse** — Old Bram, Sister Wren, Captain Ilo, Pell
  the Clerk, Madame Sable and Young Tov, each with a signature pair of
  tells. Evidence dots accumulate as you find their kind of lie.
- **2.2× loupe** (L), **hints** (H), **wrong-click penalty −5s** with
  flash and shake, streak score pops, a giant misprints-left counter,
  timer, stars and saved progress.
- **Sound** — river-night pad and plucked melody from title through
  clear, found chimes, wrong thuds, accusation fanfare. M mutes to
  exactly zero gain.
- Mouse and keyboard (arrows + space), static files, no network.

## Run it

```sh
node serve.ts        # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in dossier
```

Source is split by job: `game/src/data.js` (routes, ferrymen, crossings),
`game/src/scene.js` (scene generation and panel painting),
`game/src/hud.js` (HUD, footer, atlas, modals), `game/src/audio.js`
(WebAudio) and `game/src/main.js` (state and input).
