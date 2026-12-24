# Signal Islands

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/nobleibis53/makefun-open-world-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/nobleibis53/makefun-open-world-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world rescue game for desktop browsers, built for make.fun's
*Make the best open world game* bounty ($175 in USDC). You are a radio repairman who washed ashore on a
five-island archipelago when your plane went down. Salvage a radio part at each
island's landmark, repair its dead beacon tower (arrow-sequence minigame), and
light all five to call the rescue plane home.

## Play

Static files, no build step, no network:

```bash
node serve.ts          # serves game/ on http://localhost:8080
# open http://localhost:8080 in desktop Chrome
```

## What's in the world

- **5 hand-placed islands**, each with its own biome, palette and landmark:
  plane wreck, striped lighthouse with a sweeping beam, windmill, smoking
  volcano, star observatory
- **A quest chain**: find part → repair beacon → light it; all five = victory
  screen with the rescue plane flyover
- **Two vehicles**: a sailable skiff moored at every dock (with wake foam), and
  a rideable ostrich on Wreckwind Shoal
- **Stone footbridges** between islands, plus swimming when you fall in
- **Chart minimap** with fog of exploration, beacon markers and your position
- **Day/night cycle**, per-island WebAudio tone pads and wave/wind ambience
- Deterministic world from a fixed seed; screenshots are staged (`?shot=`)
  press-photos that render byte-identically every run

## Controls

`WASD` move · `Shift` run · `Space` hop · `E` interact (take part / repair /
board skiff / ride ostrich) · arrow keys during beacon repair

## Layout

```
main.ts          entrypoint the grader runs (copies game/, writes dossier.json)
serve.ts         local static server
game/            the playable game (vanilla ES modules, canvas, WebAudio)
screenshots/     four staged press-photos
vendor/          makefun-game.ts, the kit's dossier library, unchanged
```

MIT licensed. All art, names, sounds and code are original.
