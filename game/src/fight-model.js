// The fight, as a model: a hooked fish cycles calm -> warn -> surge
// (strong fish may jump clear of the water mid-surge) -> rest, and the player answers with the reel. Holding through a
// surge drives tension past the line's snap point; leaving slack lets
// the fish shake free; steering against its run eases the load. The
// fish also tires — its stamina drains while it is worked and its
// surges weaken as it empties, so a patient fight gets easier and a
// rested fish is dangerous again. No DOM here: the browser, the
// screenshot scenes and the sim tests all step this same model.
import { gearOf } from './ledger-shop.js';

const SLACK_LIMIT = 2.2; // seconds of near-zero tension before it shakes free
const SNAP_GRACE = 0.35; // seconds past the snap point before the line goes

/** A fresh fight against `species` of `kg`, hooked at `dist` metres. */
export function createFight(random, species, kg, dist) {
  return {
    species,
    kg,
    dist,
    tension: 34,
    stamina: 100, // percent; the HUD bar and the surge strength read it
    mode: 'calm', // calm -> warn -> surge -> rest -> calm ...
    modeT: random.range(1.8, 2.6),
    runDir: random.next() < 0.5 ? -1 : 1,
    slackT: 0,
    snapT: 0,
    jumpT: 0, // >0 while airborne at the start of a surge
    shake: 0,
  };
}

function advanceMode(f, random) {
  if (f.mode === 'calm') {
    f.mode = 'warn';
    f.modeT = 0.65;
    f.runDir = random.next() < 0.5 ? -1 : 1;
  } else if (f.mode === 'warn') {
    f.mode = 'surge';
    // Strong fish sometimes jump clear as the surge starts: holding
    // through the jump loads the line hardest of all.
    f.jumpT = f.species.strength >= 0.6 && random.next() < 0.45 ? 0.9 : 0;
    // A tired fish surges for less time; a fresh one runs long.
    f.modeT = random.range(1.1, 1.6) * (0.65 + 0.35 * (f.stamina / 100));
  } else if (f.mode === 'surge') {
    f.mode = 'rest';
    // And it rests longer the emptier its stamina bar is.
    f.modeT = random.range(1.4, 2) * (1.35 - 0.35 * (f.stamina / 100));
  } else {
    f.mode = 'calm';
    f.modeT = random.range(1.6, 2.6);
  }
}

/**
 * One fight step. Returns 'landed', 'snap', 'escape', or null while
 * the fish is still on. `input` is the snapshot from input.js.
 */
export function stepFight(state, random, dt, input) {
  const f = state.fight;
  const rod = gearOf(state, 'rod');
  const reel = gearOf(state, 'reel');
  const line = gearOf(state, 'line');
  const net = gearOf(state, 'net');

  f.modeT -= dt;
  if (f.jumpT > 0) f.jumpT -= dt;
  if (f.modeT <= 0) advanceMode(f, random);

  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const steeringAgainst = steer !== 0 && steer === -f.runDir;
  const steeringWith = steer !== 0 && steer === f.runDir;
  const strength = f.species.strength * (0.7 + Math.min(1.4, f.kg / 4));
  const fresh = 0.7 + 0.3 * (f.stamina / 100); // surge power left in it

  // Stamina: worked hardest while reeled against, spent by its own
  // surges, and slowly recovered while the player gives line.
  const drain = (f.jumpT > 0 ? 4 : 0) + (input.held
    ? (f.mode === 'rest' ? 9 : f.mode === 'calm' ? 5 : f.mode === 'warn' ? 2 : 3)
    : (f.mode === 'surge' ? 2.5 : -1.5));
  f.stamina = Math.max(0, Math.min(100, f.stamina - drain * reel.tireMult * dt));

  // Tension chases a target set by reeling, the surge and steering.
  let target;
  if (input.held) {
    target = 40 + strength * 14;
    if (f.mode === 'surge') target += (52 + strength * 18) * fresh;
    if (f.jumpT > 0) target += 14; // airborne: the line takes the whole fish
    if (f.mode === 'warn') target += 16;
    if (f.mode === 'rest') target -= 14;
    if (steeringAgainst) target -= 16;
    if (steeringWith) target += 18;
  } else {
    target = f.mode === 'surge' ? 14 : 4;
    if (steeringAgainst) target += 6;
  }
  const rate = target > f.tension ? (f.jumpT > 0 && input.held ? 160 : 95) : 75;
  f.tension += Math.max(-rate * dt, Math.min(rate * dt, target - f.tension));
  f.tension = Math.max(0, f.tension);
  f.shake = f.mode === 'warn' || f.mode === 'surge' ? 1 : Math.max(0, f.shake - dt * 3);

  // Distance: reeling gains line except mid-surge, faster once the
  // fish is spent; a free fish runs back out.
  if (input.held) {
    const spentBonus = f.stamina < 35 ? 1.3 : 1;
    const gain = f.mode === 'surge'
      ? -0.9
      : (f.mode === 'rest' ? rod.reelSpeed * 1.25 : rod.reelSpeed) * reel.reelMult * spentBonus;
    f.dist -= gain * dt * (steeringWith ? 0.6 : 1);
  } else {
    f.dist += (f.mode === 'surge' ? 2.6 : f.mode === 'rest' ? 0.25 : 0.8) * dt;
  }
  f.dist = Math.min(f.dist, rod.castMax + 10);

  if (f.tension >= line.snapAt) {
    f.snapT += dt;
    if (f.snapT >= SNAP_GRACE) return 'snap';
  } else f.snapT = Math.max(0, f.snapT - dt * 2);

  if (f.tension < 6) {
    f.slackT += dt;
    if (f.slackT >= SLACK_LIMIT + net.slackBonus) return 'escape';
  } else f.slackT = Math.max(0, f.slackT - dt * 2);

  if (f.dist <= net.landDist) return 'landed';
  return null;
}
