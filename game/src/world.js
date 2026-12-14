// SUNHOOK's day, orchestrated: aim and charge a cast, read the
// nibbles and hook inside the bite window, then hand the fish to the
// fight model. The ledger and shop live in ledger-shop.js, the fight
// in fight-model.js, and the tables in species-table.js,
// spots-table.js and tackle-shop.js — this file owns the state, the
// clock, and routing input to whichever phase is live. No DOM here:
// the same step() drives the browser, the screenshot scenes and the
// sim tests.
import {
  CLOCK_RATE, DAY_END, DAY_START, DEPTHS, PHASE_AIM, PHASE_CAST,
  PHASE_DAYEND, PHASE_FIGHT, PHASE_LANDED, PHASE_WAIT,
} from './day-clock.js';
import { createFight, stepFight } from './fight-model.js';
import { encounterWeight, weatherAt } from './forecast.js';
import { mapPinAt } from './atlas-painter.js';
import { dayWorth, gearOf, recordCatch, stepShop } from './ledger-shop.js';
import { SPECIES, speciesById } from './species-table.js';
import { SPOTS, spotCardAt, spotStripAt } from './spots-table.js';
import { freshGearTier } from './tackle-shop.js';

export {
  PHASE_AIM, PHASE_CAST, PHASE_DAYEND, PHASE_FIGHT, PHASE_LANDED, PHASE_WAIT,
} from './day-clock.js';

const CAST_SECONDS = 0.75;
const LANDED_SECONDS = 4.5;

export function createWorld(random) {
  const state = {
    phase: PHASE_AIM,
    clock: DAY_START,
    spot: 0,
    aimDist: 20, // metres the marker sits at
    depth: 1,
    charging: false,
    charge: 0,
    castT: 0,
    castFrom: 0,
    lureDist: 0, // metres from the pier once cast
    wait: null, // { species, kg, nibblesLeft, timer, nibbleT, biteLeft, approach }
    fight: null, // see fight-model.js createFight
    landed: null, // last catch record, shown on the card
    banner: '', // "✓ #n COUNTED", a chip in the ledger strip
    message: '',
    messageT: 0,
    ledger: [], // { n, speciesId, kg, value, spot, clock }
    coins: 0,
    gearTier: freshGearTier(),
    panel: null, // null | 'shop' (ledger+tackle) | 'book' (species+tackle) | 'map' (forecast+quests)
    shopCursor: 0,
    questsClaimed: [], // daily quest ids already paid
    paused: false,
    holdLatch: false, // a spot-card click must not also start a cast
    events: [], // sound cues: 'cast','nibble','bite','hook','snap','escape','land','buy','denied'
  };

  const spotUnlocked = (i) => state.ledger.length >= SPOTS[i].unlockCatches;

  function say(text, seconds = 2.6) {
    state.message = text;
    state.messageT = seconds;
  }

  function reset() {
    Object.assign(state, {
      phase: PHASE_AIM, clock: DAY_START, spot: 0, aimDist: 20, depth: 1,
      charging: false, charge: 0, wait: null, fight: null, landed: null,
      banner: '', message: '', messageT: 0, ledger: [], coins: 0,
      gearTier: freshGearTier(), panel: null, questsClaimed: [], paused: false,
      holdLatch: false,
    });
    state.events.length = 0;
  }

  /**
   * Weighted species for this spot, hour, weather, depth, bait and
   * lure. The base weight is forecast.js encounterWeight — the same
   * numbers the lake map prints — bent further by the fitted gear.
   */
  function rollSpecies() {
    const bait = gearOf(state, 'bait');
    const lure = gearOf(state, 'lure');
    return random.pickWeighted(SPECIES, (s) => {
      let w = encounterWeight(s, state.spot, state.clock, state.depth, state.gearTier.bait);
      if (s.weight <= 10) w *= bait.rareBoost;
      if (s.id === 'koi' || s.id === 'carp' || s.id === 'mirror') w *= bait.koiBoost;
      if (['trout', 'bass', 'pike', 'catfish'].includes(s.id)) w *= lure.predatorBoost;
      return w;
    });
  }

  function rollWeight(species) {
    const t = Math.pow(random.next(), 1.6); // most fish modest, a few whoppers
    const kg = (species.minKg + t * (species.maxKg - species.minKg))
      * SPOTS[state.spot].sizeBonus * gearOf(state, 'lure').sizeMult;
    return Math.round(kg * 100) / 100;
  }

  function startCast() {
    const rod = gearOf(state, 'rod');
    const power = state.charge / 100;
    state.lureDist = Math.max(6, Math.min(rod.castMax, 6 + power * (rod.castMax - 6)));
    state.castFrom = 2;
    state.castT = 0;
    state.charging = false;
    state.phase = PHASE_CAST;
    state.events.push('cast');
  }

  function startWait() {
    const species = rollSpecies();
    const bait = gearOf(state, 'bait');
    const depthMatch = species.depth === state.depth;
    const firstNibble = random.range(1.6, 4.2)
      / (bait.biteBoost * SPOTS[state.spot].biteSpeed * weatherAt(state.spot, state.clock).biteMult)
      * (depthMatch ? 0.75 : 1.5);
    state.wait = {
      species, kg: rollWeight(species),
      nibblesLeft: random.int(1, 3),
      timer: firstNibble,
      nibbleT: 0, // >0 while the bobber dips
      biteLeft: 0, // >0 inside the hook window
      approach: 0, // 0 far shadow .. 1 at the lure
    };
    state.phase = PHASE_WAIT;
  }

  function startFight() {
    const { species, kg } = state.wait;
    state.wait = null;
    state.fight = createFight(random, species, kg, state.lureDist);
    state.phase = PHASE_FIGHT;
    state.events.push('hook');
    say(`${species.name.toUpperCase()} ON THE LINE!`, 2.2);
  }

  function endFight(kind) {
    state.fight = null;
    state.phase = PHASE_AIM;
    state.charge = 0;
    if (kind === 'snap') {
      state.events.push('snap');
      say('LINE SNAPPED! Ease off during the surge.', 3.2);
    } else {
      state.events.push('escape');
      say('IT SHOOK FREE — too much slack.', 3.2);
    }
  }

  function landFish() {
    const fight = state.fight;
    state.fight = null;
    const record = recordCatch(state, fight.species.id, fight.kg);
    state.landed = { ...record, t: LANDED_SECONDS };
    state.banner = `✓ #${record.n} COUNTED`;
    state.phase = PHASE_LANDED;
    state.events.push('land');
    const next = SPOTS.find((s, i) => i > state.spot && state.ledger.length === s.unlockCatches);
    if (next) say(`${next.name} UNLOCKED — press ${SPOTS.indexOf(next) + 1}`, 4);
  }

  function stepWait(dt, input) {
    const w = state.wait;
    w.approach = Math.min(1, w.approach + dt / 3.2);
    if (w.nibbleT > 0) w.nibbleT -= dt;

    if (w.biteLeft > 0) {
      w.biteLeft -= dt;
      if (input.confirmPressed) return startFight();
      if (w.biteLeft <= 0) {
        state.wait = null;
        state.phase = PHASE_AIM;
        state.events.push('escape');
        say('TOO LATE — it spat the hook.', 2.8);
      }
      return;
    }

    if (input.confirmPressed) { // struck at a nibble: the fish bolts
      state.wait = null;
      state.phase = PHASE_AIM;
      state.events.push('escape');
      say('TOO SOON — that was only a nibble.', 2.8);
      return;
    }

    w.timer -= dt;
    if (w.timer <= 0) {
      if (w.nibblesLeft > 0) {
        w.nibblesLeft -= 1;
        w.nibbleT = 0.45 * gearOf(state, 'float').nibbleRead;
        w.timer = random.range(0.9, 2);
        state.events.push('nibble');
      } else {
        w.biteLeft = gearOf(state, 'rod').hookWindow + gearOf(state, 'float').hookBonus;
        w.approach = 1;
        state.events.push('bite');
      }
    }
  }

  function chooseSpot(i) {
    if (spotUnlocked(i)) {
      state.spot = i;
      say(`${SPOTS[i].name} — ${SPOTS[i].blurb}.`);
    } else {
      state.events.push('denied');
      say(`${SPOTS[i].name} unlocks at ${SPOTS[i].unlockCatches} catches (${state.ledger.length}/${SPOTS[i].unlockCatches}).`);
    }
  }

  function stepAim(dt, input) {
    const rod = gearOf(state, 'rod');
    if (input.click) {
      const card = spotCardAt(input.click.x, input.click.y);
      if (card >= 0) {
        chooseSpot(card);
        state.holdLatch = true; // the same press must not charge a cast
        return;
      }
    }
    if (!input.held) state.holdLatch = false;
    if (input.left) state.aimDist = Math.max(6, state.aimDist - 14 * dt);
    if (input.right) state.aimDist = Math.min(rod.castMax, state.aimDist + 14 * dt);
    if (input.mouse && !state.charging) {
      state.aimDist = Math.max(6, Math.min(rod.castMax, 6 + ((input.mouse.x - 330) / 880) * (rod.castMax - 6)));
    }
    if (input.upPressed) state.depth = Math.max(0, state.depth - 1);
    if (input.downPressed) state.depth = Math.min(DEPTHS.length - 1, state.depth + 1);
    if (input.held && !state.holdLatch) {
      state.charging = true;
      state.charge = Math.min(100, state.charge + dt * 78);
      state.aimDist = 6 + (state.charge / 100) * (rod.castMax - 6);
    } else if (state.charging) {
      startCast();
    }
  }

  /**
   * Advance the day. `input` is a plain snapshot from input.js:
   * held/left/right/up/down booleans, *Pressed edges, click {x,y}|null,
   * spotPressed 0..2|-1, mouse {x,y}|null in view pixels.
   */
  function step(dt, input) {
    if (input.restartPressed) { reset(); return; }
    if (input.pausePressed && !state.panel) state.paused = !state.paused;
    if (state.paused) return;
    if (state.messageT > 0) state.messageT -= dt;

    // Panels: B ledger+tackle, C species book+tackle, F lake map+
    // quests. The same key (or Esc) closes; map pins and 1/2/3 move.
    if (state.panel) {
      const toggle = state.panel === 'shop' ? input.shopPressed
        : state.panel === 'book' ? input.bookPressed : input.mapPressed;
      if (toggle || input.pausePressed) { state.panel = null; return; }
      if (input.shopPressed) { state.panel = 'shop'; return; }
      if (input.bookPressed) { state.panel = 'book'; return; }
      if (input.mapPressed) { state.panel = 'map'; return; }
      if (state.panel === 'map') {
        if (input.spotPressed >= 0) { chooseSpot(input.spotPressed); state.panel = null; }
        else if (input.click) {
          const pin = mapPinAt(input.click.x, input.click.y);
          if (pin >= 0) { chooseSpot(pin); state.panel = null; state.holdLatch = true; }
        }
        return;
      }
      stepShop(state, input, say);
      return;
    }
    if (state.phase !== PHASE_FIGHT) {
      if (input.shopPressed) { state.panel = 'shop'; return; }
      if (input.bookPressed) { state.panel = 'book'; return; }
      if (input.mapPressed) { state.panel = 'map'; return; }
    }

    if (state.phase === PHASE_DAYEND) {
      if (input.confirmPressed) reset();
      return;
    }

    state.clock += CLOCK_RATE * dt;
    if (state.clock >= DAY_END && state.phase !== PHASE_FIGHT && state.phase !== PHASE_LANDED) {
      state.clock = DAY_END;
      state.phase = PHASE_DAYEND;
      state.wait = null;
      return;
    }

    if (input.spotPressed >= 0 && (state.phase === PHASE_AIM || state.phase === PHASE_LANDED)) chooseSpot(input.spotPressed);

    if (state.phase === PHASE_AIM) {
      stepAim(dt, input);
    } else if (state.phase === PHASE_CAST) {
      state.castT += dt / CAST_SECONDS;
      if (state.castT >= 1) startWait();
    } else if (state.phase === PHASE_WAIT) {
      stepWait(dt, input);
    } else if (state.phase === PHASE_FIGHT) {
      const outcome = stepFight(state, random, dt, input);
      if (outcome === 'landed') landFish();
      else if (outcome) endFight(outcome);
    } else if (state.phase === PHASE_LANDED) {
      if (input.click) {
        const card = spotStripAt(input.click.x, input.click.y);
        if (card >= 0) { chooseSpot(card); state.holdLatch = true; return; }
      }
      state.landed.t -= dt;
      if (state.landed.t <= 0 || input.confirmPressed) {
        state.landed = null;
        state.phase = state.clock >= DAY_END ? PHASE_DAYEND : PHASE_AIM;
        state.charge = 0;
      }
    }
  }

  return {
    state, step, reset, spotUnlocked,
    recordCatch: (speciesId, kg) => recordCatch(state, speciesId, kg),
    dayWorth: () => dayWorth(state),
    gear: (id) => gearOf(state, id),
    /** Stage a fight directly (screenshot scenes and sim tests). */
    forceFight(speciesId, kg, dist, tension, mode, stamina = 100, jumpT = 0) {
      state.wait = { species: speciesById(speciesId), kg };
      state.lureDist = dist;
      startFight();
      state.fight.dist = dist;
      state.fight.tension = tension;
      state.fight.mode = mode;
      state.fight.modeT = 1.2;
      state.fight.stamina = stamina;
      state.fight.jumpT = jumpT;
      state.message = '';
      state.messageT = 0;
    },
    /** Stage a just-landed catch directly (screenshot scenes). */
    forceLanded(speciesId, kg) {
      const record = recordCatch(state, speciesId, kg);
      state.landed = { ...record, t: LANDED_SECONDS };
      state.banner = `✓ #${record.n} COUNTED`;
      state.phase = PHASE_LANDED;
      return record;
    },
    /** Stage a waiting bite directly (screenshot scenes). */
    forceBite(speciesId, kg, biteLeft) {
      state.wait = {
        species: speciesById(speciesId), kg, nibblesLeft: 0,
        timer: 0, nibbleT: 0, biteLeft, approach: 1,
      };
      state.phase = PHASE_WAIT;
    },
  };
}
