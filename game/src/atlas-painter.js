// The field atlas behind F and C: the lake map with a live bite
// forecast and the daily quest board (F), and the twelve-species
// collection book (C, beside the tackle shop). Every number painted
// here comes from forecast.js / quests.js reading the real ledger,
// clock, weather and fitted bait — the same numbers the rules roll.
import { DEPTHS, clockText } from './day-clock.js';
import { BAIT_NAMES, biteForecast } from './forecast.js';
import { INK, MUTED, fmt } from './paint-kit.js';
import { collection, questRows, speciesCollected } from './quests.js';
import { RARITY_STYLE, SPECIES } from './species-table.js';
import { SPOTS } from './spots-table.js';
import { drawFish } from './fish-art.js';

/** Map panel + pin geometry, shared with click handling in world.js. */
export const MAP_BOX = { x: 336, y: 168, w: 536, h: 212 };
export const MAP_PINS = [
  { x: 452, y: 284 }, // Sunny Pier, west shore
  { x: 622, y: 266 }, // Reed Cove, north reeds
  { x: 802, y: 288 }, // Deep Channel, east drop-off
];
export function mapPinAt(px, py) {
  for (let i = 0; i < MAP_PINS.length; i += 1) {
    const p = MAP_PINS[i];
    if (Math.hypot(px - p.x, py - p.y) <= 34) return i;
  }
  return -1;
}

const SPOT_SHORT = ['Pier', 'Cove', 'Channel'];

export function createAtlasPainter(kit) {
  const { ctx, text, serif, pill, panel, roundRect, meter } = kit;

  function panelHead(x, y, w, title, right) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 44);
    grad.addColorStop(0, '#1d5a70'); grad.addColorStop(1, '#123c4c');
    ctx.fillStyle = grad;
    roundRect(x + 2, y + 2, w - 4, 44, 12); ctx.fill();
    ctx.fillRect(x + 2, y + 32, w - 4, 14);
    serif(title, x + 18, y + 24, 24, '#ffe9b8');
    if (right) text(right, x + w - 18, y + 24, 20, '#ffd968', 'right');
  }

  /** Lake map: three pins, weather and bite % over each spot. */
  function drawMapPanel(world) {
    const state = world.state;
    const { x, y, w, h } = MAP_BOX;
    panel(x, y, w, h);
    panelHead(x, y, w, 'LAKE MAP', `BITE FORECAST ${clockText(state.clock)}`);

    // The lake itself: a blue basin with a reed fringe and drop-off.
    const lake = ctx.createLinearGradient(0, y + 54, 0, y + h - 52);
    lake.addColorStop(0, '#2e7fa8'); lake.addColorStop(1, '#155e86');
    ctx.fillStyle = lake;
    ctx.beginPath();
    ctx.moveTo(x + 36, y + 96);
    ctx.bezierCurveTo(x + 90, y + 58, x + 210, y + 66, x + 286, y + 60);
    ctx.bezierCurveTo(x + 400, y + 52, x + 500, y + 78, x + 502, y + 112);
    ctx.bezierCurveTo(x + 504, y + 148, x + 420, y + 162, x + 300, y + 158);
    ctx.bezierCurveTo(x + 180, y + 154, x + 40, y + 146, x + 36, y + 96);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,200,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    // Reed strokes around the cove, depth contours in the channel.
    ctx.strokeStyle = 'rgba(90,160,90,0.9)'; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i += 1) {
      const rx = MAP_PINS[1].x - 52 + i * 13;
      ctx.beginPath(); ctx.moveTo(rx, MAP_PINS[1].y + 16);
      ctx.lineTo(rx + (i % 3 - 1) * 4, MAP_PINS[1].y - 22 - (i % 4) * 5); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(180,225,245,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(MAP_PINS[2].x, MAP_PINS[2].y, 26 + i * 17, 11 + i * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Dashed route pier -> cove -> channel.
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = 'rgba(255,233,184,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(MAP_PINS[0].x, MAP_PINS[0].y);
    ctx.quadraticCurveTo(540, 268, MAP_PINS[1].x, MAP_PINS[1].y);
    ctx.quadraticCurveTo(720, 252, MAP_PINS[2].x, MAP_PINS[2].y);
    ctx.stroke(); ctx.setLineDash([]);

    SPOTS.forEach((spot, i) => {
      const pin = MAP_PINS[i];
      const fc = biteForecast(state, i);
      const unlocked = world.spotUnlocked(i);
      const here = state.spot === i;
      ctx.fillStyle = here ? '#ffd83d' : unlocked ? '#7ddb96' : '#8a8f8c';
      ctx.strokeStyle = '#14242e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(pin.x, pin.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      text(unlocked ? `${i + 1}` : '🔒', pin.x, pin.y + 1, 15, '#14242e', 'center');
      const labelY = i === 1 ? pin.y - 40 : pin.y + 34;
      const labelX = i === 2 ? pin.x - 46 : i === 0 ? pin.x + 24 : pin.x;
      pill(`${spot.name} ${fc.weather.icon} BITE ${fc.pct}%`, labelX, labelY, 16.5,
        here ? '#256b3c' : 'rgba(16,36,46,0.94)', here ? '#ffffff' : '#ffe9b8');
    });

    // Reading for the spot under the rod: weather, odds, depth, bait.
    const fc = biteForecast(state, state.spot);
    text(`${SPOTS[state.spot].name} · ${fc.weather.icon} ${fc.weather.name} · RARE+ ${fc.rarePct}% · best ${DEPTHS[fc.bestDepth].name} · ♥ ${['Worms', 'Shrimp', 'Corn'][fc.favBait]}`,
      x + 18, y + h - 34, 16.5, INK);
    text(`Likely: ${fc.top.map((s) => s.name).join(' · ')}`,
      x + 18, y + h - 13, 16.5, '#8fd8e8');
  }

  /** Quest rows with progress bars; shared by board and tracker. */
  function questList(world, x, y, w, rowH) {
    const compact = w < 320;
    questRows(world.state).forEach((q, i) => {
      const ry = y + i * rowH;
      text(`${q.complete ? '✓' : '★'} ${q.name} · ${q.goal}`, x, ry + 11, compact ? 15 : 16.5,
        q.complete ? '#7ddb96' : INK);
      text(q.claimed ? (compact ? `+${q.reward} ✓` : `+${q.reward} PAID`) : `+${q.reward}`,
        x + w, ry + 11, compact ? 15 : 16.5, '#ffd968', 'right');
      meter(x, ry + 24, w - 64, 13, q.done / q.target,
        q.complete ? '#5ec97d' : '#f0a832');
      text(`${q.done}/${q.target}`, x + w, ry + 31, 16, MUTED, 'right');
    });
  }

  /** Daily quest board beside the map (F). */
  function drawQuestPanel(world) {
    const x = 884; const y = 168; const w = 372; const h = 212;
    panel(x, y, w, h);
    panelHead(x, y, w, 'DAILY QUESTS', `COINS ${fmt(world.state.coins)}`);
    questList(world, x + 18, y + 56, w - 36, 44);
    text(`SPECIES BOOK ${speciesCollected(world.state)}/${SPECIES.length} · F MAP · C BOOK · B SHOP`,
      x + 18, y + h - 14, 15.5, '#8fd8e8');
  }

  /** Compact quest tracker shown beside the landed card. */
  function drawQuestTracker(world) {
    const x = 972; const y = 62; const w = 284; const h = 258;
    panel(x, y, w, h);
    panelHead(x, y, w, 'DAILY QUESTS', '');
    questList(world, x + 16, y + 58, w - 32, 52);
    const paid = world.state.landed?.questsDone ?? [];
    text(paid.length
      ? `★ QUEST PAID +${paid.reduce((s, q) => s + q.reward, 0)} COINS!`
      : `SPECIES ${speciesCollected(world.state)}/${SPECIES.length} COLLECTED`,
    x + w / 2, y + h - 22, 17, paid.length ? '#ffd968' : '#8fd8e8', 'center');
  }

  /** Twelve-species collection book (C), left of the tackle shop. */
  function drawBookPanel(world) {
    const state = world.state;
    const x = 28; const y = 64; const w = 600; const h = 348;
    const caught = collection(state);
    panel(x, y, w, h);
    panelHead(x, y, w, 'SPECIES BOOK',
      `${caught.size}/${SPECIES.length} · DAY WORTH ${fmt(world.dayWorth())}`);
    SPECIES.forEach((species, i) => {
      const cx = x + 12 + (i % 3) * 196;
      const cy = y + 54 + Math.floor(i / 3) * 68;
      const cw = 188; const ch = 62;
      const row = caught.get(species.id);
      ctx.fillStyle = row ? 'rgba(255,244,220,0.10)' : 'rgba(8,20,28,0.55)';
      roundRect(cx, cy, cw, ch, 10); ctx.fill();
      ctx.strokeStyle = row ? 'rgba(255,180,60,0.55)' : 'rgba(255,236,200,0.18)';
      ctx.lineWidth = 1.6;
      roundRect(cx, cy, cw, ch, 10); ctx.stroke();
      drawFish(ctx, species, cx + cw / 2, cy + 19, species.art.pattern === 'disc' ? 72 : 88, 1,
        row ? { seed: 3 } : { seed: 3, silhouette: true });
      if (row) {
        text(species.name, cx + cw / 2, cy + 45, 16, INK, 'center');
        text(`${species.rarity} · ${row.bestKg.toFixed(2)} kg ×${row.count}`,
          cx + cw / 2, cy + 59, 13, RARITY_STYLE[species.rarity].bg === '#5b7a8c' ? '#b9cdc6' : '#ffd968', 'center');
      } else {
        text('? ? ?', cx + cw / 2, cy + 45, 16, MUTED, 'center');
        const home = species.spots.indexOf(Math.max(...species.spots));
        const baitShort = ['Worms', 'Shrimp', 'Corn'][species.favBait];
        text(`${SPOT_SHORT[home]} · ${DEPTHS[species.depth].name} · ♥ ${baitShort}`,
          cx + cw / 2, cy + 59, 13, '#8fd8e8', 'center');
      }
    });
    text('Caught in colour with best weight · silhouettes still at large · C CLOSE',
      x + 18, y + h - 13, 15.5, '#8fd8e8');
  }

  return { drawMapPanel, drawQuestPanel, drawQuestTracker, drawBookPanel };
}
