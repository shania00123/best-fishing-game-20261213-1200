// The day's quest board and species collection, both read straight
// off the catch ledger: three daily quests with coin rewards paid the
// moment a counted catch completes them, and the twelve-species book
// (caught in colour with a best weight, uncaught as a silhouette with
// a habitat hint). Nothing here is a label — progress, rewards and
// the collection all move only when recordCatch counts a fish.
import { SPECIES, speciesById } from './species-table.js';

const RARITY_RANK = { COMMON: 0, UNCOMMON: 1, RARE: 2, EPIC: 3, LEGENDARY: 4 };

/** The three quests pinned to the board every morning. */
export const QUESTS = [
  {
    id: 'ten', name: 'Fill the ledger', goal: '10 fish', target: 10, reward: 150,
    progress: (ledger) => ledger.length,
  },
  {
    id: 'rare', name: 'Rare air', goal: '2 RARE+', target: 2, reward: 200,
    progress: (ledger) => ledger
      .filter((c) => RARITY_RANK[speciesById(c.speciesId).rarity] >= 2).length,
  },
  {
    id: 'species', name: 'Naturalist', goal: '6 species', target: 6, reward: 180,
    progress: (ledger) => new Set(ledger.map((c) => c.speciesId)).size,
  },
];

/** Quest rows for the board: progress, target, reward, done/claimed. */
export function questRows(state) {
  return QUESTS.map((q) => {
    const done = Math.min(q.target, q.progress(state.ledger));
    return {
      ...q,
      done,
      complete: done >= q.target,
      claimed: state.questsClaimed.includes(q.id),
    };
  });
}

/**
 * Pay every quest the ledger has just completed. Called by
 * recordCatch after the fish is counted; returns the quests paid by
 * this catch so the landed card can name them.
 */
export function claimQuests(state) {
  const paid = [];
  for (const row of questRows(state)) {
    if (row.complete && !row.claimed) {
      state.questsClaimed.push(row.id);
      state.coins += row.reward;
      paid.push({ id: row.id, name: row.name, reward: row.reward });
    }
  }
  return paid;
}

/** Collection stats per species id: count and best weight landed. */
export function collection(state) {
  const byId = new Map();
  for (const c of state.ledger) {
    const row = byId.get(c.speciesId) ?? { count: 0, bestKg: 0 };
    row.count += 1;
    row.bestKg = Math.max(row.bestKg, c.kg);
    byId.set(c.speciesId, row);
  }
  return byId;
}

export const speciesCollected = (state) => collection(state).size;
export const SPECIES_TOTAL = SPECIES.length;
