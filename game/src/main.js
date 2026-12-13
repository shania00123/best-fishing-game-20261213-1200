// DAWNLEDGER — one dawn on Glasswater Lake. Aim and charge the cast,
// read the bite, fight the fish on tension, count it in the ledger,
// and spend the day's worth on tackle before the light goes.
import { SPECIES, DEPTHS, pickSpecies, rollWeight, fishValue } from './species-table.js';
import { SPOTS, weatherAt } from './lake-spots.js';
import { SHOP_ITEMS, buyItem, gearMods } from './tackle-shop.js';
import { CatchLedger } from './catch-ledger.js';
import { Fight } from './fight-model.js';
import { paintScene, splash } from './scene-painter.js';
import { drawFish, drawFishShadow } from './fish-painter.js';
import { paintAngler } from './angler-painter.js';
import { panel, text, drawDayBar, drawTension, drawCatchCard, drawLedgerShop, drawHint } from './hud-panels.js';
import { LakeAudio } from './audio-synth.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed') || 1213) >>> 0;
function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

const audio = new LakeAudio();
const g = {
  mode: 'aim', paused: false, t: 0, dayLeft: 300, dayElapsed: 0,
  spotIndex: 0, depthIndex: 1, coins: 60, bait: 14,
  owned: new Set(), lure: null, ledger: new CatchLedger(),
  aimX: 820, aimY: 352, charge: 0, chargeDir: 1, holding: false,
  bobber: null, castAnim: null, biteIn: 0, biteWindow: 0, hooked: null,
  fight: null, lastCatch: null, lastBest: false, message: '', messageT: 0,
  shopMessage: '', shopRegions: [], steer: 0, reelClickT: 0, sold: false,
};
Object.defineProperty(g, 'spot', { get() { return SPOTS[this.spotIndex]; } });
Object.defineProperty(g, 'weather', { get() { return weatherAt(this.dayElapsed, 1); } });
Object.defineProperty(g, 'depth', { get() { return DEPTHS[this.depthIndex]; } });

function say(msg) { g.message = msg; g.messageT = 3.2; }
function mods() { return gearMods(g); }

function startCast() {
  if (g.bait <= 0) { say('Out of bait — open the ledger (B) and buy a worm tin.'); return; }
  g.bait -= 1;
  const power = 0.35 + g.charge * 0.65;
  const tx = 330 + (g.aimX - 330) * power * mods().castRange;
  const ty = Math.min(438, g.aimY + (1 - power) * 26);
  g.castAnim = { t: 0, fromX: 392, fromY: 168, toX: Math.min(1210, tx), toY: ty };
  g.mode = 'cast'; audio.cast();
}
function landBobber() {
  g.bobber = { x: g.castAnim.toX, y: g.castAnim.toY, dip: 0 };
  g.castAnim = null; g.mode = 'wait';
  const depthBonus = g.depth === 'deep' ? 1.5 : g.depth === 'mid' ? 1.1 : 0.8;
  g.biteIn = (1.6 + rng() * 3.4) * g.weather.bite * depthBonus;
  g.hooked = pickSpecies(rng, g.spotIndex, g.depth, g.lure, g.weather.id);
  audio.plop();
}
function hookFish() {
  const kg = rollWeight(rng, g.hooked);
  const distance = 14 + (g.bobber.x - 330) / 46;
  g.fight = new Fight(g.hooked, kg, distance, mods());
  g.mode = 'fight'; audio.splash();
  say(`Hooked! A ${g.hooked.name} — reel with SPACE, ease off on the surge, steer A/D.`);
}
function finishFight(outcome) {
  const sp = g.hooked, kg = g.fight.kg;
  g.fight = null; g.bobber = null;
  if (outcome === 'landed') {
    const value = fishValue(sp, kg);
    const before = g.ledger.best;
    g.lastCatch = g.ledger.add(sp, kg, value, g.spot.name);
    g.lastBest = !before || value > before.value;
    g.mode = 'caught'; audio.caught(sp.rarity);
    const next = SPOTS.find(s => s.unlockAt > 0 && g.ledger.count === s.unlockAt);
    if (next) say(`New spot unlocked: ${next.name} — press ${SPOTS.indexOf(next) + 1}.`);
  } else {
    g.mode = 'aim';
    if (outcome === 'snapped') { audio.snap(); say('The line snapped! Ease off when tension hits the red.'); }
    else say('It shook free in the slack. Keep gentle pressure on the line.');
  }
  g.hooked = null;
}
function sellDay() {
  if (g.sold || g.ledger.count === 0) return;
  g.coins += g.ledger.totalValue; g.sold = true; audio.coin();
  say(`Sold the day's catch for ${g.ledger.totalValue} coins.`);
}
function newDay() {
  g.dayLeft = 300; g.dayElapsed = 0; g.ledger = new CatchLedger();
  g.mode = 'aim'; g.fight = null; g.bobber = null; g.sold = false; g.lastCatch = null;
  say('A new dawn on Glasswater Lake. The ledger is blank — fill it.');
}

function update(dt) {
  if (g.paused || shot) return;
  g.t += dt;
  if (g.messageT > 0) g.messageT -= dt;
  if (g.mode !== 'shop' && g.mode !== 'dayend') {
    g.dayLeft -= dt; g.dayElapsed += dt;
    if (g.dayLeft <= 0) { g.dayLeft = 0; g.mode = 'dayend'; sellDay(); }
  }
  if (g.mode === 'charge') {
    g.charge += g.chargeDir * dt * 1.15;
    if (g.charge >= 1) { g.charge = 1; g.chargeDir = -1; }
    if (g.charge <= 0) { g.charge = 0; g.chargeDir = 1; }
  } else if (g.mode === 'cast') {
    g.castAnim.t += dt * 1.7;
    if (g.castAnim.t >= 1) landBobber();
  } else if (g.mode === 'wait') {
    g.biteIn -= dt;
    if (g.biteIn <= 0) { g.mode = 'bite'; g.biteWindow = 0.85; audio.bite(); }
  } else if (g.mode === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) { g.mode = 'aim'; g.bobber = null; say('Too slow — it took the bait and left. Cast again.'); }
  } else if (g.mode === 'fight') {
    const outcome = g.fight.update(dt, g.holding, g.steer, rng);
    if (g.holding) { g.reelClickT -= dt; if (g.reelClickT <= 0) { audio.reel(); g.reelClickT = 0.09; } }
    if (outcome) finishFight(outcome);
  }
}

function fishScreenPos() {
  // Where the hooked fish breaks the surface, from fight distance.
  const f = g.fight;
  const x = 360 + f.distance * 21 + f.fishX;
  const y = 352 - Math.min(52, f.distance * 1.0) + Math.sin(g.t * 5) * 5;
  return { x: Math.max(390, Math.min(1180, x)), y };
}

function render() {
  const t = shot ? 12.34 : g.t;
  paintScene(ctx, g.spot, g.weather, t, 7 + g.spotIndex * 13);
  // fish shadows cruising under the surface
  for (let i = 0; i < 5; i++) {
    const sx = 430 + ((i * 173 + t * (9 + i * 3)) % 760);
    const sy = 322 + (i % 3) * 38 + Math.sin(t + i * 2) * 4;
    drawFishShadow(ctx, sx, sy, 54 + i * 9, 1, t + i);
  }
  if (g.spotIndex === 1) { // the sunken bell
    ctx.fillStyle = 'rgba(46,70,84,.75)';
    ctx.beginPath();
    ctx.moveTo(606, 430); ctx.quadraticCurveTo(606, 386, 640, 382);
    ctx.quadraticCurveTo(674, 386, 674, 430); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(200,170,90,.5)'; ctx.fillRect(606, 424, 68, 7);
    text(ctx, 'the sunken bell', 640, 448, 13, 'rgba(220,238,248,.8)', 'center', 400);
  }

  const bend = g.mode === 'fight' ? Math.min(1, g.fight.tension / 100) : g.mode === 'charge' ? g.charge * 0.5 : 0.12;
  const rod = paintAngler(ctx, 196, 356, bend, g.holding && g.mode === 'fight', t);

  // aim target and depth rings
  if (g.mode === 'aim' || g.mode === 'charge') {
    for (const [r, label] of [[46, 'shallow'], [86, 'mid'], [128, 'deep']]) {
      const active = g.depth === label;
      ctx.strokeStyle = active ? 'rgba(255,217,138,.95)' : 'rgba(220,245,255,.3)';
      ctx.lineWidth = active ? 2.6 : 1.4;
      ctx.beginPath(); ctx.ellipse(g.aimX, g.aimY, r, r * 0.3, 0, 0, 7); ctx.stroke();
      if (active) text(ctx, label.toUpperCase(), g.aimX, g.aimY - r * 0.3 - 13, 14, '#ffd98a', 'center');
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(g.aimX, g.aimY, 7, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(g.aimX - 14, g.aimY); ctx.lineTo(g.aimX - 4, g.aimY);
    ctx.moveTo(g.aimX + 4, g.aimY); ctx.lineTo(g.aimX + 14, g.aimY); ctx.stroke();
    if (g.mode === 'charge') {
      panel(ctx, 470, 392, 340, 30, 0.85);
      const grad = ctx.createLinearGradient(482, 0, 798, 0);
      grad.addColorStop(0, '#3fae5a'); grad.addColorStop(0.7, '#d9c03c'); grad.addColorStop(1, '#e07a2e');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(482, 400, 316 * g.charge, 14, 7); ctx.fill();
      text(ctx, 'CAST POWER — release!', 640, 385, 15, '#ffd98a', 'center');
    }
  }

  // the line: rod tip to bobber, lure or fish
  ctx.strokeStyle = 'rgba(250,252,255,.92)'; ctx.lineWidth = 1.7;
  if (g.mode === 'cast' && g.castAnim) {
    const a = g.castAnim, f = Math.min(1, a.t);
    const x = a.fromX + (a.toX - a.fromX) * f;
    const y = a.fromY + (a.toY - a.fromY) * f - Math.sin(f * Math.PI) * 120;
    ctx.beginPath(); ctx.moveTo(rod.x, rod.y);
    ctx.quadraticCurveTo((rod.x + x) / 2, Math.min(rod.y, y) - 40, x, y); ctx.stroke();
    ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 3, 3.4, 0, 7); ctx.fill();
  } else if (g.bobber && (g.mode === 'wait' || g.mode === 'bite')) {
    const dip = g.mode === 'bite' ? 9 : Math.sin(t * 2.4) * 2.4;
    ctx.beginPath(); ctx.moveTo(rod.x, rod.y);
    ctx.quadraticCurveTo((rod.x + g.bobber.x) / 2, Math.min(rod.y, g.bobber.y) + 26, g.bobber.x, g.bobber.y + dip);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(235,250,255,.65)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(g.bobber.x, g.bobber.y + 4, 14 + i * 13 + Math.sin(t * 2 + i) * 3, 4 + i * 3.4, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y + dip, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y + dip - 4, 4, 0, 7); ctx.fill();
    // the interested fish, nose to the bobber
    drawFishShadow(ctx, g.bobber.x - 74, g.bobber.y + 26, 92, 1, t);
    if (g.mode === 'bite') {
      const f = Math.max(0, g.biteWindow / 0.85);
      ctx.strokeStyle = '#ffd94e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y - 6, 26 + (1 - f) * 12, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
      text(ctx, 'BITE! SPACE!', g.bobber.x, g.bobber.y - 58, 30, '#ffd94e', 'center');
      splash(ctx, g.bobber.x, g.bobber.y + 6, 0.8, t);
    }
  } else if (g.mode === 'fight' && g.fight) {
    const pos = fishScreenPos();
    ctx.beginPath(); ctx.moveTo(rod.x, rod.y);
    const sag = 30 - g.fight.tension * 0.28;
    ctx.quadraticCurveTo((rod.x + pos.x) / 2, Math.min(rod.y, pos.y) + sag, pos.x + 44, pos.y - 12);
    ctx.stroke();
    splash(ctx, pos.x, pos.y + 26, 1.25, t);
    const flip = g.fight.fishX >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(flip * -0.32 + Math.sin(t * 7) * 0.09);
    drawFish(ctx, g.hooked, 0, 0, 102 + g.fight.kg * 4, flip, t * 9);
    ctx.restore();
    if (g.fight.surging > 0) {
      text(ctx, g.fight.surgeDir > 0 ? 'SURGE → EASE OFF!' : '← SURGE — EASE OFF!',
        pos.x, pos.y - 92, 24, '#ff9a7a', 'center');
    }
  } else if (g.mode === 'caught' && g.lastCatch) {
    drawCatchCard(ctx, g.lastCatch, g.lastBest);
  }

  drawDayBar(ctx, g);
  if (g.mode === 'fight' && g.fight) drawTension(ctx, g.fight, g.hooked);
  if (g.mode === 'shop') g.shopRegions = drawLedgerShop(ctx, g, SHOP_ITEMS, g.shopMessage);
  if (g.mode === 'dayend') {
    panel(ctx, 330, 110, 620, 262, 0.94);
    text(ctx, '🌅 THE DAY IS DONE', 640, 152, 34, '#ffd98a', 'center');
    text(ctx, `${g.ledger.count} fish counted · ${g.ledger.totalKg.toFixed(2)} kg`, 640, 198, 23, '#f4ecd8', 'center');
    text(ctx, `The day was worth $${g.ledger.totalValue}`, 640, 240, 30, '#a8e6b0', 'center');
    if (g.ledger.best) text(ctx, `Best: ${g.ledger.best.species.name}, ${g.ledger.best.kg.toFixed(2)} kg — $${g.ledger.best.value}`, 640, 282, 19, '#f2c14e', 'center');
    text(ctx, 'Press N for a new dawn · B for the ledger', 640, 330, 17, '#bcd6e2', 'center', 400);
  }
  if (g.paused) {
    panel(ctx, 440, 176, 400, 128, 0.92);
    text(ctx, '⏸ PAUSED', 640, 216, 34, '#ffd98a', 'center');
    text(ctx, 'P to resume · R restart day · M mute', 640, 262, 17, '#f4ecd8', 'center', 400);
  }
  const hints = {
    aim: 'Mouse aims · W/S depth · Q/E spot · HOLD Space to charge the cast',
    charge: 'Release Space to cast — farther water, deeper fish',
    cast: '…', wait: `Waiting at ${g.depth} depth — watch the bobber, read the bite`,
    bite: 'NOW! Press Space to set the hook!',
    fight: 'HOLD Space to reel · release on the surge · A/D steer with the fish',
    caught: 'Counted in the ledger ✓ · Space to cast again · B ledger & shop',
    shop: 'Click an item to buy · your catch log and the day’s worth are on the left',
    dayend: 'The ledger is closed for today',
  };
  drawHint(ctx, g.messageT > 0 && g.message ? g.message : (hints[g.mode] || ''));
  // spot chips (hidden under the ledger sheet)
  if (g.mode !== 'shop') SPOTS.forEach((s, i) => {
    const x = 20 + i * 196, locked = g.ledger.count < s.unlockAt;
    panel(ctx, x, 392, 186, 34, g.spotIndex === i ? 0.95 : 0.72);
    text(ctx, locked ? `🔒 ${s.name} (${s.unlockAt})` : `${i + 1} ${s.name}`, x + 93, 409, 14.5,
      locked ? '#8aa4b4' : g.spotIndex === i ? '#ffd98a' : '#f4ecd8', 'center');
  });
}

// ---- input: keyboard and mouse ----
function press() {
  audio.wake();
  if (g.paused) return;
  if (g.mode === 'aim') { g.mode = 'charge'; g.charge = 0; g.chargeDir = 1; g.holding = true; }
  else if (g.mode === 'bite') hookFish();
  else if (g.mode === 'fight') g.holding = true;
  else if (g.mode === 'caught') { g.mode = 'aim'; g.lastCatch = null; }
}
function release() {
  if (g.mode === 'charge') { g.holding = false; startCast(); }
  g.holding = false;
}
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  g.aimX = Math.max(360, Math.min(1220, (e.clientX - r.left) * 1280 / r.width));
  g.aimY = Math.max(292, Math.min(436, (e.clientY - r.top) * 480 / r.height));
});
canvas.addEventListener('mousedown', (e) => {
  audio.wake();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width, y = (e.clientY - r.top) * 480 / r.height;
  if (x > 1042 && x < 1146 && y < 56) { toggleShop(); return; }
  if (x > 1156 && y < 56) { g.paused = !g.paused; return; }
  if (g.mode === 'shop') {
    const hit = g.shopRegions.find(s => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
    if (hit) { g.shopMessage = buyItem(g, hit.item); if (!g.shopMessage.startsWith('Not') && !g.shopMessage.startsWith('Already')) audio.coin(); }
    return;
  }
  press();
});
window.addEventListener('mouseup', release);
function toggleShop() {
  if (g.mode === 'shop') g.mode = g.returnMode || 'aim';
  else if (['aim', 'caught', 'dayend'].includes(g.mode)) { g.returnMode = g.mode; g.mode = 'shop'; }
}
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (!e.repeat) press(); }
  else if (k === 'a' || k === 'arrowleft') g.steer = -1;
  else if (k === 'd' || k === 'arrowright') g.steer = 1;
  else if (k === 'w' || k === 'arrowup') g.depthIndex = Math.max(0, g.depthIndex - 1);
  else if (k === 's' || k === 'arrowdown') g.depthIndex = Math.min(2, g.depthIndex + 1);
  else if (k === 'q' || k === 'e') {
    const next = (g.spotIndex + (k === 'e' ? 1 : SPOTS.length - 1)) % SPOTS.length;
    if (g.ledger.count >= SPOTS[next].unlockAt && g.mode === 'aim') { g.spotIndex = next; say(`${SPOTS[next].name}: ${SPOTS[next].note}`); }
    else if (g.mode === 'aim') say(`${SPOTS[next].name} unlocks at ${SPOTS[next].unlockAt} catches.`);
  }
  else if (['1', '2', '3'].includes(k)) {
    const i = Number(k) - 1;
    if (g.ledger.count >= SPOTS[i].unlockAt && g.mode === 'aim') { g.spotIndex = i; say(`${SPOTS[i].name}: ${SPOTS[i].note}`); }
  }
  else if (k === 'b' || k === 'l') toggleShop();
  else if (k === 'escape' && g.mode === 'shop') toggleShop();
  else if (k === 'p') g.paused = !g.paused;
  else if (k === 'm') { audio.muted = !audio.muted; say(audio.muted ? 'Sound off.' : 'Sound on.'); }
  else if (k === 'r') newDay();
  else if (k === 'n' && g.mode === 'dayend') newDay();
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ') release();
  if ((k === 'a' || k === 'arrowleft') && g.steer < 0) g.steer = 0;
  if ((k === 'd' || k === 'arrowright') && g.steer > 0) g.steer = 0;
});

// ---- deterministic screenshot scenes (real renders of this code) ----
function seedLedger() {
  const picks = [[1, 0.92], [2, 1.64], [4, 3.1], [3, 2.35], [8, 2.8], [5, 1.9], [0, 0.31], [6, 4.4]];
  for (const [i, kg] of picks) g.ledger.add(SPECIES[i], kg, fishValue(SPECIES[i], kg), SPOTS[0].name);
  g.coins = 148; g.bait = 9; g.dayLeft = 184; g.dayElapsed = 116;
  g.owned.add('lure-mid'); g.lure = SHOP_ITEMS[1];
}
if (shot === 'cover') {
  seedLedger();
  g.hooked = SPECIES[8]; // Lantern Koi on the line
  g.fight = new Fight(g.hooked, 3.42, 17.5, mods());
  g.fight.tension = 64; g.fight.stamina = g.fight.maxStamina * 0.52;
  g.fight.fishX = 40; g.fight.surging = 0;
  g.mode = 'fight'; g.holding = true;
} else if (shot === 'bite') {
  seedLedger(); g.spotIndex = 1; g.depthIndex = 2;
  g.bobber = { x: 880, y: 356 }; g.mode = 'bite'; g.biteWindow = 0.62;
  g.hooked = SPECIES[6];
} else if (shot === 'catch') {
  seedLedger();
  const sp = SPECIES[9];
  g.lastCatch = g.ledger.add(sp, 5.86, fishValue(sp, 5.86), SPOTS[1].name);
  g.lastBest = true; g.spotIndex = 1; g.mode = 'caught';
} else if (shot === 'ledger') {
  seedLedger(); g.mode = 'shop';
  g.shopMessage = 'Copper spinner equipped — mid-water fish bite first.';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
