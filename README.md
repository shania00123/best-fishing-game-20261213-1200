# SUNHOOK — a golden day of fishing

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/shania00123/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/shania00123/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
Bounty: https://make.fun/c/best-fishing-game-20261213-1200

One day, 06:00 to 19:00, on an alpine lake painted in morning gold:
snow peaks and pine shore reflected in the water, mist ribbons
drifting, lanterns lit on a dark wooden pier, and a slate-and-amber
interface that keeps the lake the hero. Three spots under changing
weather, twelve species from COMMON to LEGENDARY, a lake map with a
live bite forecast, a daily quest board, a species collection book,
and a ledger that says what the day was worth. Cast, read the
nibbles, strike only on the bite, then fight the fish: reel while it
rests, give line while it surges — strong fish jump clear of the
water mid-surge, and holding through the jump loads the line hardest
— steer against its run, and watch its stamina bar and the
calm → warn → surge/jump → rest phase track. A tired fish surges
weaker and rests longer. Mashing through a surge snaps the line;
leaving slack lets the fish shake free.

## How to play

- **← →** aim, **↑ ↓** choose depth (shallow / mid-water / deep)
- **Hold SPACE** (or mouse) to charge the cast, release to throw
- Watch the bobber: small taps are nibbles — striking then scares the
  fish. Strike with **SPACE / click** inside the big **BITE!** window
- Fight: **hold** to reel, **release** during a surge, **← →** steer
  against the run arrow. Watch the tension meter — the red end snaps —
  and the fish stamina bar beside it
- **1 / 2 / 3** or click a spot card to switch spot (Reed Cove unlocks
  at 4 catches, the Deep Channel at 12) — the spot strip under the
  landed card shows the same choice the moment a catch is counted
- **F** opens the lake map and daily quest board: weather over each
  spot, a bite-forecast percent, rare-or-better odds, the likeliest
  species and the best depth and bait — computed from the same
  encounter weights the game rolls. Click a map pin (or press 1/2/3)
  to move. Three quests (10 fish +150, 2 RARE+ +200, 6 species +180)
  pay their coins the moment a counted catch completes them
- **C** opens the species book beside the tackle shop: all twelve
  species, caught in colour with rarity and best weight, uncaught as
  silhouettes hinting at their spot, depth and favourite bait
  (worms for bluegill, glow shrimp for predators, golden corn for
  carp, tench and koi — a favoured bait more than doubles the odds)
- **B** opens the catch ledger and tackle shop (↑↓ + Enter, or click):
  seven ladders — bait, rod, line, float, reel, lure, net — each tier
  stating its numeric effect
- **P** pause, **R** restart the day, **M** mute

Spots, hours, weather, depth and bait all matter: trout and koi
favour the cove, sturgeon only haunt the deep channel, dawn and
golden hour wake the predators, rain over the cove and dark calm on
the channel pull rare fish, and each species keeps to its own depth
band and favourite bait. Each landed fish
raises a counted card — ✓ CATCH #n COUNTED, its weight and value, and
catches and day worth before → after — and is entered in the ledger at
kilograms × the species rate, with its rarity tag; the best of them
is crowned ★ BEST OF THE DAY. The ledger
total is the day's worth, and the same coins buy the tackle whose
effects are printed in the shop and applied by the rules.

## Layout

- `game/index.html` — the page; a 1280×480 canvas, no network, no assets
- `game/src/day-clock.js` — view, clock, day phases, depth bands, game phases
- `game/src/species-table.js` — the twelve species: rate, rarity, habitat, art
- `game/src/spots-table.js` — the three spots and the picker-card geometry
- `game/src/tackle-shop.js` — the seven gear ladders and panel geometry
- `game/src/world.js` — the day orchestrated: aim, cast, wait, routing
- `game/src/fight-model.js` — tension, stamina, surges, snap and escape
- `game/src/ledger-shop.js` — counting catches, day worth, best catch, buying
- `game/src/render.js` — painting order only; each painter owns its job
- `game/src/scene-painter.js` — golden sky, faceted peaks, pines, mist, reflections, pier
- `game/src/angler-painter.js` — the angler, rod, line, bobber, splashes
- `game/src/fight-painter.js` — aim, cast, BITE!, the fight, landed, day end
- `game/src/hud-painter.js` — top bar, ledger strip, meters, spot cards and strip, hint
- `game/src/panels-painter.js` — the catch ledger and tackle shop panels
- `game/src/paint-kit.js` — bold text, serif headings, pills, dark panels, meters
- `game/src/fish-art.js` — the twelve species, drawn from their art table
- `game/src/input.js` — keyboard and mouse folded into one snapshot
- `game/src/audio.js` — synthesised WebAudio cues, no audio files
- `game/src/random.js` — seeded random, so `?seed=N` replays a day
- `game/src/forecast.js` — weather per spot/hour, bait favour, and the bite forecast the map prints
- `game/src/quests.js` — the three daily quests and the species collection, read off the ledger
- `game/src/atlas-painter.js` — lake map + quest board, quest tracker, species book
- `game/src/shots.js` — the four screenshot scenes (`?shot=cover|map|spots|book`)
- `game/src/main.js` — boot and the fixed-step loop
- `main.ts` — hands `game/` and `screenshots/` to `/output` with the dossier

Serve locally with `node serve.ts`, then open http://localhost:8080.
