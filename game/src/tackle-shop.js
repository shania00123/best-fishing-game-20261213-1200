// The tackle shop: bait you spend, lures that bias the water, and gear
// that measurably changes the cast and the fight.
export const SHOP_ITEMS = [
  { id: 'bait10',  kind: 'bait',  name: 'Worm tin ×10',      price: 12,  desc: '+10 casts of bait' },
  { id: 'lure-mid',kind: 'lure',  name: 'Copper spinner',    price: 45,  desc: 'mid-water fish bite first', bias: 'mid' },
  { id: 'lure-deep',kind:'lure',  name: 'Bell jig',          price: 80,  desc: 'deep fish bite first', bias: 'deep' },
  { id: 'lure-rare',kind:'lure',  name: 'Lantern fly',       price: 150, desc: 'rare fish notice you (+60%)', rarity: 0.6 },
  { id: 'rod',     kind: 'gear',  name: 'Ashwood rod',       price: 90,  desc: 'cast 25% farther, steadier aim' },
  { id: 'reel',    kind: 'gear',  name: 'Brass reel',        price: 120, desc: 'reel 30% faster, less tension' },
  { id: 'line',    kind: 'gear',  name: 'Braided line',      price: 110, desc: 'line holds 35% more tension' },
  { id: 'net',     kind: 'gear',  name: 'Wide landing net',  price: 70,  desc: 'land fish from farther out' },
];

export function buyItem(state, item) {
  if (state.coins < item.price) return 'Not enough coins — sell the day first.';
  if (item.kind !== 'bait' && state.owned.has(item.id)) return 'Already in your tackle box.';
  state.coins -= item.price;
  if (item.kind === 'bait') state.bait += 10;
  else state.owned.add(item.id);
  if (item.kind === 'lure') state.lure = item;
  return `${item.name} bought for ${item.price} coins.`;
}

export function gearMods(state) {
  return {
    castRange: state.owned.has('rod') ? 1.25 : 1.0,
    reelSpeed: state.owned.has('reel') ? 1.3 : 1.0,
    tensionCap: state.owned.has('line') ? 1.35 : 1.0,
    landRange: state.owned.has('net') ? 7.5 : 4.5,
  };
}
