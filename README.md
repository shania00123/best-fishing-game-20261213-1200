# DAWNLEDGER — the glasswater catch

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/shania00123/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/shania00123/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
Bounty: https://make.fun/c/best-fishing-game-20261213-1200

An original dawn fishing game. You are the keeper of the catch ledger on
Glasswater Lake: one five-minute dawn, three spots that unlock as the
ledger fills — Reed Shallows, the Sunken Bell Deep, Mistfall Mouth —
twelve species from Glass Minnow to the Dawn Leviathan, and a day that
is always worth exactly what the ledger says. It runs offline from
static files with no network request.

## Play

Open `game/index.html` in a desktop browser.

- **Aim** — mouse, over the shallow/mid/deep rings. **Depth** — W/S.
  **Spot** — Q/E or 1/2/3 (spots unlock at 5 and 12 counted catches).
- **Cast** — hold Space (or mouse) to charge, release to cast. Farther
  water and the right depth put rarer fish under your bobber.
- **Bite** — watch the bobber and the shadow nosing it; when BITE!
  flashes, press Space inside the shrinking ring to set the hook.
- **Fight** — hold Space to reel, release when the fish surges
  (telegraphed on screen), steer A/D with the fish to bleed line
  tension. The tension meter reads safe → working → danger → snapping:
  mashing snaps the line, slack lets it shake free.
- **Ledger & shop** — B. Every catch is counted, weighed and priced;
  the ledger shows the day's worth by species, and the tackle shop
  sells bait, lures that bias depth and rarity, and gear that changes
  the cast (rod), the reel (brass reel), the line (braid) and the
  landing (wide net).
- **Pause** — P. **Restart day** — R. **Mute** — M. **New dawn** — N
  after the day ends and the catch is sold.

Weather moves over the lake — clear dawn, breeze, soft rain, low mist —
and each kind feeds different fish at different depths. All art is
drawn in code; all sound is synthesised with WebAudio.

## Files

- `game/index.html` — the page; opens the lake
- `game/src/main.js` — boot, the day loop, cast/bite/fight state machine
- `game/src/species-table.js` — twelve species: rarity, weight, value,
  habitat, markings; weighted picks by spot, depth, lure and weather
- `game/src/lake-spots.js` — three spots and their palettes; weather
- `game/src/fight-model.js` — stamina, surges, tension, snap/escape/land
- `game/src/catch-ledger.js` — counted catches and the day's worth
- `game/src/tackle-shop.js` — bait, lures, gear and their real effects
- `game/src/scene-painter.js` — dawn sky, mountains, pine shore, water,
  lily pads, reeds, dock, lantern, splash
- `game/src/fish-painter.js` — each species drawn with its own pattern
- `game/src/angler-painter.js` — the angler and the bending rod
- `game/src/hud-panels.js` — day bar, tension meter, catch card,
  ledger/shop sheet
- `game/src/audio-synth.js` — cast, plop, bite, reel, splash, chime
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json`
- `vendor/` — make.fun game dossier library copy
- `screenshots/` — browser renders of the game; the first by name is the cover
- `LICENSE` — MIT license

## Originality

Name, lake, species, art drawn in code and sounds generated in code are
original to this entry.
