// The day's bookkeeping: counting a landed fish in the catch ledger,
// totalling what the day was worth, naming its best catch, and
// spending the coins on tackle. The ledger is the score — a catch's
// value (kilograms x the species rate) is both the day's worth and
// the money in hand, so the two numbers can never disagree.
import { claimQuests } from './quests.js';
import { speciesById } from './species-table.js';
import { GEAR, SHOP_BOX } from './tackle-shop.js';

/** The fitted tier of one gear ladder, e.g. gearOf(state, 'rod'). */
export function gearOf(state, id) {
  return GEAR.find((g) => g.id === id).tiers[state.gearTier[id]];
}

/** Count a landed fish; returns its ledger record. */
export function recordCatch(state, speciesId, kg) {
  const species = speciesById(speciesId);
  const isNewSpecies = !state.ledger.some((c) => c.speciesId === speciesId);
  const record = {
    n: state.ledger.length + 1,
    speciesId,
    kg,
    value: Math.round(kg * species.rate),
    spot: state.spot,
    clock: Math.floor(state.clock),
  };
  record.isNewSpecies = isNewSpecies;
  state.ledger.push(record);
  state.coins += record.value;
  // Daily quests pay out the moment this catch completes them.
  record.questsDone = claimQuests(state);
  if (record.questsDone.length) state.events.push('quest');
  return record;
}

/** What the day was worth: every counted catch, summed. */
export const dayWorth = (state) => state.ledger.reduce((sum, c) => sum + c.value, 0);

/** The best catch of the day by value, or null before the first. */
export function bestCatch(state) {
  let best = null;
  for (const c of state.ledger) if (!best || c.value > best.value) best = c;
  return best;
}

/**
 * Buy the next tier of ladder `index`. Returns a message for the HUD;
 * the purchase itself, the coin deduction and the sound cue happen
 * here so keyboard and click buying share one path.
 */
export function buyGear(state, index) {
  const ladder = GEAR[index];
  const tier = state.gearTier[ladder.id];
  if (tier >= ladder.tiers.length - 1) return `${ladder.name} is already the best.`;
  const next = ladder.tiers[tier + 1];
  if (state.coins < next.price) {
    state.events.push('denied');
    return `Need ${next.price} coins for ${next.name}.`;
  }
  state.coins -= next.price;
  state.gearTier[ladder.id] = tier + 1;
  state.events.push('buy');
  return `${next.name} fitted! ${next.effect}.`;
}

/** Shop-panel input: arrows move the cursor, Enter/click buys. */
export function stepShop(state, input, say) {
  if (input.upPressed) state.shopCursor = (state.shopCursor + GEAR.length - 1) % GEAR.length;
  if (input.downPressed) state.shopCursor = (state.shopCursor + 1) % GEAR.length;
  if (input.confirmPressed && !input.click) say(buyGear(state, state.shopCursor), 3.2);
  if (input.click) {
    const row = Math.floor((input.click.y - SHOP_BOX.y - SHOP_BOX.headH) / SHOP_BOX.rowH);
    if (input.click.x >= SHOP_BOX.x && row >= 0 && row < GEAR.length) {
      state.shopCursor = row;
      say(buyGear(state, row), 3.2);
    }
  }
  if (input.shopPressed || input.pausePressed) state.panel = null;
}
