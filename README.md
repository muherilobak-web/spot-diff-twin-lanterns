# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muherilobak-web/spot-diff-twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muherilobak-web/spot-diff-twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two lantern-lit panels, side by side: the **Original** and its **Twin**.
They look identical — except for a handful of quiet changes. A lantern
vanishes, a stall number changes, a cat's coat deepens, an extra bee joins
the greenhouse. Find every difference before the timer burns down.

Every scene is painted procedurally on canvas by code in this repo — no
external images, no network requests, no fonts to download. The game runs
completely offline.

## The three scenes

| Level | Scene | Differences | Time |
|-------|-------|-------------|------|
| 1 | Night Market — striped awnings, hanging lanterns, fruit stalls, a cat | 7 | 3:00 |
| 2 | Harbor Dawn — lighthouse, sailboats, harbour houses, gulls | 9 | 3:30 |
| 3 | Greenhouse — apple tree, butterflies, bees, a very slow snail | 11 | 4:00 |

Differences mix missing objects, extra objects, colour changes, moved
objects, changed counts, and a changed stall number. Each one is defined
as data (id, position, click radius) in `game/src/config.js`, and the
scene painters draw the Twin's variant for exactly those ids — so the
panels can never drift apart anywhere else.

## How to play

- **Click** either panel where the two differ. A double ring and a check
  mark appear on **both** panels, and you score 100 points times your
  combo. Finds chained within 8 seconds raise the combo (x2, x3, …).
- A **wrong click** costs 5 seconds, 25 points, and your combo.
- **Hover** over a panel for a 1.6x magnifying lens.
- **Hint** (button or `H`): a loose amber ring narrows down one remaining
  difference. Three hints per level, −50 points each.
- Finish a scene to earn 1–3 stars based on time left and hints used.
- Run out of time and the scene ends — try again.

### Keyboard

- Arrow keys move the aiming reticle (Shift for bigger steps)
- `Tab`, `Q`, or `E` switches the reticle between panels
- `Enter` or `Space` marks at the reticle
- `H` hint · `1`/`2`/`3` jump to a level · `R` restart · `M` mute

Sound is synthesised with WebAudio — find chimes that climb with your
combo, a low thud for mistakes, and a small arpeggio when you win. No
audio files.

### Demo staging

Query parameters stage a deterministic scene (used for the screenshots):
`?scene=market|harbor|greenhouse`, `found=N`, `hint=1`, `time=S`,
`score=N`, `combo=N`, `win=1`, `lens=1` or `lens=x,y`. Without parameters the game starts
normally at level 1.

## Run it

Serve the `game/` folder with any static server (the game uses ES
modules, so it needs http rather than a bare `file://` open):

```sh
cd game
python3 -m http.server 8000
# then visit http://localhost:8000
```

## File structure

```
main.ts                     entrypoint: copies game/ + screenshots/ to the
                            output dir and writes dossier.json
vendor/makefun-game.ts      make.fun game kit helper (vendored unchanged)
game/
  index.html                page shell: HUD, two panels, overlay
  css/style.css             lantern-lit theme
  src/config.js             level + difference definitions (the data)
  src/paint-market.js       Night Market painter
  src/paint-harbor.js       Harbor Dawn painter
  src/paint-greenhouse.js   Greenhouse painter
  src/render.js             panel compositing: markers, hint ring, lens
  src/state.js              progress, timer, score, combo, stars
  src/input.js              mouse + keyboard
  src/audio.js              synthesised WebAudio sounds
  src/main.js               bootstrap, HUD wiring, demo staging
screenshots/                captures of the real game (1280x800)
```

---

<sub>Entered on [make.fun](https://make.fun/r/bt57jd3y) — build something
small and lovely, then enter it too.</sub>
