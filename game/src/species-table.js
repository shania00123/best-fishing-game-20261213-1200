// The twelve species, one table for rules and painting alike: price,
// habitat, rarity and colours can never drift apart between files.
// `rate` is coins per kilogram, so a catch is always worth
// round(kg * rate) and the ledger can be checked by eye. `spots` and
// `times` are encounter multipliers per spot / day phase, `depth` is
// the preferred depth band, `strength` scales the fight, `favBait`
// is the bait tier the species favours (0 worms, 1 shrimp, 2 corn),
// and `rarity`
// is the tag printed on the fight label, the landed card and every
// ledger row.

export const SPECIES = [
  { id: 'bluegill', name: 'Bluegill', rarity: 'COMMON', rate: 70, minKg: 0.2, maxKg: 0.7, weight: 30, spots: [3, 2, 0.4], times: [1.4, 1, 1.2, 0.7], depth: 0, strength: 0.25, favBait: 0,
    art: { body: '#3f7fbf', belly: '#f4c95d', fin: '#2c5d8f', pattern: 'disc', long: 0.82 } },
  { id: 'pumpkinseed', name: 'Pumpkinseed', rarity: 'COMMON', rate: 85, minKg: 0.2, maxKg: 0.6, weight: 16, spots: [2, 3, 0.3], times: [1.2, 1.1, 1.3, 0.8], depth: 0, strength: 0.3, favBait: 0,
    art: { body: '#e08a3c', belly: '#f7e3a1', fin: '#b85f22', pattern: 'disc', long: 0.82 } },
  { id: 'perch', name: 'Yellow Perch', rarity: 'COMMON', rate: 50, minKg: 0.3, maxKg: 1.4, weight: 26, spots: [3, 2, 1], times: [1.5, 0.9, 1.3, 1], depth: 1, strength: 0.4, favBait: 1,
    art: { body: '#e8c832', belly: '#fdf3c4', fin: '#e06626', pattern: 'bars', long: 1 } },
  { id: 'trout', name: 'Rainbow Trout', rarity: 'UNCOMMON', rate: 55, minKg: 0.5, maxKg: 3.4, weight: 20, spots: [1.6, 3, 1.2], times: [1.8, 0.6, 1, 1.7], depth: 1, strength: 0.65, favBait: 1,
    art: { body: '#7fb069', belly: '#f2e8cf', fin: '#5d8a4a', pattern: 'spots', stripe: '#e56b8c', long: 1.08 } },
  { id: 'bass', name: 'Largemouth Bass', rarity: 'UNCOMMON', rate: 52, minKg: 0.6, maxKg: 4.2, weight: 18, spots: [2.4, 2.6, 1.4], times: [1.6, 0.8, 1.2, 1.8], depth: 1, strength: 0.8, favBait: 1,
    art: { body: '#4e7a3a', belly: '#e9e4b8', fin: '#3a5c2b', pattern: 'lateral', long: 1.05 } },
  { id: 'carp', name: 'Common Carp', rarity: 'COMMON', rate: 40, minKg: 1, maxKg: 6, weight: 14, spots: [2, 1.6, 2.2], times: [1, 1.3, 1.1, 1.2], depth: 2, strength: 0.75, favBait: 2,
    art: { body: '#b08a4f', belly: '#e8d5a8', fin: '#8a683a', pattern: 'scales', long: 1.1 } },
  { id: 'tench', name: 'Golden Tench', rarity: 'RARE', rate: 95, minKg: 0.5, maxKg: 2.2, weight: 9, spots: [0.7, 3, 0.8], times: [1.3, 0.7, 1, 1.9], depth: 2, strength: 0.55, favBait: 2,
    art: { body: '#d9a441', belly: '#f7df9a', fin: '#b57f26', pattern: 'scales', long: 1 } },
  { id: 'catfish', name: 'Channel Catfish', rarity: 'UNCOMMON', rate: 48, minKg: 1.2, maxKg: 7, weight: 11, spots: [1, 1.4, 3], times: [0.8, 0.7, 1.1, 2], depth: 2, strength: 0.9, favBait: 1,
    art: { body: '#5d6d7e', belly: '#d5dde3', fin: '#43525f', pattern: 'whiskers', long: 1.18 } },
  { id: 'pike', name: 'Northern Pike', rarity: 'RARE', rate: 60, minKg: 1.5, maxKg: 6.5, weight: 10, spots: [0.8, 2.4, 2], times: [1.7, 0.7, 1.2, 1.5], depth: 1, strength: 1, favBait: 1,
    art: { body: '#5a7d4f', belly: '#eef0d0', fin: '#47663e', pattern: 'pike-spots', long: 1.45 } },
  { id: 'mirror', name: 'Mirror Carp', rarity: 'EPIC', rate: 110, minKg: 1.5, maxKg: 7.5, weight: 6, spots: [0.5, 1.2, 3], times: [1, 1, 1.2, 1.6], depth: 2, strength: 0.95, favBait: 2,
    art: { body: '#c9a86a', belly: '#f0e2bc', fin: '#a3824a', pattern: 'mirror', long: 1.12 } },
  { id: 'koi', name: 'Koi', rarity: 'EPIC', rate: 128, minKg: 0.8, maxKg: 4.5, weight: 5, spots: [1.4, 3, 1], times: [1.2, 1.4, 1.2, 1.4], depth: 0, strength: 0.7, favBait: 2,
    art: { body: '#fdf6ec', belly: '#fdf6ec', fin: '#f2b880', pattern: 'koi-patches', long: 1.15 } },
  { id: 'sturgeon', name: 'Lake Sturgeon', rarity: 'LEGENDARY', rate: 160, minKg: 4, maxKg: 14, weight: 2.5, spots: [0.1, 0.4, 3.4], times: [1, 0.8, 1, 1.8], depth: 2, strength: 1.3, favBait: 1,
    art: { body: '#7a7f6a', belly: '#e3e0cc', fin: '#5c604e', pattern: 'armour', long: 1.5 } },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

/** Tag colours per rarity, shared by fight label, card and ledger. */
export const RARITY_STYLE = {
  COMMON: { bg: '#5b7a8c', fg: '#ffffff' },
  UNCOMMON: { bg: '#2e9e5b', fg: '#ffffff' },
  RARE: { bg: '#2470c9', fg: '#ffffff' },
  EPIC: { bg: '#7b2fbf', fg: '#ffe9a8' },
  LEGENDARY: { bg: '#c9860a', fg: '#ffffff' },
};
