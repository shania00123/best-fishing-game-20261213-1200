// The shape of one SUNHOOK day: the view, the waterline, the clock
// from 06:00 to 19:00, the three depth bands a lure can fish, and the
// game-phase names every other file agrees on. Species, spots and gear
// live in their own tables (species-table.js, spots-table.js,
// tackle-shop.js) so each file states exactly one job.

export const VIEW = { width: 1280, height: 480 };
export const SURFACE_Y = 238; // waterline in view pixels
export const DAY_START = 6 * 60; // 06:00 in minutes
export const DAY_END = 19 * 60; // 19:00, the ledger closes
export const CLOCK_RATE = 1.5; // game minutes per real second

/** Day phases in order; species time weights index into this list. */
export const DAY_PHASES = [
  { id: 'morning', name: 'MORNING', until: 10 * 60 },
  { id: 'midday', name: 'MIDDAY', until: 15 * 60 },
  { id: 'afternoon', name: 'AFTERNOON', until: 17.5 * 60 },
  { id: 'golden', name: 'GOLDEN HOUR', until: DAY_END },
];

export function dayPhaseAt(clockMinutes) {
  for (let i = 0; i < DAY_PHASES.length; i += 1) {
    if (clockMinutes < DAY_PHASES[i].until) return i;
  }
  return DAY_PHASES.length - 1;
}

export function clockText(clockMinutes) {
  const m = Math.max(0, Math.min(DAY_END, Math.floor(clockMinutes)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Depth bands the lure can be fished at; species prefer one of them. */
export const DEPTHS = [
  { id: 'shallow', name: 'SHALLOW', y: 292 },
  { id: 'mid', name: 'MID-WATER', y: 348 },
  { id: 'deep', name: 'DEEP', y: 404 },
];

/** Game phases: aim, cast, wait for the bite, fight, landed, day end. */
export const PHASE_AIM = 'aim';
export const PHASE_CAST = 'cast';
export const PHASE_WAIT = 'wait';
export const PHASE_FIGHT = 'fight';
export const PHASE_LANDED = 'landed';
export const PHASE_DAYEND = 'dayend';
