// The three fishing spots and the picker cards that choose between
// them. Sunny Pier is open from the first cast; Reed Cove unlocks at
// four counted catches and the Deep Channel — sturgeon water — at
// twelve, so a mid-day ledger still has a named, locked goal on the
// cards. `sizeBonus` fattens every fish rolled there, `biteSpeed`
// slows the wait where the big slow fish live.

export const SPOTS = [
  { id: 'pier', name: 'SUNNY PIER', unlockCatches: 0, sizeBonus: 1, biteSpeed: 1,
    blurb: 'Warm shallows, eager fish', prize: 'Bluegill · Perch · Bass' },
  { id: 'cove', name: 'REED COVE', unlockCatches: 4, sizeBonus: 1.18, biteSpeed: 0.9,
    blurb: 'Trout & koi in the reeds', prize: 'Koi · Trout · Golden Tench' },
  { id: 'channel', name: 'DEEP CHANNEL', unlockCatches: 12, sizeBonus: 1.4, biteSpeed: 0.8,
    blurb: 'Big slow fish, deep drop-off', prize: 'Sturgeon · Mirror · Catfish' },
];

/** Picker-card geometry, shared by the HUD painter and click handling. */
export const SPOT_CARDS = { x: 340, y: 66, w: 300, h: 94, gap: 10 }; // right of the angler

function cardAt(box, px, py) {
  const { x, y, w, h, gap } = box;
  if (py < y || py > y + h) return -1;
  for (let i = 0; i < SPOTS.length; i += 1) {
    const cx = x + i * (w + gap);
    if (px >= cx && px <= cx + w) return i;
  }
  return -1;
}

export const spotCardAt = (px, py) => cardAt(SPOT_CARDS, px, py);

/**
 * The slim spot strip under the landed card: where to fish next, and
 * how far the locked Deep Channel still is, shown the moment a catch
 * is counted. Same three spots, same click/1-2-3 choice.
 */
export const SPOT_STRIP = { x: 180, y: 330, w: 300, h: 80, gap: 10 };

export const spotStripAt = (px, py) => cardAt(SPOT_STRIP, px, py);
