// The twelve fish of Glasswater Lake: rarity, weight, value, habitat and
// the colours and markings the fish painter draws them with.
export const SPECIES = [
  { id:'minnow',  name:'Glass Minnow',   rarity:1, kg:[0.08,0.4],  price:9,   depth:'shallow', spots:[0,1,2], fight:0.55, body:'#bfe6ef', belly:'#f4fbff', fin:'#7fc4d8', mark:'#5aa7c4', pattern:'stripe' },
  { id:'perch',   name:'Amber Perch',    rarity:1, kg:[0.3,1.4],   price:14,  depth:'shallow', spots:[0,1],   fight:0.8,  body:'#e8a33d', belly:'#ffe3ae', fin:'#c46a1e', mark:'#8a4a12', pattern:'bands' },
  { id:'trout',   name:'Copper Trout',   rarity:2, kg:[0.6,2.8],   price:22,  depth:'mid',     spots:[0,2],   fight:1.05, body:'#c96f3b', belly:'#f7d9b8', fin:'#8f4520', mark:'#5e2c12', pattern:'spots' },
  { id:'pike',    name:'Reed Pike',      rarity:2, kg:[1.0,4.6],   price:26,  depth:'shallow', spots:[0,1],   fight:1.2,  body:'#5d8a4a', belly:'#dcebc4', fin:'#3c5f2e', mark:'#2c4722', pattern:'spots', long:true },
  { id:'carp',    name:'Moon Carp',      rarity:2, kg:[1.2,5.5],   price:24,  depth:'mid',     spots:[0,1,2], fight:1.0,  body:'#d9c27a', belly:'#fff3cf', fin:'#b3923e', mark:'#8a6d24', pattern:'scales' },
  { id:'eel',     name:'Velvet Eel',     rarity:3, kg:[0.8,3.2],   price:41,  depth:'deep',    spots:[1,2],   fight:1.25, body:'#4a3a6e', belly:'#9a86c4', fin:'#322452', mark:'#c9b8ef', pattern:'stripe', long:true },
  { id:'catfish', name:'Bell Catfish',   rarity:3, kg:[2.0,8.5],   price:38,  depth:'deep',    spots:[1],     fight:1.35, body:'#5a6e7e', belly:'#c3d2dc', fin:'#3d4e5c', mark:'#2b3944', pattern:'plain', whiskers:true },
  { id:'salmon',  name:'Mist Salmon',    rarity:3, kg:[1.8,7.0],   price:52,  depth:'mid',     spots:[2],     fight:1.5,  body:'#d97b8c', belly:'#ffe4e0', fin:'#a84a5e', mark:'#7c3040', pattern:'spots' },
  { id:'koi',     name:'Lantern Koi',    rarity:4, kg:[1.5,6.0],   price:86,  depth:'mid',     spots:[0,2],   fight:1.45, body:'#f2f0e6', belly:'#ffffff', fin:'#e07840', mark:'#d9542a', pattern:'patches' },
  { id:'barbel',  name:'Pearl Barbel',   rarity:4, kg:[2.5,9.0],   price:94,  depth:'deep',    spots:[1,2],   fight:1.6,  body:'#cbb8d9', belly:'#f6eefc', fin:'#9678b3', mark:'#6e4f8f', pattern:'scales', whiskers:true },
  { id:'sturgeon',name:'Storm Sturgeon', rarity:5, kg:[6.0,22.0],  price:130, depth:'deep',    spots:[1,2],   fight:1.9,  body:'#46586e', belly:'#aebfd2', fin:'#2c3a4c', mark:'#d7e6f5', pattern:'plates', long:true },
  { id:'leviathan',name:'Dawn Leviathan',rarity:5, kg:[9.0,30.0],  price:210, depth:'deep',    spots:[2],     fight:2.15, body:'#2e7d86', belly:'#bfe8dd', fin:'#e0a83c', mark:'#f2c14e', pattern:'bands', long:true },
];

export const RARITY_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const DEPTHS = ['shallow', 'mid', 'deep'];

// Weighted pick: spot, chosen depth, lure bias and weather all matter.
export function pickSpecies(rng, spot, depth, lure, weather) {
  const pool = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spot)) continue;
    let w = Math.pow(0.42, sp.rarity - 1) * 100;
    if (sp.depth === depth) w *= 2.6; else w *= 0.45;
    if (lure && lure.bias === sp.depth) w *= 1.8;
    if (lure && lure.rarity && sp.rarity >= 3) w *= 1 + lure.rarity;
    if (weather === 'rain' && sp.depth === 'shallow') w *= 1.5;
    if (weather === 'mist' && sp.rarity >= 4) w *= 1.7;
    if (weather === 'breeze' && sp.depth === 'mid') w *= 1.4;
    pool.push([sp, w]);
  }
  let total = 0; for (const [, w] of pool) total += w;
  let roll = rng() * total;
  for (const [sp, w] of pool) { roll -= w; if (roll <= 0) return sp; }
  return pool[0][0];
}

export function rollWeight(rng, sp) {
  const [lo, hi] = sp.kg;
  const t = Math.pow(rng(), 1.6); // big fish are the exception, not the rule
  return Math.round((lo + (hi - lo) * t) * 100) / 100;
}

export function fishValue(sp, kg) {
  return Math.max(1, Math.round(sp.price * kg * (0.85 + sp.rarity * 0.09) / 6));
}
