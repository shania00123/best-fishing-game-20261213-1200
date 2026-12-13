// Interface panels that stay out of the water: the day bar, the tension
// meter, the counted catch card, and the ledger/shop sheet.
import { RARITY_NAMES } from './species-table.js';
import { drawFish } from './fish-painter.js';

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.save();
  ctx.fillStyle = `rgba(10,32,46,${alpha})`;
  ctx.strokeStyle = 'rgba(255,214,150,.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.restore();
}
export function text(ctx, str, x, y, size, colour = '#f4ecd8', align = 'left', weight = 700) {
  ctx.save();
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
  ctx.restore();
}
export function chip(ctx, x, y, label, value, colour = '#ffd98a') {
  panel(ctx, x, y, 148, 40, 0.78);
  text(ctx, label, x + 12, y + 13, 11, '#bcd6e2', 'left', 700);
  text(ctx, value, x + 12, y + 29, 19, colour);
}

export function drawDayBar(ctx, g) {
  panel(ctx, 0, 0, 1280, 56, 0.82);
  text(ctx, 'DAWNLEDGER', 20, 20, 25, '#ffd98a');
  text(ctx, 'the glasswater catch', 21, 42, 12.5, '#bcd6e2', 'left', 400);
  const mins = Math.max(0, Math.floor(g.dayLeft / 60));
  const secs = Math.max(0, Math.floor(g.dayLeft % 60));
  chip(ctx, 252, 8, 'DAY LEFT', `${mins}:${String(secs).padStart(2, '0')}`, g.dayLeft < 30 ? '#ff9a7a' : '#ffd98a');
  chip(ctx, 410, 8, 'CATCHES COUNTED', `${g.ledger.count} fish`, '#a8e6b0');
  chip(ctx, 568, 8, 'DAY WORTH', `$${g.ledger.totalValue}`, '#ffd98a');
  chip(ctx, 726, 8, 'COINS · BAIT', `${g.coins}c · ${g.bait}`, '#f4ecd8');
  chip(ctx, 884, 8, g.spot.name.toUpperCase(), g.weather.label, '#a8d8ea');
  panel(ctx, 1042, 8, 104, 40, 0.9);
  text(ctx, '📖 LEDGER', 1094, 28, 16, '#ffd98a', 'center');
  panel(ctx, 1156, 8, 104, 40, 0.9);
  text(ctx, g.paused ? '▶ RESUME' : '⏸ PAUSE', 1208, 28, 16, '#f4ecd8', 'center');
}

export function drawTension(ctx, fight, species) {
  const x = 1010, y = 120, w = 238, h = 196;
  panel(ctx, x, y, w, h, 0.9);
  text(ctx, 'LINE TENSION', x + 16, y + 24, 14, '#bcd6e2');
  const bx = x + 16, bw = w - 32, by = y + 44;
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, '#3fae5a'); grad.addColorStop(0.45, '#d9c03c');
  grad.addColorStop(0.72, '#e07a2e'); grad.addColorStop(1, '#d93c2e');
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, 24, 8); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(bx, by, bw * Math.min(1, fight.tension / 100), 24, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(bx + bw * Math.min(1, fight.tension / 100) - 2, by - 5, 4, 34);
  const band = fight.tensionBand;
  text(ctx, band === 'snapping' ? '⚠ SNAPPING — EASE OFF!' : band === 'danger' ? 'DANGER — let it run' :
    band === 'working' ? 'Working hard — read the fish' : 'Safe — reel it in',
    x + w / 2, by + 46, 15.5, band === 'safe' ? '#a8e6b0' : band === 'working' ? '#ffe28a' : '#ff9a7a', 'center');
  text(ctx, 'FISH STAMINA', x + 16, by + 76, 13, '#bcd6e2');
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.beginPath(); ctx.roundRect(bx, by + 88, bw, 15, 7); ctx.fill();
  ctx.fillStyle = '#5ab8d9';
  ctx.beginPath(); ctx.roundRect(bx, by + 88, bw * (fight.stamina / fight.maxStamina), 15, 7); ctx.fill();
  text(ctx, `${species.name} · ${fight.distance.toFixed(1)} m out`, x + w / 2, by + 126, 16.5, '#f4ecd8', 'center');
}

export function drawCatchCard(ctx, entry, isBest) {
  const x = 700, y = 96, w = 520, h = 300;
  panel(ctx, x, y, w, h, 0.93);
  text(ctx, `CATCH #${entry.n} — COUNTED ✓`, x + w / 2, y + 34, 26, '#a8e6b0', 'center');
  drawFish(ctx, entry.species, x + w / 2, y + 122, 126, 1, 1.2);
  text(ctx, entry.species.name, x + w / 2, y + 206, 34, '#ffd98a', 'center');
  const stars = '★'.repeat(entry.species.rarity) + '☆'.repeat(5 - entry.species.rarity);
  text(ctx, `${stars}  ${RARITY_NAMES[entry.species.rarity]}`, x + w / 2, y + 236, 19, '#f2c14e', 'center');
  text(ctx, `${entry.kg.toFixed(2)} kg   ·   worth $${entry.value}${isBest ? '   ·   ★ BEST OF THE DAY' : ''}`,
    x + w / 2, y + 268, 21, '#f4ecd8', 'center');
}

export function drawLedgerShop(ctx, g, items, message) {
  panel(ctx, 90, 70, 1100, 380, 0.95);
  text(ctx, '📖 CATCH LEDGER', 130, 102, 27, '#ffd98a');
  text(ctx, `Day worth $${g.ledger.totalValue} · ${g.ledger.count} fish · ${g.ledger.totalKg.toFixed(2)} kg`,
    130, 132, 19, '#a8e6b0');
  const rows = g.ledger.bySpecies();
  if (!rows.length) text(ctx, 'No fish yet — the first cast writes the first line.', 130, 176, 17, '#bcd6e2', 'left', 400);
  rows.slice(0, 7).forEach((row, i) => {
    const y = 168 + i * 34;
    drawFish(ctx, row.species, 176, y, 44, 1, i);
    text(ctx, row.species.name, 232, y, 18, '#f4ecd8');
    text(ctx, `×${row.count}`, 430, y, 18, '#bcd6e2');
    text(ctx, `${row.kg.toFixed(2)} kg`, 492, y, 18, '#bcd6e2');
    text(ctx, `$${row.value}`, 600, y, 19, '#ffd98a', 'right');
  });
  if (g.ledger.best) {
    text(ctx, `Best: ${g.ledger.best.species.name} ${g.ledger.best.kg.toFixed(2)} kg — $${g.ledger.best.value}`,
      130, 422, 17, '#f2c14e');
  }
  // shop column
  ctx.strokeStyle = 'rgba(255,214,150,.4)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(648, 92); ctx.lineTo(648, 428); ctx.stroke();
  text(ctx, '🎣 TACKLE SHOP', 684, 102, 27, '#ffd98a');
  text(ctx, `Coins ${g.coins}c · Bait ${g.bait} · click to buy`, 684, 132, 17, '#bcd6e2', 'left', 400);
  const regions = [];
  items.forEach((item, i) => {
    const y = 152 + i * 33;
    const owned = item.kind !== 'bait' && g.owned.has(item.id);
    const afford = g.coins >= item.price;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(676, y - 15, 486, 31); }
    text(ctx, owned ? `✓ ${item.name}` : item.name, 686, y - 6, 17, owned ? '#a8e6b0' : '#f4ecd8');
    text(ctx, item.desc, 686, y + 10, 12.5, '#9fb8c6', 'left', 400);
    text(ctx, owned ? 'OWNED' : `${item.price}c`, 1150, y, 18, owned ? '#a8e6b0' : afford ? '#ffd98a' : '#ff9a7a', 'right');
    regions.push({ x: 676, y: y - 16, w: 486, h: 32, item });
  });
  if (message) text(ctx, message, 684, 422, 16, '#ffe28a');
  else text(ctx, 'B / Esc — back to the water', 1150, 422, 15, '#bcd6e2', 'right', 400);
  return regions;
}

export function drawHint(ctx, str) {
  panel(ctx, 190, 434, 900, 38, 0.8);
  text(ctx, str, 640, 453, 17.5, '#f4ecd8', 'center', 600);
}
