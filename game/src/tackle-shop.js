// The tackle shop's stock: six ladders, bought tier by tier with the
// coins a catch earns. Every tier states its numeric effect in the
// shop panel, and the rules read the very same numbers — bait bends
// the species roll, the rod sets cast reach and the hook window, the
// float widens that window further, the reel gains line and tires the
// fish faster, the line sets the snap point, the lure fattens fish
// and draws predators, and the net lands a fish from further out and
// forgives more slack. Nothing here is decoration.

export const GEAR = [
  { id: 'bait', name: 'BAIT', tiers: [
    { name: 'Garden Worms', price: 0, effect: 'The honest classic', rareBoost: 1, biteBoost: 1, koiBoost: 1 },
    { name: 'Glow Shrimp', price: 120, effect: 'Rare fish +60%, bites 35% sooner', rareBoost: 1.6, biteBoost: 1.35, koiBoost: 1 },
    { name: 'Golden Corn', price: 260, effect: 'Koi & carp x3, rare fish +60%', rareBoost: 1.6, biteBoost: 1.2, koiBoost: 3 },
  ] },
  { id: 'rod', name: 'ROD', tiers: [
    { name: 'Bamboo Rod', price: 0, effect: 'Cast 30 m · hook window 0.90 s', castMax: 30, hookWindow: 0.9, reelSpeed: 3.2 },
    { name: 'Carbon Rod', price: 450, effect: 'Cast 40 m · hook window 1.15 s', castMax: 40, hookWindow: 1.15, reelSpeed: 3.6 },
    { name: 'Tournament Rod', price: 900, effect: 'Cast 48 m · hook window 1.30 s', castMax: 48, hookWindow: 1.3, reelSpeed: 4.4 },
  ] },
  { id: 'line', name: 'LINE', tiers: [
    { name: 'Mono 6 kg', price: 0, effect: 'Snaps at 100 tension', snapAt: 100 },
    { name: 'Braided Line', price: 300, effect: 'Snaps at 118 tension', snapAt: 118 },
    { name: 'Steel Leader', price: 650, effect: 'Snaps at 132 tension', snapAt: 132 },
  ] },
  { id: 'float', name: 'FLOAT', tiers: [
    { name: 'Cork Float', price: 0, effect: 'Hook window +0.00 s', hookBonus: 0, nibbleRead: 1 },
    { name: 'Bright Float', price: 180, effect: 'Hook window +0.20 s · nibbles +25%', hookBonus: 0.2, nibbleRead: 1.25 },
    { name: 'Lantern Float', price: 420, effect: 'Hook window +0.35 s · nibbles +50%', hookBonus: 0.35, nibbleRead: 1.5 },
  ] },
  { id: 'reel', name: 'REEL', tiers: [
    { name: 'Hand Reel', price: 0, effect: 'Reel speed x1.00 · fish tires x1.00', reelMult: 1, tireMult: 1 },
    { name: 'Smooth Reel', price: 380, effect: 'Reel speed x1.25 · fish tires x1.30', reelMult: 1.25, tireMult: 1.3 },
    { name: 'Drag Reel', price: 760, effect: 'Reel speed x1.50 · fish tires x1.60', reelMult: 1.5, tireMult: 1.6 },
  ] },
  { id: 'lure', name: 'LURE', tiers: [
    { name: 'Plain Hook', price: 0, effect: 'Fish size x1.00 · predators x1.00', sizeMult: 1, predatorBoost: 1 },
    { name: 'Spoon Lure', price: 240, effect: 'Fish size x1.12 · predators x1.50', sizeMult: 1.12, predatorBoost: 1.5 },
    { name: 'Golden Spoon', price: 540, effect: 'Fish size x1.28 · predators x2.00', sizeMult: 1.28, predatorBoost: 2 },
  ] },
  { id: 'net', name: 'NET', tiers: [
    { name: 'Bare Hands', price: 0, effect: 'Land at 2 m · slack forgiven 2.2 s', landDist: 2, slackBonus: 0 },
    { name: 'Scoop Net', price: 220, effect: 'Land at 4 m · slack forgiven 2.8 s', landDist: 4, slackBonus: 0.6 },
    { name: 'Long Net', price: 520, effect: 'Land at 6.5 m · slack forgiven 3.4 s', landDist: 6.5, slackBonus: 1.2 },
  ] },
];

/** Fresh gear state: every ladder on its free first tier. */
export const freshGearTier = () => Object.fromEntries(GEAR.map((g) => [g.id, 0]));

/** Panel geometry, shared by the panels painter and click handling. */
export const SHOP_BOX = { x: 652, y: 64, w: 600, rowH: 39, headH: 48 };
export const LEDGER_BOX = { x: 28, y: 64, w: 600, rowH: 32, headH: 48 };
