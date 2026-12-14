// Reading the water before a cast: weather over each spot, the bite
// forecast the lake map prints, and which bait each species favours.
// The forecast is computed from the very weights rollSpecies() rolls
// with — spot, hour, weather, depth and bait — so the percentages on
// the map are the game's real odds, never decoration.
import { DEPTHS, dayPhaseAt } from './day-clock.js';
import { SPECIES } from './species-table.js';
import { SPOTS } from './spots-table.js';

/** Bait tiers by index, matching the BAIT ladder in tackle-shop.js. */
export const BAIT_NAMES = ['Garden Worms', 'Glow Shrimp', 'Golden Corn'];

/** Weather per spot per day phase: bite speed and rare-fish pull. */
export const WEATHER = [
  [ // Sunny Pier
    { name: 'Clear', icon: '☀', biteMult: 1.05, rareMult: 1 },
    { name: 'Warm breeze', icon: '≋', biteMult: 1.15, rareMult: 1 },
    { name: 'Clear', icon: '☀', biteMult: 1, rareMult: 1 },
    { name: 'Golden calm', icon: '☀', biteMult: 1.2, rareMult: 1.2 },
  ],
  [ // Reed Cove
    { name: 'Mist', icon: '☁', biteMult: 0.95, rareMult: 1.3 },
    { name: 'Overcast', icon: '☁', biteMult: 1.2, rareMult: 1.1 },
    { name: 'Reed breeze', icon: '≋', biteMult: 1.1, rareMult: 1 },
    { name: 'Rain shower', icon: '☂', biteMult: 1.35, rareMult: 1.5 },
  ],
  [ // Deep Channel
    { name: 'Cold snap', icon: '❄', biteMult: 0.85, rareMult: 1.2 },
    { name: 'Channel breeze', icon: '≋', biteMult: 1, rareMult: 1 },
    { name: 'Overcast', icon: '☁', biteMult: 1.1, rareMult: 1.15 },
    { name: 'Dark calm', icon: '☾', biteMult: 1.15, rareMult: 1.6 },
  ],
];

export const weatherAt = (spot, clock) => WEATHER[spot][dayPhaseAt(clock)];

const RARE_PLUS = new Set(['RARE', 'EPIC', 'LEGENDARY']);

/**
 * Encounter weight of one species for a spot/hour/depth/bait — the
 * single formula both the species roll and the forecast read.
 */
export function encounterWeight(species, spot, clock, depth, baitTier) {
  const phase = dayPhaseAt(clock);
  const weather = WEATHER[spot][phase];
  let w = species.weight * species.spots[spot] * species.times[phase];
  w *= species.depth === depth ? 2.4 : 0.45;
  w *= species.favBait === baitTier ? 2.3 : 0.85;
  if (RARE_PLUS.has(species.rarity)) w *= weather.rareMult;
  return w;
}

/**
 * The forecast printed for one spot right now: bite activity percent,
 * rare-or-better chance, the likeliest species, and the depth and
 * bait that read best. Computed at the spot's own best depth.
 */
export function biteForecast(state, spot) {
  const baitTier = state.gearTier.bait;
  let best = null;
  for (let depth = 0; depth < DEPTHS.length; depth += 1) {
    const rows = SPECIES.map((s) => ({
      species: s,
      w: encounterWeight(s, spot, state.clock, depth, baitTier),
    }));
    const total = rows.reduce((sum, r) => sum + r.w, 0);
    if (!best || total > best.total) best = { depth, rows, total };
  }
  const rareW = best.rows
    .filter((r) => RARE_PLUS.has(r.species.rarity))
    .reduce((sum, r) => sum + r.w, 0);
  const top = [...best.rows].sort((a, b) => b.w - a.w).slice(0, 3)
    .map((r) => r.species);
  const weather = weatherAt(spot, state.clock);
  // Activity scales with total encounter weight and bite speed; the
  // square root keeps a quiet midday channel near 60% and a rainy
  // golden-hour cove in the high nineties without saturating.
  const activity = best.total * weather.biteMult * SPOTS[spot].biteSpeed;
  const pct = Math.max(28, Math.min(98, Math.round(3.1 * Math.sqrt(activity))));
  return {
    pct,
    weather,
    top,
    bestDepth: best.depth,
    rarePct: Math.round((rareW / best.total) * 100),
    favBait: top[0].favBait,
  };
}

/** Species that favour the fitted bait, for the aim/fight chip. */
export function baitFavourites(baitTier) {
  return SPECIES.filter((s) => s.favBait === baitTier);
}
