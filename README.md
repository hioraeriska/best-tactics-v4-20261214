# SUNSPILL KITEWARDENS — Gale Burst

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/hioraeriska/best-tactics-v4-20261214/rank.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/hioraeriska/best-tactics-v4-20261214/reward.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261213-1600)

A bright turn-based tactics game on floating isles. Five kite-sail heroes —
Juno Vale, Sora Pell, Milo Fen, Vesna Rue and Tam Lark — ride wind lanes,
charge sun-seals and rout the eclipse corsairs before total eclipse.

## How it plays

- **Grid + AP:** 11×8 isles, 2 AP per hero. Teal tiles = move field (wind
  lanes ride +2, pushing against the wind costs double), amber rim =
  attack range. The overlay never hides the board or the units.
- **Forecast first:** every shot previews hit %, damage range and named
  modifiers — FLANK negates cover, Marked +2, Blinded −35, long shot −5 —
  and a miss tells you why (cover, blind, dodge).
- **Telegraphed intent:** each corsair announces STRIKE / SHOOT / ADVANCE
  with its hit chance before you end the turn.
- **Combos:** Gust Push a foe into open sky for fall damage, or into a wind
  lane for **GALE TRAP** (rooted, +15 to be hit). Charge the Sun-Seal by
  standing on it, then **SUNSEAL BURST** to heal the crew in a ring and
  push back the eclipse surge that empowers foes every 3rd round.
- **Abilities:** Gust Push, Piercing Sunlance (marks), Kite Tether (yank),
  Solar Flare (blind + mark), Mend Sail (heal + AP).
- **Campaign:** 3 isles — First Light, Gale-Trap Shoals, Eclipse Throne —
  ending with the Umbra Admiral. Isle chart on `C`.

## Controls

Mouse click tiles, foes and buttons. Keyboard: `Tab` cycle crew, arrows
move cursor, `Enter` act, `M` move, `A` attack, `Q` ability, `B` seal
burst, `E` end turn, `C` chart, `R` restart.

## Run

Open `game/index.html` in desktop Chrome — static files, no network, no
build step. `main.ts` (Node) copies `game/` + `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (fallback `/output`) and writes `dossier.json` via
the kit's `buildDossier`.

Original idea, art, names and procedural WebAudio sound. MIT licensed.
