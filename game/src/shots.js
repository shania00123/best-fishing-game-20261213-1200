// Screenshot scenes behind ?shot=cover|map|spots|book. Each stages a
// real mid-day state through the world's own methods — the nine ledger
// catches are recorded with recordCatch, so their values, the day
// worth of 1,240, the two quest rewards they complete (+180 species,
// +200 rare) and the coin balance are exactly what play would
// produce — then freezes one readable moment: an EPIC koi fight on a
// golden morning with its phase track and stamina bar, the lake map
// and quest board at golden hour in the cove, the tenth catch counted
// (9 -> 10 catches, day worth 1,240 -> 1,420, the 10-catch quest
// paying +150) above the forecast spot strip, and the species book
// beside the tackle shop.

/** Nine catches worth exactly 1,240, the last two shown on the strip. */
const DAY_SO_FAR = [
  ['bluegill', 0.5], // 35
  ['perch', 1.2], // 60
  ['trout', 3.0], // 165
  ['bass', 3.46], // 180
  ['carp', 3.5], // 140
  ['pike', 3.5], // 210
  ['koi', 2.5], // 320 — the best of the day so far
  ['tench', 1.0], // 95
  ['perch', 0.7], // 35
];

function stageDay(world) {
  const state = world.state;
  world.reset();
  state.spot = 0;
  state.clock = 7 * 60 + 12;
  for (const [speciesId, kg] of DAY_SO_FAR) {
    world.recordCatch(speciesId, kg);
    state.clock += 24;
    if (state.ledger.length === 4) state.spot = 1; // cove unlocked, fished there
  }
  // Golden Corn already bought: 1,240 ledger + 380 quest rewards
  // - 260 corn = 1,360 coins in hand.
  state.gearTier.bait = 2;
  state.coins -= 260;
  state.banner = '✓ #9 COUNTED';
  state.message = '';
  state.messageT = 0;
}

/** Stage `name` on `world`; returns the fixed scene time to paint at. */
export function stageShot(name, world) {
  const state = world.state;
  stageDay(world);

  if (name === 'map') {
    // Golden hour in Reed Cove: rain shower on the forecast, the
    // quest board two-thirds paid, aim and depth bands behind.
    state.spot = 1;
    state.clock = 17 * 60 + 42;
    state.depth = 1;
    state.aimDist = 26;
    state.panel = 'map';
    return 3.1;
  }

  if (name === 'spots') {
    // The tenth catch just counted in Reed Cove: a 3.00 kg pike worth
    // 180, so catches go 9 -> 10 and the day worth 1,240 -> 1,420 on
    // the card, with the spot strip below — Sunny Pier open, the cove
    // marked here, the Deep Channel still locked at ten of twelve.
    state.spot = 1;
    state.clock = 11 * 60 + 15;
    state.depth = 1;
    world.forceLanded('pike', 3.0);
    return 1.6;
  }

  if (name === 'book') {
    // Species book (8 of 12 in colour) beside the tackle shop.
    state.spot = 0;
    state.clock = 12 * 60 + 30;
    state.depth = 1;
    state.aimDist = 22;
    state.panel = 'book';
    state.shopCursor = 1; // the Carbon Rod row
    return 0.8;
  }

  // Cover: golden morning on Sunny Pier, an EPIC koi warning of a
  // surge, its stamina already worked down, mist on the water.
  state.spot = 0;
  state.clock = 8 * 60 + 47;
  state.depth = 0;
  state.lureDist = 24;
  world.forceFight('koi', 2.5, 21, 68, 'warn', 62);
  state.fight.runDir = -1;
  return 2.4;
}
